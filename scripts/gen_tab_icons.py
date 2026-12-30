"""Generate crisp 32x32 pixel-art bottom navigation tab icons for Mendeleev's Municipal Works."""
import os
from PIL import Image, ImageDraw
from px_lib import PixelCanvas, OUTLINE_DARK, WHITE


def draw_rigs() -> Image.Image:
    """Bold industrial mining pickaxe with curved steel head, brass collar, oak shaft & ore glint."""
    fg = PixelCanvas(32, 32)

    # Diagonal sturdy oak handle (bottom-left to upper-right)
    # Draw wide shaded shaft with warm wood grain
    fg.line(5, 26, 20, 11, '#7a4518', 5)
    fg.line(5, 26, 20, 11, '#b56e28', 3)
    fg.line(5, 25, 19, 11, '#e09a46', 1)
    # Pommel cap at bottom-left
    fg.circle(5, 26, 2.5, '#8c531e')
    fg.px(4, 25, '#f0b868')

    # Brass mounting collar where handle meets steel head
    fg.poly([(16, 11), (20, 7), (24, 11), (20, 15)], '#b87412')
    fg.poly([(17, 11), (20, 8), (23, 11), (20, 14)], '#f2c138')
    fg.px(19, 10, '#fff4b0')

    # Sweeping heavy curved steel pickaxe head (top-left spike -> center -> bottom-right spike)
    head_dark = [
        (7, 4), (14, 3), (21, 5), (26, 10), (28, 17), (27, 24),
        (24, 22), (23, 16), (20, 11), (15, 8), (9, 7),
    ]
    fg.poly(head_dark, '#566b80')

    head_mid = [
        (8, 4), (15, 3), (21, 5), (26, 10), (27, 17), (26, 22),
        (24, 16), (21, 10), (15, 7), (10, 6),
    ]
    fg.poly(head_mid, '#9db4cc')

    # Razor-bright top-outer bevel highlight along curved blade
    fg.line(9, 4, 16, 4, '#e6f2ff', 2)
    fg.line(16, 4, 22, 6, WHITE, 2)
    fg.line(22, 6, 26, 11, '#e6f2ff', 2)
    fg.line(26, 11, 27, 18, '#c8ddf2', 1)

    # Rivet detail in center boss
    fg.rect(19, 10, 2, 2, '#7a4518')
    fg.px(19, 10, '#fff4b0')

    # Subtle golden spark near upper blade tip
    fg.px(5, 3, '#ffe066')
    fg.px(29, 25, '#ffe066')

    return fg.outlined(OUTLINE_DARK).img


def draw_shop() -> Image.Image:
    """Cozy retro municipal supply shop with red/cream striped awning, glowing window & wood door."""
    fg = PixelCanvas(32, 32)

    # Stone foundation step
    fg.rect(2, 27, 28, 3, '#58697a')
    fg.rect(3, 27, 26, 1, '#9fb3c7')

    # Warm cream/timber storefront walls
    fg.rect(4, 13, 24, 14, '#c78836')
    fg.rect(5, 14, 22, 13, '#e8b45a')
    # Subtle side shadow
    fg.rect(24, 14, 3, 13, '#b87628')

    # Display window (left side) with bright cyan glass & diagonal specular shine
    fg.rect(6, 15, 11, 9, '#20364a')
    fg.rect(7, 16, 9, 7, '#58c4f5')
    fg.rect(7, 20, 9, 3, '#2d93d6')
    # Window glint
    fg.line(8, 17, 11, 17, '#d8f6ff', 1)
    fg.line(8, 18, 10, 18, WHITE, 1)
    fg.line(12, 21, 14, 19, '#b5ebff', 1)
    # Window sill
    fg.rect(5, 24, 13, 2, '#8a5018')
    fg.rect(6, 24, 11, 1, '#ffe08a')

    # Wooden shop door (right side) with brass handle & transom
    fg.rect(19, 15, 7, 12, '#4a2b12')
    fg.rect(20, 16, 5, 11, '#78461e')
    fg.rect(21, 17, 3, 4, '#ffe58f')  # warm lit door window
    fg.px(21, 17, WHITE)
    fg.rect(20, 22, 2, 2, '#f7cc38')  # brass knob

    # Awning shadow cast onto wall
    fg.rect(4, 13, 24, 2, '#7d4a16')

    # Bold sloped striped awning (top roof)
    # 5 crisp alternating red & cream awning panels
    stripe_cols = ['#d92b3a', '#fff8eb', '#d92b3a', '#fff8eb', '#d92b3a']
    stripe_dark = ['#991724', '#d6cfc0', '#991724', '#d6cfc0', '#991724']
    for i in range(5):
        x0 = 3 + i * 5
        w = 6 if i == 4 else 5
        # Slanted top section
        fg.rect(x0, 5, w, 6, stripe_cols[i])
        # Top highlight
        fg.rect(x0, 5, w, 2, '#ff6673' if i % 2 == 0 else WHITE)
        # Scalloped bottom valence lip
        fg.rect(x0, 11, w, 2, stripe_dark[i])

    # Roof cornice cap above awning
    fg.rect(4, 3, 24, 2, '#46586b')
    fg.rect(5, 3, 22, 1, '#9fb3c7')

    return fg.outlined(OUTLINE_DARK).img


def draw_town() -> Image.Image:
    """Miniature Mendeleev municipal skyline: brick clocktower, foundry smokestack & glowing windows."""
    fg = PixelCanvas(32, 32)

    # Cobblestone ground base
    fg.rect(2, 27, 28, 3, '#4c5e70')
    fg.rect(3, 27, 26, 1, '#8ea4ba')

    # Left: Industrial Foundry building + smokestack + steam puff
    fg.rect(5, 9, 4, 10, '#5a6a7a')
    fg.rect(6, 9, 2, 10, '#8498ad')
    fg.rect(4, 8, 6, 2, '#d9534f')  # red chimney band
    # Crisp white steam puffs rising
    fg.circle(7, 5, 2.2, '#e6f0fa')
    fg.circle(10, 4, 1.8, WHITE)
    # Foundry hall body
    fg.rect(3, 17, 9, 10, '#8c4438')
    fg.rect(4, 18, 7, 9, '#b85c4b')
    fg.rect(5, 20, 3, 3, '#ffe066')  # warm furnace window
    fg.px(5, 20, WHITE)

    # Right: Teal-roofed civic workshop
    fg.poly([(20, 17), (24, 13), (29, 17)], '#258796')
    fg.line(21, 16, 24, 13, '#6ce5f5', 1)
    fg.rect(20, 17, 9, 10, '#446b8c')
    fg.rect(21, 18, 7, 9, '#6492b8')
    fg.rect(22, 20, 2, 3, '#ffe066')
    fg.rect(25, 20, 2, 3, '#7ef5ff')

    # Center Hero: Tall Municipal Clocktower with golden spire
    # Spire & dome
    fg.rect(15, 2, 2, 4, '#ffe066')
    fg.px(15, 2, WHITE)
    fg.poly([(11, 10), (16, 5), (21, 10)], '#2968b8')
    fg.line(12, 9, 16, 5, '#78b8ff', 1)
    # Tower shaft
    fg.rect(11, 10, 10, 17, '#a8533e')
    fg.rect(12, 11, 8, 16, '#d6785c')
    fg.rect(18, 11, 2, 16, '#9e4733')  # right shading
    # Glowing round municipal clock face
    fg.circle(16, 15, 3.2, '#3d2817')
    fg.circle(16, 15, 2.3, '#fff9db')
    fg.px(16, 14, '#182028')  # 12 o'clock hand
    fg.px(17, 15, '#182028')  # 3 o'clock hand
    # Arched town hall entrance door
    fg.rect(14, 21, 4, 6, '#3b2414')
    fg.rect(15, 22, 2, 5, '#ffe066')

    return fg.outlined(OUTLINE_DARK).img


def draw_table() -> Image.Image:
    """Unmistakable stepped Periodic Table silhouette with jewel-toned element tiles."""
    fg = PixelCanvas(32, 32)
    fg.rect(1, 4, 5, 5, '#1e2c3b')
    fg.rect(25, 4, 5, 5, '#1e2c3b')
    fg.rect(1, 8, 9, 5, '#1e2c3b')
    fg.rect(21, 8, 9, 5, '#1e2c3b')
    fg.rect(1, 12, 29, 11, '#1e2c3b')
    fg.rect(5, 24, 21, 5, '#1e2c3b')

    def tile(x, y, col, hi):
        fg.rect(x, y, 3, 3, col)
        fg.px(x, y, hi)

    tile(2, 5, '#ff5c5c', '#ffb3b3')
    tile(26, 5, '#a875ff', '#dfc7ff')

    tile(2, 9, '#ff6b5c', '#ffbfb8')
    tile(6, 9, '#f5a638', '#ffe0a3')
    tile(22, 9, '#5794ff', '#bdd6ff')
    tile(26, 9, '#a875ff', '#dfc7ff')

    cols_r3 = [
        ('#ff6b5c', '#ffbfb8'),
        ('#f5a638', '#ffe0a3'),
        ('#f2cc38', '#fff4a8'),
        ('#45c985', '#a6ffd0'),
        ('#3ec7db', '#a8f2ff'),
        ('#5794ff', '#bdd6ff'),
        ('#a875ff', '#dfc7ff'),
    ]
    cols_r4 = [
        ('#ff6b5c', '#ffbfb8'),
        ('#f5a638', '#ffe0a3'),
        ('#e8b828', '#fff0a3'),
        ('#45c985', '#a6ffd0'),
        ('#3ec7db', '#a8f2ff'),
        ('#5794ff', '#bdd6ff'),
        ('#a875ff', '#dfc7ff'),
    ]
    for i, (c, h) in enumerate(cols_r3):
        tile(2 + i * 4, 14, c, h)
    for i, (c, h) in enumerate(cols_r4):
        tile(2 + i * 4, 18, c, h)

    # Detached f-block strip: 5 perfectly centered, evenly spaced tiles (x = 6, 10, 14, 18, 22)
    for i in range(5):
        c, h = ('#e86ad8', '#ffc4f7') if i % 2 == 0 else ('#ff5c94', '#ffb8d1')
        tile(6 + i * 4, 25, c, h)

    return fg.outlined(OUTLINE_DARK).img


def draw_market() -> Image.Image:
    """Brass-framed live ticker monitor with rising glowing bars, trend arrow & gold coin."""
    fg = PixelCanvas(32, 32)

    # Chunky brass/gold monitor frame
    fg.rrect(2, 4, 28, 24, '#b87614', r=2)
    fg.rrect(3, 5, 26, 22, '#f2c138', r=1)
    fg.line(4, 5, 27, 5, '#fff5b8', 1)

    # Dark recessed CRT ticker screen
    fg.rect(5, 7, 22, 18, '#13202e')
    # Subtle grid lines
    fg.line(5, 12, 26, 12, '#1f344a', 1)
    fg.line(5, 17, 26, 17, '#1f344a', 1)
    fg.line(5, 22, 26, 22, '#1f344a', 1)

    # 4 vivid rising stock bars
    bars = [
        (7, 19, 4, 5, '#e64952', '#ff949a'),   # red dip
        (12, 16, 4, 8, '#f2b830', '#fff0a6'),  # amber recovery
        (17, 13, 4, 11, '#29b854', '#8cffad'), # green climb
        (22, 10, 4, 14, '#38e06c', '#c9ffd9'), # bright green peak
    ]
    for x, y, w, h, col, hi in bars:
        fg.rect(x, y, w, h, col)
        fg.rect(x, y, w, 2, hi)

    # Glowing upward trend arrow across top of chart
    fg.line(7, 16, 14, 12, '#ffe066', 2)
    fg.line(14, 12, 18, 13, '#ffe066', 2)
    fg.line(18, 13, 24, 8, '#a6ffbe', 2)
    # Arrowhead at (24, 8)
    fg.rect(21, 8, 4, 2, WHITE)
    fg.rect(23, 8, 2, 4, WHITE)

    # Mini gleaming gold coin tucked in top-left corner with crisp dark rim
    fg.circle(7, 7, 4.8, '#182028')
    fg.circle(7, 7, 3.8, '#b87412')
    fg.circle(7, 7, 2.8, '#ffd94a')
    fg.px(6, 6, WHITE)
    fg.px(7, 7, '#7a3c04')

    return fg.outlined(OUTLINE_DARK).img


def draw_menu() -> Image.Image:
    """Municipal ledger clipboard with brass clamp, crisp checklist lines & steel settings gear."""
    fg = PixelCanvas(32, 32)

    # Clipboard wood/leather backing
    fg.rrect(4, 5, 21, 24, '#7a4a1e', r=2)
    fg.rrect(5, 6, 19, 22, '#a6672b', r=1)

    # Crisp ivory ledger sheet
    fg.rect(7, 8, 15, 18, '#e8e4d3')
    fg.rect(7, 8, 14, 17, '#fffdf5')

    # Brass top clipboard clamp
    fg.rrect(10, 2, 9, 4, '#b87412', r=1)
    fg.rect(11, 3, 7, 2, '#ffd94a')
    fg.rect(9, 5, 11, 3, '#d9981e')
    fg.rect(10, 5, 9, 1, '#fff5b8')

    # Ledger header & checklist rows
    fg.rect(9, 10, 11, 2, '#2968b8')  # blue title bar
    # Row 1: green check + ink bar
    fg.rect(9, 14, 2, 2, '#29b854')
    fg.rect(12, 14, 8, 2, '#4a5c70')
    # Row 2: green check + ink bar
    fg.rect(9, 18, 2, 2, '#29b854')
    fg.rect(12, 18, 7, 2, '#4a5c70')
    # Row 3: amber bullet + shorter bar
    fg.rect(9, 22, 2, 2, '#e5a417')
    fg.rect(12, 22, 5, 2, '#6a7d91')

    # Chunky steel & brass settings gear tucked cleanly at bottom-right with crisp dark cutout rim
    cx, cy = 23, 23
    gear_offsets = [
        (0, -6), (0, 6), (-6, 0), (6, 0),
        (-4, -4), (4, -4), (-4, 4), (4, 4),
    ]
    # Dark separation shadow around gear so it pops cleanly off the ivory paper
    for dx, dy in gear_offsets:
        fg.rect(cx + dx - 2, cy + dy - 2, 5, 5, '#182028')
    fg.circle(cx, cy, 5.6, '#182028')

    for dx, dy in gear_offsets:
        fg.rect(cx + dx - 1, cy + dy - 1, 3, 3, '#6e849c')
        fg.px(cx + dx - 1, cy + dy - 1, '#d6e6f5')
    fg.circle(cx, cy, 4.5, '#566b80')
    fg.circle(cx, cy, 3.5, '#adc2d9')
    fg.arc(cx, cy, 3.4, 3.4, 190, 290, 1.2, WHITE, steps=16)
    # Brass gear hub & dark axle hole
    fg.circle(cx, cy, 2.0, '#f2c138')
    fg.circle(cx, cy, 1.0, '#182028')

    return fg.outlined(OUTLINE_DARK).img


def main():
    os.makedirs('public/sprites', exist_ok=True)
    icons = [
        ('rigs', draw_rigs()),
        ('shop', draw_shop()),
        ('town', draw_town()),
        ('table', draw_table()),
        ('market', draw_market()),
        ('menu', draw_menu()),
    ]

    sheet = Image.new('RGBA', (32 * len(icons), 32), (0, 0, 0, 0))
    # Preview on BOTH dark inactive tab (#27384b) and bright cream active tab (#f8f7ee), at 4x & actual 24/28px!
    prev = Image.new('RGBA', (920, 320), (20, 28, 38, 255))
    pdraw = ImageDraw.Draw(prev)

    for idx, (name, img) in enumerate(icons):
        sheet.paste(img, (idx * 32, 0))

        x = 16 + idx * 150
        # 4x magnified on cream active tab background
        pdraw.rectangle([x, 16, x + 136, 152], fill=(248, 247, 238, 255), outline=(24, 32, 40, 255))
        big = img.resize((128, 128), Image.Resampling.NEAREST)
        prev.alpha_composite(big, (x + 4, 20))

        # Actual mobile sizes (24px & 28px) on BOTH cream active & dark slate inactive tabs
        pdraw.rectangle([x, 166, x + 66, 236], fill=(248, 247, 238, 255), outline=(24, 32, 40, 255))
        prev.alpha_composite(img.resize((24, 24), Image.Resampling.NEAREST), (x + 6, 190))
        prev.alpha_composite(img.resize((28, 28), Image.Resampling.NEAREST), (x + 34, 188))

        pdraw.rectangle([x + 70, 166, x + 136, 236], fill=(39, 56, 75, 255), outline=(24, 32, 40, 255))
        prev.alpha_composite(img.resize((24, 24), Image.Resampling.NEAREST), (x + 76, 190))
        prev.alpha_composite(img.resize((28, 28), Image.Resampling.NEAREST), (x + 104, 188))

        pdraw.text((x + 4, 248), name.upper(), fill=(255, 224, 102, 255))

    out_path = 'public/sprites/tab-icons.png'
    sheet.save(out_path, optimize=True)
    scratch_dir = '/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/7b15543c-6e47-4b34-94f2-f90f2b910e47/scratch'
    os.makedirs(scratch_dir, exist_ok=True)
    preview_path = os.path.join(scratch_dir, 'tab_icons_preview.png')
    prev.save(preview_path)
    print(f'Generated {out_path} ({os.path.getsize(out_path)} bytes) and {preview_path}')


if __name__ == '__main__':
    main()
