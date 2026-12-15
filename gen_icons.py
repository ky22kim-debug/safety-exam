# 아이콘 생성: 안전 노란색 바탕 + 검은 사선 띠 + 체크 표시
from PIL import Image, ImageDraw
Y = (255, 194, 14, 255); K = (20, 20, 20, 255)

def icon(size, maskable=False):
    img = Image.new("RGBA", (size, size), Y if maskable else (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if not maskable:
        d.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * .22), fill=Y)
    s = size / 100
    # 아래쪽 사선 띠
    band_top = 74 * s
    for i in range(-2, 12):
        x = i * 14 * s
        d.polygon([(x, size), (x + 7 * s, size), (x + 7 * s + (size - band_top), band_top), (x + (size - band_top), band_top)], fill=K)
    d.rectangle([0, band_top - 3 * s, size, band_top], fill=K)
    # 체크 표시
    pad = 12 if maskable else 0
    pts = [(28 * s + pad * s * .2, 40 * s), (44 * s, 56 * s), (74 * s - pad * s * .2, 24 * s)]
    d.line(pts, fill=K, width=int(11 * s), joint="curve")
    if not maskable:  # 둥근 모서리 밖으로 나간 띠를 잘라냄
        mask = Image.new("L", (size, size), 0)
        ImageDraw.Draw(mask).rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * .22), fill=255)
        img.putalpha(mask)
    return img

for n in (192, 512):
    icon(n).save(f"icons/icon-{n}.png")
    icon(n, True).save(f"icons/icon-{n}-maskable.png")
print("icons generated")
