"""Video delivery and full-stream checks shared by all studio renders."""

import json
import subprocess
from fractions import Fraction
from pathlib import Path

import numpy as np
from PIL import Image

from .studio import run, tool


def encode(path, frames, size, fps, crf=17):
    """Write a silent, seekable H.264 film without intermediate frame files."""
    width, height = size
    cmd = [
        tool("ffmpeg"),
        "-nostdin",
        "-v",
        "error",
        "-y",
        "-f",
        "rawvideo",
        "-pix_fmt",
        "rgb24",
        "-s",
        f"{width}x{height}",
        "-framerate",
        str(fps),
        "-i",
        "-",
        "-an",
        "-c:v",
        "libx264",
        "-preset",
        "slow",
        "-g",
        str(fps),
        "-pix_fmt",
        "yuv420p",
        "-crf",
        str(crf),
        "-movflags",
        "+faststart",
        str(path),
    ]
    with subprocess.Popen(cmd, stdin=subprocess.PIPE) as pipe:
        try:
            count = 0
            for frame in frames:
                if frame.size != size:
                    raise ValueError(f"Unexpected frame size {frame.size} for {path}")
                pipe.stdin.write(frame.convert("RGB").tobytes())
                count += 1
        except BaseException:
            pipe.kill()
            raise
        finally:
            pipe.stdin.close()
        if pipe.wait():
            raise RuntimeError(f"Video encoding failed for {path}")
    return verify(path, count, size, fps)


def verify(path, total, size, fps):
    result = run(
        tool("ffprobe"),
        "-v",
        "error",
        "-show_streams",
        "-of",
        "json",
        path,
        capture_output=True,
        text=True,
    )
    streams = json.loads(result.stdout)["streams"]
    video = streams[0] if streams else {}
    if (
        len(streams) != 1
        or video.get("codec_name") != "h264"
        or Fraction(video["avg_frame_rate"]) != fps
        or video["pix_fmt"] != "yuv420p"
        or (video["width"], video["height"]) != tuple(size)
        or abs(float(video["duration"]) - total / fps) > 0.001
    ):
        raise ValueError(f"Expected a silent H.264 clip at {size} for {total / fps}s: {path}")
    # Read every frame. Catch partial files, black frames and frozen timelines.
    raw = run(
        tool("ffmpeg"),
        "-nostdin",
        "-v",
        "error",
        "-xerror",
        "-i",
        path,
        "-vf",
        "scale=128:72,format=gray",
        "-f",
        "rawvideo",
        "-",
        stdout=subprocess.PIPE,
    ).stdout
    frames = np.frombuffer(raw, np.uint8).reshape(-1, 72, 128).astype(np.float32)
    if not total or len(frames) != total or frames.std(axis=(1, 2)).min() < 2:
        raise ValueError(f"Missing or blank frames in {path}")
    change = np.abs(frames - frames[0]).mean(axis=(1, 2))
    if change.max() < 0.15:
        raise ValueError(f"No visible animation in {path}")
    print(
        f"{Path(path).name}: checked {total} frames, {size[0]}×{size[1]}, {fps} fps, "
        f"{Path(path).stat().st_size:,} bytes, mean first/last difference {change[-1]:.2f}/255"
    )
    return frames


def decode(path, size):
    width, height = size
    cmd = [
        tool("ffmpeg"),
        "-nostdin",
        "-v",
        "error",
        "-xerror",
        "-i",
        str(path),
        "-vf",
        f"scale={width}:{height}",
        "-pix_fmt",
        "rgb24",
        "-f",
        "rawvideo",
        "-",
    ]
    with subprocess.Popen(cmd, stdout=subprocess.PIPE) as process:
        while data := process.stdout.read(width * height * 3):
            yield Image.frombytes("RGB", size, data)
        if process.wait():
            raise RuntimeError(f"Frame decoding failed for {path}")


def webm(mp4, size=(1120, 630), crf=26, keyframe=30, speed=3):
    """Smaller VP9 version for browsers without AVC playback and inline previews."""
    target = mp4.with_suffix(".webm")
    run(
        tool("ffmpeg"),
        "-v",
        "error",
        "-nostdin",
        "-y",
        "-i",
        mp4,
        "-an",
        "-vf",
        f"scale={size[0]}:{size[1]}",
        "-c:v",
        "libvpx-vp9",
        "-row-mt",
        "1",
        "-cpu-used",
        str(speed),
        "-g",
        str(keyframe),
        "-threads",
        "8",
        "-b:v",
        "0",
        "-crf",
        str(crf),
        "-fflags",
        "+bitexact",
        target,
    )
    verify_webm(mp4, size)


def verify_webm(mp4, size=(1120, 630)):
    target = mp4.with_suffix(".webm")
    run(tool("ffmpeg"), "-v", "error", "-nostdin", "-xerror", "-i", target, "-f", "null", "-")

    def stream(path):
        report = run(
            tool("ffprobe"),
            "-v",
            "error",
            "-show_streams",
            "-count_frames",
            "-of",
            "json",
            path,
            capture_output=True,
            text=True,
        )
        [video] = json.loads(report.stdout)["streams"]
        return video

    source = stream(mp4)
    alt = stream(target)
    if (
        alt["codec_name"] != "vp9"
        or (alt["width"], alt["height"]) != size
        or source["nb_read_frames"] != alt["nb_read_frames"]
        or Fraction(alt["avg_frame_rate"]) != 30
    ):
        raise ValueError(f"WebM does not match the source movie: {target}")
