#!/usr/bin/env python3
"""Draw what the installers of the studio show, from design/components/installer/preview.html.

Usage: python3 tools/draw_installers.py [<Chrome or Chromium>]

The pictures are committed: packing the studio needs no browser. Standard library only.
"""

import os
import shutil
import struct
import subprocess
import sys
import tempfile
import zlib
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
PAGE = REPO / "design/components/installer/preview.html"
OUT = REPO / "studio/app/installer"
# Its name in the page, its size, the file, and how many pixels for one of the page.
PIECES = [
    ("dmg", 660, 420, "dmg-background.png", 2),
    ("sidebar", 164, 314, "windows-sidebar.bmp", 1),
    ("header", 150, 57, "windows-header.bmp", 1),
]
BROWSERS = ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "google-chrome", "chromium", "chrome"]


def browser() -> str:
    for name in [*sys.argv[1:2], *BROWSERS]:
        found = shutil.which(name)
        if found:
            return found
    sys.exit("No Chrome or Chromium found: give its path.")


def chunks(png: bytes):
    at = 8
    while at < len(png):
        size, = struct.unpack(">I", png[at:at + 4])
        yield png[at + 4:at + 8], png[at + 8:at + 8 + size]
        at += 12 + size


def rows(png: bytes) -> "tuple[int, int, list[bytes]]":
    """The pixels of an 8-bit PNG as Chrome writes it, each row in red, green, blue."""
    parts = list(chunks(png))
    width, height, depth, colour, _, _, interlaced = struct.unpack(">IIBBBBB", parts[0][1])
    if depth != 8 or colour not in (2, 6) or interlaced:
        sys.exit("This browser writes a PNG this script does not read.")
    step = 3 if colour == 2 else 4
    raw = zlib.decompress(b"".join(data for name, data in parts if name == b"IDAT"))
    before, all_rows = bytearray(width * step), []
    for y in range(height):
        start = y * (width * step + 1)
        kind, line = raw[start], bytearray(raw[start + 1:start + 1 + width * step])
        for i in range(len(line)):
            left = line[i - step] if i >= step else 0
            up, corner = before[i], before[i - step] if i >= step else 0
            if kind == 1:
                add = left
            elif kind == 2:
                add = up
            elif kind == 3:
                add = (left + up) // 2
            elif kind == 4:
                near = left + up - corner
                add = min((left, up, corner), key=lambda v: abs(near - v))
            else:
                add = 0
            line[i] = (line[i] + add) & 255
        all_rows.append(b"".join(bytes(line[x:x + 3]) for x in range(0, len(line), step)))
        before = line
    return width, height, all_rows


def bmp(png: bytes) -> bytes:
    """24 bits and the oldest header: the only kind NSIS shows everywhere."""
    width, height, lines = rows(png)
    pad = b"\0" * (-width * 3 % 4)
    body = b"".join(b"".join(line[x:x + 3][::-1] for x in range(0, len(line), 3)) + pad for line in reversed(lines))
    return (struct.pack("<2sIHHI", b"BM", 54 + len(body), 0, 0, 54)
            + struct.pack("<IiiHHIIiiII", 40, width, height, 1, 24, 0, len(body), 2835, 2835, 0, 0) + body)


def dense(png: bytes, scale: int) -> bytes:
    """Says how many pixels make a point: without it the Finder shows the picture twice too large."""
    per_metre = round(72 * scale / 0.0254)
    kept = [(n, d) for n, d in chunks(png) if n != b"pHYs"]
    kept.insert(1, (b"pHYs", struct.pack(">IIB", per_metre, per_metre, 1)))
    return png[:8] + b"".join(struct.pack(">I", len(d)) + n + d + struct.pack(">I", zlib.crc32(n + d)) for n, d in kept)


def main() -> None:
    chrome = browser()
    OUT.mkdir(exist_ok=True)
    for piece, width, height, name, scale in PIECES:
        with tempfile.TemporaryDirectory() as folder:
            shot = os.path.join(folder, "shot.png")
            subprocess.run([chrome, "--headless", "--hide-scrollbars", "--allow-file-access-from-files", f"--user-data-dir={folder}/profile",
                            f"--force-device-scale-factor={scale}", f"--window-size={width},{height}", "--virtual-time-budget=3000",
                            f"--screenshot={shot}", f"{PAGE.as_uri()}#{piece}"], check=True, capture_output=True, timeout=90)
            png = Path(shot).read_bytes()
        if struct.unpack(">II", png[16:24]) != (width * scale, height * scale):
            sys.exit(f"{piece}: the picture does not have the size asked for.")
        (OUT / name).write_bytes(bmp(png) if name.endswith(".bmp") else dense(png, scale))
        print(f"{name}: {width} x {height}, {scale} pixel(s) for one")


if __name__ == "__main__":
    main()
