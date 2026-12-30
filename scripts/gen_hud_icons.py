"""Generate crisp 32x32 pixel-art HUD icons (gold coin, lightning bolt, Erlenmeyer flask)."""
import os
from PIL import Image, ImageDraw
from px_lib import PixelCanvas, OUTLINE_DARK, WHITE


def draw_coin() -> Image.Image:
    fg = PixelCanvas(32, 32)
    # Slight 3D extruded coin edge (bottom-right rim)
    fg.circle(17, 17, 12.2, '#a6680a')
    # Main front circular gold coin
    fg.circle(15, 15, 12.2, '#e5a417')
    fg.circle(15, 15, 10.2, '#f7cc38')
    # Recessed inner ring bevel
    fg.ring(15, 15, 10.4, 10.4, 8.8, 8.8, '#c27e0e')
    fg.arc(15, 15, 10.8, 10.8, 195, 290, 1.8, '#fff7b5', steps=24)
    fg.circle(15, 15, 8.7, '#ffd94a')
    # Subtle top-left metallic sheen across coin face
    fg.poly([(9, 12), (16, 7), (19, 8), (10, 16)], '#fff4a6')

    # Crisp high-contrast pixel-art '$' embossed in center (readable even at 16-20px!)
    def draw_dollar(ox, oy, col):
        # Vertical spine
        fg.rect(ox + 3, oy + 0, 2, 13, col)
        # Top bar of S
        fg.rect(ox + 1, oy + 2, 6, 2, col)
        # Upper-left curve
        fg.rect(ox + 0, oy + 3, 2, 3, col)
        # Middle bar of S
        fg.rect(ox + 1, oy + 5, 6, 2, col)
        # Lower-right curve
        fg.rect(ox + 6, oy + 7, 2, 3, col)
        # Bottom bar of S
        fg.rect(ox + 1, oy + 9, 6, 2, col)

    # Subtle bright specular bevel offset 1px down-right, crisp dark-bronze '$' on top
    draw_dollar(12, 10, '#fff7b5')
    draw_dollar(11, 9, '#7a3c04')
    # Crisp white glint tucked inside upper-left rim
    fg.rect(8, 7, 3, 2, WHITE)
    fg.px(7, 9, WHITE)
    return fg.outlined(OUTLINE_DARK).img


def draw_bolt() -> Image.Image:
    fg = PixelCanvas(32, 32)
    # Bold, razor-sharp classic diagonal high-voltage lightning bolt polygon!
    bolt_pts = [
        (20, 2),   # top-right tip
        (6, 17),   # left elbow
        (14, 17),  # inner left notch
        (10, 29),  # razor bottom tip
        (26, 13),  # right elbow
        (17, 13),  # inner right notch
    ]
    # Deep golden-amber base fill
    fg.poly(bolt_pts, '#eb920e')
    # Bright vivid electric-yellow main body
    fg.poly([
        (19, 3),
        (8, 16),
        (15, 16),
        (12, 27),
        (24, 14),
        (16, 14),
    ], '#ffe033')
    # Hot lemon-white left-edge lightning flash highlight
    fg.poly([
        (19, 3),
        (9, 15),
        (14, 15),
        (18, 7),
    ], '#fff8b8')
    fg.line(18, 4, 10, 14, WHITE, 2)
    fg.line(15, 18, 12, 25, '#fff8b8', 1)
    # Warm orange lower-right bevel
    fg.line(24, 14, 13, 27, '#c76c06', 1)
    return fg.outlined(OUTLINE_DARK).img


def draw_flask(collected: bool = True) -> Image.Image:
    fg = PixelCanvas(32, 32)
    # Classic unmistakable Conical Erlenmeyer Chemistry Flask!
    # Flared glass lip rim
    fg.rrect(10, 3, 12, 3, '#c4e0f0', r=1)
    fg.rect(11, 3, 7, 1, WHITE)
    # Cylindrical glass neck
    fg.rect(12, 6, 8, 6, '#9ec4d9')
    fg.rect(14, 6, 2, 6, '#e8f7ff')
    # Conical triangular glass body with rounded bottom corners
    fg.poly([(12, 12), (20, 12), (28, 25), (26, 28), (6, 28), (4, 25)], '#8fb8cc')
    # Inner dark glass chamber
    fg.poly([(14, 12), (18, 12), (26, 25), (24, 27), (8, 27), (6, 25)], '#223242')

    # Chemical liquid inside lower 60% of the conical flask
    if collected:
        liq_dark = '#127a36'
        liq_mid = '#2fd964'
        liq_hi = '#a6ffbe'
        bubble_col = '#e8ffee'
    else:
        liq_dark = '#3c4959'
        liq_mid = '#5e7085'
        liq_hi = '#9fb2c7'
        bubble_col = '#cfdbe8'

    fg.poly([(10, 19), (22, 19), (26, 25), (24, 27), (8, 27), (6, 25)], liq_mid)
    # Right-side shadow inside liquid for 3D volume
    fg.poly([(18, 19), (22, 19), (26, 25), (24, 27), (19, 27)], liq_dark)
    # Bright horizontal liquid meniscus surface
    fg.line(10, 19, 22, 19, liq_hi, 1)
    fg.line(11, 20, 19, 20, liq_hi, 1)
    # Rising reagent bubbles inside flask
    if collected:
        fg.circle(13, 23, 1.5, bubble_col)
        fg.circle(18, 24, 1.3, liq_hi)
        fg.rect(16, 15, 2, 2, liq_hi)
        fg.px(15, 12, WHITE)
    else:
        fg.px(14, 23, bubble_col)

    # Crisp glass reflection along left angled wall
    fg.line(13, 13, 7, 24, '#e8f7ff', 1)
    fg.line(14, 14, 9, 22, WHITE, 1)

    return fg.outlined(OUTLINE_DARK).img


def main():
    os.makedirs('public/sprites', exist_ok=True)
    icons = [
        ('coin', draw_coin()),
        ('bolt', draw_bolt()),
        ('flask_on', draw_flask(True)),
        ('flask_off', draw_flask(False)),
    ]

    sheet = Image.new('RGBA', (32 * len(icons), 32), (0, 0, 0, 0))
    # Preview on both cream HUD background (#f8f7ee) and dark background (#182028) at 4x + 1x!
    prev = Image.new('RGBA', (620, 290), (24, 32, 44, 255))
    pdraw = ImageDraw.Draw(prev)

    for idx, (name, img) in enumerate(icons):
        sheet.paste(img, (idx * 32, 0))

        # 4x magnified on cream HUD chip
        x = 16 + idx * 150
        pdraw.rectangle([x, 16, x + 136, 152], fill=(248, 247, 238, 255), outline=(24, 32, 40, 255))
        big = img.resize((128, 128), Image.Resampling.NEAREST)
        prev.alpha_composite(big, (x + 4, 20))

        # Actual HUD size (20px & 16px) on cream pill
        pdraw.rectangle([x, 166, x + 136, 226], fill=(248, 247, 238, 255), outline=(24, 32, 40, 255))
        prev.alpha_composite(img.resize((20, 20), Image.Resampling.NEAREST), (x + 16, 186))
        prev.alpha_composite(img.resize((32, 32), Image.Resampling.NEAREST), (x + 52, 180))
        prev.alpha_composite(img.resize((16, 16), Image.Resampling.NEAREST), (x + 102, 188))
        pdraw.text((x + 4, 236), name, fill=(245, 242, 230, 255))

    sheet.save('public/sprites/hud-icons.png', optimize=True)
    scratch_dir = '/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/7b15543c-6e47-4b34-94f2-f90f2b910e47/scratch'
    os.makedirs(scratch_dir, exist_ok=True)
    preview_path = os.path.join(scratch_dir, 'hud_icons_preview.png')
    prev.save(preview_path)
    print(f'Generated hud-icons.png ({os.path.getsize("public/sprites/hud-icons.png")} bytes) and {preview_path}')


if __name__ == '__main__':
    main()
