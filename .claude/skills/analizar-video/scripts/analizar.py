"""Downloads a social-media video (or takes a local file), gets its transcript and extracts frames.

Transcript: platform subtitles first (manual, then automatic); faster-whisper only when there are none or
when forced. Outputs go to `analisis/` in the current folder; Whisper models to `models/` next to this script.
"""

import argparse
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

import deno
import imageio_ffmpeg
import yt_dlp

OUTPUT_DIR = Path.cwd() / "analisis"
MODELS_DIR = Path(__file__).resolve().parent / "models"

# Keep every Hugging Face cache next to the script; faster_whisper is only imported later.
os.environ["HF_HOME"] = str(MODELS_DIR)
# Windows without Developer Mode has no symlinks; the cache copies files instead, which is fine here.
os.environ.setdefault("HF_HUB_DISABLE_SYMLINKS_WARNING", "1")

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
# Bundled binaries passed explicitly so yt-dlp never picks a system ffmpeg/deno from PATH.
YDL_BASE = {"ffmpeg_location": FFMPEG, "js_runtimes": {"deno": {"path": deno.find_deno_bin()}},
            "quiet": True, "no_warnings": True, "noprogress": True}
PREFERRED_LANGS = ("es", "en")
# Instagram often refuses the small formats with a 403 and accepts a larger one, so these are tried in turn.
HEIGHTS = (480, 960, 1280)


def slug(text: str) -> str:
    return re.sub(r"[^A-Za-z0-9_-]+", "-", text).strip("-")[:60] or "video"


def pick_subtitle_lang(tracks: dict, original: str | None) -> str | None:
    """Prefers the original-language track (`*-orig` for YouTube auto captions), then es/en, then any."""
    langs = [lang for lang in tracks if lang != "live_chat"]
    if not langs:
        return None
    for lang in langs:
        if lang.endswith("-orig"):
            return lang
    for wanted in ((original,) if original else ()) + PREFERRED_LANGS:
        for lang in langs:
            if lang == wanted or lang.split("-")[0] == wanted:
                return lang
    return langs[0]


def download(url: str, out_dir: Path, height: int, force_whisper: bool,
             language: str | None) -> tuple[Path, Path | None]:
    """Downloads the video (≤height p) and, unless forced to Whisper, the best platform subtitle track."""
    with yt_dlp.YoutubeDL(YDL_BASE) as ydl:
        info = ydl.extract_info(url, download=False)

    opts = {
        **YDL_BASE,
        "merge_output_format": "mp4",
        "outtmpl": str(out_dir / "video.%(ext)s"),
        "subtitlesformat": "vtt/best",
    }
    if not force_whisper:
        original = language or info.get("language")
        lang = pick_subtitle_lang(info.get("subtitles") or {}, original)
        kind = "manual"
        if lang is None:
            lang = pick_subtitle_lang(info.get("automatic_captions") or {}, original)
            kind = "automatic"
        if lang and language and lang.split("-")[0] != language:
            print(f"Platform subtitles: only '{lang}', not '{language}'; using Whisper")
        elif lang:
            print(f"Platform subtitles: {kind} '{lang}'")
            opts.update(writesubtitles=kind == "manual", writeautomaticsub=kind == "automatic",
                        subtitleslangs=[lang])
        else:
            print("Platform subtitles: none")

    for h in [height, *(h for h in HEIGHTS if h > height)]:
        opts["format"] = f"bv*[height<={h}]+ba/b[height<={h}]/b"
        try:
            with yt_dlp.YoutubeDL(opts) as ydl:
                ydl.extract_info(url, download=True)
            break
        except yt_dlp.utils.DownloadError:
            if h >= HEIGHTS[-1]:
                raise
            print(f"Download at {h}p refused; trying a larger format")
    video = out_dir / "video.mp4"
    subs = sorted(out_dir.glob("video.*.vtt"))
    return video, subs[0] if subs else None


def fmt_time(seconds: float) -> str:
    seconds = int(seconds)
    return f"{seconds // 3600:02d}:{seconds % 3600 // 60:02d}:{seconds % 60:02d}"


def vtt_to_lines(vtt: Path) -> list[str]:
    """Turns a VTT file into one `[hh:mm:ss] text` line per cue, dropping tags and YouTube's rolling duplicates."""
    cues: list[tuple[int, list[str]]] = []
    for raw in vtt.read_text(encoding="utf-8").splitlines():
        raw = raw.strip()
        cue = re.match(r"(\d+):(\d\d):(\d\d)\.\d+\s+-->", raw) or re.match(r"(\d\d):(\d\d)\.\d+\s+-->", raw)
        if cue:
            parts = [int(p) for p in cue.groups()]
            start = parts[0] * 3600 + parts[1] * 60 + parts[2] if len(parts) == 3 else parts[0] * 60 + parts[1]
            cues.append((start, []))
            continue
        text = re.sub(r"<[^>]+>", "", raw).strip()
        if cues and text and text not in cues[-1][1]:
            cues[-1][1].append(text)
    # Rolling auto captions repeat the previous cue's lines; keep only the new ones.
    lines, previous = [], []
    for start, texts in cues:
        new = [t for t in texts if t not in previous]
        if new:
            lines.append(f"[{fmt_time(start)}] {' '.join(new)}")
        previous = texts
    return lines


def whisper_lines(media: Path, model_name: str, language: str | None) -> list[str]:
    """Transcribes on the CPU, so it works on any computer."""
    from faster_whisper import WhisperModel

    model = WhisperModel(model_name, device="cpu", compute_type="int8", download_root=str(MODELS_DIR / "hub"))
    segments, info = model.transcribe(str(media), language=language, beam_size=5, vad_filter=True)
    lines = [f"[{fmt_time(s.start)}] {s.text.strip()}" for s in segments]
    print(f"Whisper {model_name}: language {info.language} ({info.language_probability:.2f}), {len(lines)} segments")
    return lines


def extract_frames(video: Path, frames_dir: Path, every: float) -> int:
    """One 480 px wide JPEG every `every` seconds: frame_0001 is t=0, frame_000k is t=(k-1)*every."""
    shutil.rmtree(frames_dir, ignore_errors=True)
    frames_dir.mkdir(parents=True)
    subprocess.run(
        [FFMPEG, "-hide_banner", "-loglevel", "error", "-i", str(video),
         "-vf", f"fps=1/{every},scale=480:-2", "-q:v", "3", str(frames_dir / "frame_%04d.jpg")],
        check=True,
    )
    return len(list(frames_dir.glob("frame_*.jpg")))


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("source", help="video URL (anything yt-dlp supports) or local video file")
    parser.add_argument("--name", help="output folder name under analisis/ (default: from video id / file)")
    parser.add_argument("--every", type=float, default=5, help="seconds between frames (default 5)")
    parser.add_argument("--height", type=int, default=480, help="max download height (default 480)")
    parser.add_argument("--force-whisper", action="store_true", help="ignore platform subtitles")
    parser.add_argument("--model", default="small", help="Whisper model (default small; large-v3-turbo is better and slower)")
    parser.add_argument("--language", help="language of the video, e.g. es (default: auto-detect)")
    args = parser.parse_args()

    local = Path(args.source)
    is_local = local.is_file()
    if is_local:
        name = args.name or slug(local.stem)
    else:
        with yt_dlp.YoutubeDL(YDL_BASE) as ydl:
            meta = ydl.extract_info(args.source, download=False, process=False)
        name = args.name or slug(f"{meta.get('extractor_key', 'web')}-{meta.get('id', 'video')}")
    out_dir = OUTPUT_DIR / name
    out_dir.mkdir(parents=True, exist_ok=True)
    print(f"Output: {out_dir}")

    if is_local:
        video, subs = local.resolve(), None
    else:
        for old in out_dir.glob("video.*"):
            old.unlink()
        video, subs = download(args.source, out_dir, args.height, args.force_whisper, args.language)

    if subs:
        lines, origin = vtt_to_lines(subs), f"platform subtitles ({subs.name})"
    else:
        lines, origin = whisper_lines(video, args.model, args.language), f"faster-whisper {args.model}"
    (out_dir / "transcript.txt").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"Transcript from {origin}: {len(lines)} lines -> transcript.txt")

    count = extract_frames(video, out_dir / "frames", args.every)
    print(f"Frames: {count} (one every {args.every:g} s) -> frames/")


if __name__ == "__main__":
    try:
        main()
    except yt_dlp.utils.DownloadError as exc:
        sys.exit(f"Could not download it. {exc}")
