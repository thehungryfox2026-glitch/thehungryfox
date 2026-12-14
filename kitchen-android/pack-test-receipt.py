"""Convert the dashboard's actual print CSS output to a 384-dot test receipt."""
import json
import struct
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

source, destination, layout = sys.argv[1:]
layout = json.loads(layout)
width = 384
scale = width / layout["width"]
with Image.open(source) as source_image:
    height = round(source_image.height * width / source_image.width)
    sheet = source_image.convert("L").resize((width, height), Image.Resampling.LANCZOS)
sheet = sheet.point(lambda v: 0 if v < 160 else 255, "1")
font = ImageFont.truetype("LiberationSans-Regular.ttf", round(layout["font"] * scale))
digit_width = round(font.getlength("0"))
digit_height = round(layout["h"] * scale)
origin_x = round(layout["x"] * scale)
origin_y = round(layout["y"] * scale)
assert origin_x + 10 * digit_width <= width
assert origin_y + digit_height <= height
digits = bytearray()
for label in "0123456789":
    glyph = Image.new("L", (digit_width, digit_height), 255)
    draw = ImageDraw.Draw(glyph)
    draw.text((0, 0), label, font=font, fill=0)
    digits.extend(pixel < 160 for pixel in glyph.getdata())
ink = bytes(byte ^ 0xff for byte in sheet.tobytes())
Path(destination).write_bytes(struct.pack(">6H", width, height, origin_x, origin_y,
    digit_width, digit_height) + ink + digits)
print(f"Packed dashboard receipt: {width} × {height} dots")
