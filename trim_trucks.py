"""Rapikan PNG truk besar: buang area transparan di sekelilingnya.
Pakai kalau halaman dibuka lewat file:// (double-click index.html) karena browser memblok auto-trim.
Cara pakai (di folder yang ada index.html):
    pip3 install pillow        # sekali saja
    python3 trim_trucks.py
File asli disalin dulu ke assets/maintenance/detail/_original/ """
import os, shutil
from PIL import Image

FOLDER = os.path.join("assets", "maintenance", "detail")
BACKUP = os.path.join(FOLDER, "_original")
os.makedirs(BACKUP, exist_ok=True)

for name in sorted(os.listdir(FOLDER)):
    path = os.path.join(FOLDER, name)
    if not (os.path.isfile(path) and name.lower().endswith(".png")):
        continue
    im = Image.open(path).convert("RGBA")
    alpha = im.getchannel("A").point(lambda a: 255 if a > 24 else 0)   # abaikan bayangan yang super tipis
    box = alpha.getbbox()
    if not box or box == (0, 0, im.width, im.height):
        print(f"{name}: sudah rapat, dilewati")
        continue
    shutil.copy2(path, os.path.join(BACKUP, name))
    im.crop(box).save(path)
    print(f"{name}: {im.size} -> {im.crop(box).size}")
print("selesai")