"""Generate crisp 64x64 pixel-art sprites for Foundry Compounds, Civic Landmarks,
and the 320x116 layered Town Skyline panorama."""
import math
import os
from PIL import Image
from px_lib import PixelCanvas, compose_scene, OUTLINE_DARK, WHITE, shade

COMPOUND_IDS = [
    'steel_beam',
    'brass_valves',
    'optic_glass',
    'grid_battery',
    'tungsten_carbide',
    'titanium_alloy',
    'superconductor',
    'shielded_core',
]

LANDMARK_IDS = [
    'water_tower',
    'neon_district',
    'optic_spire',
    'battery_bank',
    'titanium_bridge',
    'cryo_observatory',
    'assay_mint',
    'tokamak_dome',
]


def draw_compound(cid: str) -> Image.Image:
    bg = PixelCanvas(64, 64)
    fg = PixelCanvas(64, 64)

    if cid == 'steel_beam':
        # Structural Steel (Fe·C): Heavy riveted I-beam girder in warm forge glow
        bg.grad_v(0, 0, 64, 64, ['#283240', '#414f63'])
        bg.radial_glow(32, 42, 24, '#6b361a')
        # Diagonal steel I-beam
        fg.poly([(10, 44), (40, 14), (54, 24), (24, 54)], '#5a6b7d')
        # Top flange
        fg.poly([(8, 40), (38, 10), (46, 15), (16, 45)], '#a6bad0')
        fg.poly([(10, 40), (38, 12), (41, 14), (13, 42)], '#ddebf7')
        # Bottom flange
        fg.poly([(20, 50), (50, 20), (56, 25), (26, 55)], '#8498ad')
        fg.poly([(22, 50), (50, 22), (52, 24), (24, 52)], '#b8cce0')
        # Rivets along web
        for rx, ry in [(22, 40), (28, 34), (34, 28), (40, 22)]:
            fg.circle(rx, ry, 2, '#d5e4f2')
            fg.px(rx - 1, ry - 1, WHITE)
        # Subtle hot forge sparks
        for sx, sy in [(14, 18), (50, 44), (46, 12)]:
            fg.rect(sx, sy, 2, 2, '#ffae42')

    elif cid == 'brass_valves':
        # Brass Precision Valves (Cu·Zn): Polished brass pipe fitting with red wheel valve
        bg.grad_v(0, 0, 64, 64, ['#2b261d', '#473d2c'])
        bg.radial_glow(32, 34, 24, '#694e1c')
        # Horizontal brass pipe + flanges
        fg.rrect(8, 32, 48, 14, '#c78c28', r=2)
        fg.rect(10, 34, 44, 4, '#f7cf68')
        fg.rect(10, 42, 44, 3, '#8c5a14')
        fg.rrect(6, 29, 7, 20, '#b57b20', r=2)
        fg.rect(7, 31, 2, 16, '#ffe596')
        fg.rrect(51, 29, 7, 20, '#b57b20', r=2)
        fg.rect(52, 31, 2, 16, '#ffe596')
        # Vertical valve stem + bonnet
        fg.rrect(25, 24, 14, 12, '#d99c32', r=2)
        fg.rect(29, 16, 6, 10, '#f2c14e')
        # Red crimson spoked handwheel
        fg.rrect(16, 11, 32, 7, '#cc2936', r=3)
        fg.rect(18, 12, 28, 2, '#ff7a85')
        fg.rect(29, 10, 6, 9, '#ffe066')

    elif cid == 'optic_glass':
        # Optic Fiber Glass (SiO2·Ge): Faceted prism lens + glowing cyan fiber bundle
        bg.grad_v(0, 0, 64, 64, ['#112438', '#1d3c59'])
        bg.radial_glow(32, 30, 26, '#1f6f99')
        # Glowing cyan fiber strands streaming right
        for idx, y0 in enumerate([22, 29, 36, 43]):
            col = '#5ce6ff' if idx % 2 == 0 else '#a8f6ff'
            fg.line(34, y0, 56, y0 - 4 + idx * 3, col, 2)
            fg.circle(55, y0 - 4 + idx * 3, 2, WHITE)
        # Faceted crystal glass prism on left-center
        fg.poly([(10, 48), (28, 12), (44, 48)], '#42b8e8')
        fg.poly([(13, 46), (28, 16), (31, 46)], '#99ebff')
        fg.poly([(28, 16), (41, 46), (31, 46)], '#2989bd')
        fg.line(28, 14, 18, 44, WHITE, 1)
        # Specular shine
        fg.rect(24, 22, 3, 3, WHITE)

    elif cid == 'grid_battery':
        # Lithium Grid Battery (LiCoO2): Industrial teal/slate power cell with emerald charge bars
        bg.grad_v(0, 0, 64, 64, ['#18262e', '#263f47'])
        bg.radial_glow(32, 34, 24, '#1b6b3a')
        # Top terminals
        fg.rrect(18, 9, 9, 7, '#d99a32', r=1)
        fg.rect(19, 10, 3, 5, '#ffe066')
        fg.rrect(37, 9, 9, 7, '#9fb2c7', r=1)
        fg.rect(38, 10, 3, 5, '#eef6ff')
        # Heavy battery casing
        fg.rrect(13, 15, 38, 41, '#3b4e63', r=4)
        fg.rrect(16, 18, 32, 35, '#223142', r=2)
        fg.rect(14, 17, 3, 37, '#68829e')
        # 4 glowing emerald charge level segments
        for i, col in enumerate(['#7dff9c', '#45e36c', '#2bc452', '#1ea140']):
            by = 21 + i * 8
            fg.rrect(20, by, 24, 6, col, r=1)
            fg.rect(21, by + 1, 22, 2, '#c7ffd4' if i == 0 else '#8ef7a3')
        # Small lightning emblem on top rim
        fg.rect(31, 14, 3, 3, '#ffe066')

    elif cid == 'tungsten_carbide':
        # Tungsten-Carbide Bits (WC): Heavy fluted golden-carbide rotary drill head
        bg.grad_v(0, 0, 64, 64, ['#262129', '#3d3342'])
        bg.radial_glow(32, 32, 24, '#7d5b18')
        # Heavy cylindrical shank base
        fg.rrect(20, 44, 24, 12, '#5c6a7a', r=2)
        fg.rect(22, 46, 7, 8, '#95a8bd')
        fg.rrect(16, 39, 32, 7, '#3d4a59', r=2)
        # Tapered fluted carbide drill cone pointing up
        fg.poly([(17, 40), (32, 8), (47, 40)], '#997c38')
        fg.poly([(20, 39), (32, 11), (36, 39)], '#e5bf52')
        # Diagonal cutting flutes
        fg.line(21, 35, 38, 24, '#473614', 3)
        fg.line(24, 26, 36, 18, '#473614', 3)
        fg.line(22, 33, 37, 23, '#fff0a6', 1)
        fg.line(25, 24, 35, 17, '#fff0a6', 1)
        # Tip glint
        fg.rect(31, 9, 2, 4, WHITE)

    elif cid == 'titanium_alloy':
        # Aerospace Ti-Alloy (Ti·Al·V): Sleek beveled titanium hexagonal armor plate
        bg.grad_v(0, 0, 64, 64, ['#1b2738', '#2e435e'])
        bg.radial_glow(32, 32, 24, '#366599')
        # Outer hex plate
        hex_pts = [(32, 8), (54, 20), (54, 44), (32, 56), (10, 44), (10, 20)]
        fg.poly(hex_pts, '#7d93ad')
        # Upper-left metallic highlight facet
        fg.poly([(32, 10), (52, 21), (32, 32), (12, 21)], '#c7daed')
        fg.poly([(12, 21), (32, 32), (32, 54), (12, 43)], '#99b0c9')
        fg.poly([(52, 21), (52, 43), (32, 54), (32, 32)], '#60758f')
        # Inner machined recessed hex + diagonal specular band
        inner = [(32, 17), (45, 24), (45, 40), (32, 47), (19, 40), (19, 24)]
        fg.poly(inner, '#4b617a')
        fg.poly([(32, 19), (43, 25), (32, 31), (21, 25)], '#8aa5c4')
        fg.line(18, 22, 38, 12, WHITE, 2)
        # Corner titanium bolts
        for bx, by in [(32, 13), (48, 22), (48, 42), (32, 51), (16, 42), (16, 22)]:
            fg.circle(bx, by, 2, '#eef7ff')

    elif cid == 'superconductor':
        # Cryo Superconductor (NbTi·He): Frost-rimmed niobium toroidal coil with electric cyan core
        bg.grad_v(0, 0, 64, 64, ['#0e1d33', '#19355c'])
        bg.radial_glow(32, 32, 26, '#1488cc')
        # Outer magnetic ring
        fg.circle(32, 32, 22, '#2d76b8')
        fg.circle(32, 32, 19, '#5ec8ff')
        fg.circle(32, 32, 12, '#0e1d33')
        # Copper-niobium coil windings wrapped around ring
        for deg in range(0, 360, 45):
            rad = math.radians(deg)
            x1 = 32 + math.cos(rad) * 12
            y1 = 32 + math.sin(rad) * 12
            x2 = 32 + math.cos(rad) * 22
            y2 = 32 + math.sin(rad) * 22
            fg.line(x1, y1, x2, y2, '#e8a848', 3)
            fg.line(x1, y1, x2, y2, '#ffe596', 1)
        # Levitating glowing cryo core inside
        fg.circle(32, 32, 7, '#7cf7ff')
        fg.circle(31, 31, 4, WHITE)

    elif cid == 'shielded_core':
        # Shielded Isotopic Core (U·Pb·Pt): Armored lead-platinum containment cylinder with emerald reactor core
        bg.grad_v(0, 0, 64, 64, ['#1a1e29', '#2b3245'])
        bg.radial_glow(32, 32, 26, '#1e9947')
        # Top and bottom heavy lead-platinum endcaps
        fg.rrect(14, 9, 36, 11, '#8596ab', r=3)
        fg.rect(16, 11, 14, 7, '#c7d8eb')
        fg.rrect(14, 44, 36, 11, '#68798f', r=3)
        fg.rect(16, 46, 14, 7, '#9eb3c9')
        # Armored vertical containment struts
        fg.rect(17, 19, 6, 26, '#4f5e73')
        fg.rect(41, 19, 6, 26, '#4f5e73')
        # Glowing green isotopic fuel core inside thick glass window
        fg.rrect(23, 19, 18, 26, '#144722', r=2)
        fg.rrect(25, 21, 14, 22, '#2fd657', r=2)
        fg.rect(28, 22, 8, 20, '#9effb5')
        fg.rect(30, 24, 4, 16, WHITE)
        # Gold radiation hazard collar bands
        fg.rect(15, 18, 34, 3, '#f2b830')
        fg.rect(15, 43, 34, 3, '#f2b830')

    return compose_scene(bg, fg, OUTLINE_DARK, add_shadow=False).img


def draw_landmark_icon(lid: str) -> Image.Image:
    bg = PixelCanvas(64, 64)
    fg = PixelCanvas(64, 64)

    if lid == 'water_tower':
        bg.grad_v(0, 0, 64, 46, ['#2b466b', '#5d84ad'])
        bg.rect(0, 46, 64, 18, '#386e3c')
        bg.rect(0, 46, 64, 2, '#62b868')
        # Steel trestle legs + cross bracing
        fg.line(21, 32, 15, 56, '#4a5a6b', 3)
        fg.line(43, 32, 49, 56, '#4a5a6b', 3)
        fg.line(32, 32, 32, 56, '#5c6f82', 3)
        fg.line(18, 42, 46, 52, '#7c90a6', 2)
        fg.line(46, 42, 18, 52, '#7c90a6', 2)
        # Riveted steel cylindrical tank + conical roof
        fg.rrect(16, 17, 32, 18, '#7a8ea3', r=3)
        fg.rect(18, 19, 10, 14, '#b8cde0')
        fg.rect(16, 23, 32, 2, '#3d4c5c')
        fg.rect(16, 29, 32, 2, '#3d4c5c')
        fg.poly([(14, 17), (32, 6), (50, 17)], '#506275')
        fg.poly([(18, 16), (32, 8), (33, 16)], '#8da3ba')
        # Red beacon tip
        fg.circle(32, 6, 2, '#ff4d5a')

    elif lid == 'neon_district':
        bg.grad_v(0, 0, 64, 48, ['#141830', '#2b2452'])
        bg.rect(0, 48, 64, 16, '#2e3847')
        bg.radial_glow(32, 28, 26, '#8c2a6b')
        # Retro brick arcade building
        fg.rrect(10, 22, 44, 30, '#4f3547', r=2)
        fg.rect(12, 24, 40, 4, '#7d4d6b')
        # Glowing neon marquee sign
        fg.rrect(13, 11, 38, 13, '#182028', r=2)
        fg.box(14, 12, 36, 11, '#ff59b4')
        fg.rect(17, 15, 6, 5, '#5ce6ff')
        fg.rect(25, 15, 6, 5, '#ffe066')
        fg.rect(33, 15, 6, 5, '#62f598')
        fg.rect(41, 15, 6, 5, '#ff7a85')
        # Warm glowing shopfront windows
        fg.rrect(15, 31, 12, 14, '#ffe066', r=1)
        fg.rrect(37, 31, 12, 14, '#6ec6ff', r=1)
        fg.rrect(29, 36, 6, 16, '#222b38', r=1)

    elif lid == 'optic_spire':
        bg.grad_v(0, 0, 64, 48, ['#102036', '#1e3c61'])
        bg.rect(0, 48, 64, 16, '#2e3d4f')
        bg.radial_glow(32, 16, 22, '#29b8e8')
        # Tapered crystalline tower
        fg.poly([(22, 54), (27, 18), (37, 18), (42, 54)], '#647b94')
        fg.poly([(24, 54), (28, 18), (32, 18), (32, 54)], '#a8c2de')
        # Glowing optic signal rings
        for ry, rw in [(26, 16), (34, 20), (42, 24)]:
            fg.rrect(32 - rw // 2, ry, rw, 4, '#5ce6ff', r=1)
            fg.rect(32 - rw // 2 + 2, ry + 1, rw - 4, 2, WHITE)
        # Crown prism beacon
        fg.poly([(26, 18), (32, 6), (38, 18)], '#7cf7ff')
        fg.circle(32, 12, 3, WHITE)

    elif lid == 'battery_bank':
        bg.grad_v(0, 0, 64, 48, ['#16242b', '#27424d'])
        bg.rect(0, 48, 64, 16, '#394654')
        bg.radial_glow(32, 32, 24, '#1b8a44')
        # 3 towering industrial battery monoliths
        for bx in (10, 25, 40):
            fg.rrect(bx, 18, 14, 34, '#4e6073', r=2)
            fg.rect(bx + 2, 20, 4, 30, '#8096ad')
            fg.rect(bx + 4, 14, 6, 4, '#d99a32')
            # Glowing green vertical charge strip
            fg.rect(bx + 5, 23, 4, 22, '#2fd657')
            fg.rect(bx + 6, 24, 2, 10, '#a8ffbc')
        # Overhead copper busbar linking all 3
        fg.rect(12, 13, 40, 3, '#e5ac24')

    elif lid == 'titanium_bridge':
        bg.grad_v(0, 0, 64, 44, ['#1a2c47', '#385c87'])
        bg.grad_v(0, 44, 64, 20, ['#1b4875', '#0e2845'])
        # Twin titanium suspension pylons
        for px in (15, 45):
            fg.rect(px, 14, 5, 38, '#a6bad0')
            fg.rect(px + 1, 14, 2, 38, '#e3effa')
            fg.rect(px - 1, 22, 7, 3, '#6d8299')
        # Sweeping parabolic suspension cable
        pts = []
        for x in range(4, 61, 2):
            if x <= 17:
                t = (17 - x) / 13.0
                y = 16 + t * t * 20
            elif x <= 47:
                t = (x - 32) / 15.0
                y = 33 - (1 - t * t) * 0 + (t * t) * 0
                y = 34 - (1 - t * t) * 18
                y = 16 + (1 - t * t) * 18
            else:
                t = (x - 47) / 13.0
                y = 16 + t * t * 20
            pts.append((x, int(y)))
        for i in range(len(pts) - 1):
            fg.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], '#d5e6f7', 2)
        # Deck roadway + golden bridge lamps
        fg.rect(2, 37, 60, 5, '#4c5e73')
        fg.rect(2, 37, 60, 2, '#9eb5cc')
        for lx in range(8, 58, 8):
            fg.rect(lx, 35, 2, 2, '#ffe066')

    elif lid == 'cryo_observatory':
        bg.grad_v(0, 0, 64, 48, ['#0d1529', '#1e2f54'])
        bg.rect(0, 48, 64, 16, '#2a423d')
        # Stars
        for sx, sy in [(10, 12), (22, 8), (50, 14), (56, 26)]:
            fg.px(sx, sy, '#fff8c4')
        # Telescope light beam upward-right
        bg.poly([(36, 24), (58, 4), (64, 12), (40, 28)], '#3c85c7')
        # Dome base cylinder
        fg.rrect(14, 34, 36, 18, '#697e96', r=2)
        fg.rect(16, 36, 12, 14, '#a2b7cf')
        # Silver hemispherical dome
        fg.circle(32, 34, 18, '#c5d7eb')
        fg.rect(12, 34, 40, 22, (0, 0, 0, 0))  # clean cut under dome? Wait: draw dome first!
        # Let's redraw cleanly: dome then base on top
        fg = PixelCanvas(64, 64)
        for sx, sy in [(10, 12), (22, 8), (52, 14), (14, 24)]:
            bg.px(sx, sy, '#fff8c4')
        fg.circle(32, 34, 17, '#b8cce0')
        fg.circle(29, 30, 11, '#e8f3fc')
        # Dark telescope slit + blue cryo barrel peeking out
        fg.line(32, 18, 42, 29, '#182028', 4)
        fg.line(35, 25, 48, 13, '#5ce6ff', 3)
        fg.rrect(13, 34, 38, 18, '#586d85', r=2)
        fg.rect(15, 36, 12, 14, '#8ea5bf')
        # Glowing cyan cryo window band
        fg.rect(19, 41, 26, 4, '#5ce6ff')

    elif lid == 'assay_mint':
        bg.grad_v(0, 0, 64, 48, ['#241e2e', '#453857'])
        bg.rect(0, 48, 64, 16, '#4c4654')
        bg.radial_glow(32, 24, 24, '#b8851d')
        # Golden treasury dome
        fg.circle(32, 24, 13, '#e5ac24')
        fg.circle(29, 21, 8, '#ffe066')
        fg.rect(31, 7, 2, 5, '#fff5b8')
        # Classical marble facade + pediment
        fg.poly([(10, 28), (32, 18), (54, 28)], '#ede9d8')
        fg.rrect(11, 28, 42, 24, '#d9d4c0', r=1)
        # 4 classical columns + gold vault door
        for cx in (14, 22, 38, 46):
            fg.rect(cx, 30, 4, 20, '#faf7eb')
        fg.rrect(27, 34, 10, 18, '#b57b18', r=2)
        fg.circle(32, 43, 3, '#ffe066')
        # Steps
        fg.rect(8, 50, 48, 4, '#b8b29e')

    elif lid == 'tokamak_dome':
        bg.grad_v(0, 0, 64, 48, ['#14102b', '#2b1e54'])
        bg.rect(0, 48, 64, 16, '#2d3748')
        bg.radial_glow(32, 28, 28, '#9b42e8')
        # Transparent fusion dome shell
        fg.circle(32, 38, 21, '#4a6899')
        fg.circle(30, 34, 16, '#759cd4')
        # Glowing violet-cyan plasma ring centered inside dome (cx, cy, rx, ry)
        fg.ellipse(32, 32, 14, 6, '#e066ff')
        fg.ellipse(32, 32, 10, 4, '#7cf7ff')
        fg.ellipse(32, 32, 6, 2, WHITE)
        # Heavy gilded municipal base platform
        fg.rrect(8, 38, 48, 15, '#3b4a5e', r=3)
        fg.rect(8, 38, 48, 3, '#ffe066')
        for wx in range(14, 50, 8):
            fg.rect(wx, 44, 4, 5, '#7cf7ff')

    return compose_scene(bg, fg, OUTLINE_DARK, add_shadow=False).img


def draw_skyline_base() -> Image.Image:
    W, H = 320, 116
    c = PixelCanvas(W, H)

    # 1. Cozy twilight-to-indigo pixel sky
    c.grad_v(0, 0, W, 68, ['#0d182b', '#192d4a', '#2c496e'])

    # Soft horizon glow behind town
    c.radial_glow(150, 74, 95, '#3b4d6e')

    # Crisp stars & warm crescent moon (top-left)
    stars = [
        (14, 8), (42, 15), (68, 9), (95, 19), (124, 7), (156, 14),
        (188, 9), (218, 17), (246, 8), (274, 16), (302, 10),
        (33, 28), (82, 30), (140, 25), (205, 29), (262, 24), (294, 28),
    ]
    for idx, (sx, sy) in enumerate(stars):
        col = '#fff5b8' if idx % 3 == 0 else '#cfe3fa'
        c.px(sx, sy, col)
        if idx % 4 == 0:
            c.px(sx + 1, sy, '#8ba8cc')
            c.px(sx, sy + 1, '#8ba8cc')

    # Crescent moon at (38, 13)
    c.circle(38, 13, 6, '#ffe885')
    c.circle(41, 11, 5, '#13223b')

    # 2. Distant rolling mountain silhouettes
    far_hills = [
        (0, 66), (26, 48), (62, 58), (96, 44), (138, 56),
        (178, 46), (222, 56), (262, 40), (300, 52), (320, 48),
        (320, 84), (0, 84),
    ]
    c.poly(far_hills, '#1c2f47')

    # Mid pine hills
    mid_hills = [
        (0, 72), (38, 60), (88, 68), (136, 64), (190, 66),
        (246, 56), (288, 66), (320, 62), (320, 84), (0, 84),
    ]
    c.poly(mid_hills, '#243d45')

    # Subtle tree silhouettes on hills
    for tx in (6, 46, 94, 170, 234, 278, 312):
        ty = 66 if tx < 230 else 61
        c.poly([(tx - 4, ty + 14), (tx, ty + 2), (tx + 4, ty + 14)], '#1b3336')

    # 3. Cobblestone Main Embankment (y=80..91)
    c.rect(0, 80, W, 4, '#506275')
    c.rect(0, 80, W, 1, '#8da2b8')
    c.rect(0, 84, W, 8, '#364352')
    for bx in range(4, W, 10):
        c.rect(bx, 85, 6, 2, '#475769')
        c.rect(bx + 4, 88, 6, 2, '#2b3642')

    # 4. Shimmering Municipal Riverfront (y=92..116)
    c.grad_v(0, 92, W, 24, ['#13304f', '#0d223b', '#09182b'])
    # Subtle moon & water ripples
    for rx, ry, rw in [(16, 96, 12), (20, 101, 8), (138, 95, 22), (144, 100, 14), (210, 106, 16), (80, 108, 14)]:
        c.rect(rx, ry, rw, 1, '#2b5580')
    c.rect(18, 94, 10, 1, '#998b4d')

    # 5. Mendeleev's Original Municipal Works Hall (center: x=130..168, y=42..80)
    # Main brick & cream stonework body
    c.rect(131, 56, 36, 24, OUTLINE_DARK)
    c.rect(132, 57, 34, 23, '#9c4e41')
    c.rect(132, 57, 14, 23, '#b86253')
    # Pitched slate roof
    c.poly([(128, 57), (149, 44), (170, 57)], OUTLINE_DARK)
    c.poly([(130, 56), (149, 46), (168, 56)], '#3a4c61')
    c.poly([(132, 56), (149, 47), (149, 56)], '#506782')
    # Central Brass Cupola Clocktower
    c.rect(144, 34, 10, 15, OUTLINE_DARK)
    c.rect(145, 35, 8, 13, '#e7e2cc')
    c.poly([(143, 35), (149, 27), (155, 35)], '#b57b24')
    c.rect(148, 24, 2, 4, '#ffe066')
    # Glowing clock face
    c.circle(149, 40, 3, '#ffe885')
    c.px(149, 40, OUTLINE_DARK)
    # Warm glowing hall windows + arched entry door
    for wx in (135, 141, 154, 160):
        c.rect(wx, 61, 4, 5, '#ffe066')
        c.rect(wx, 61, 4, 2, '#fff8c4')
    c.rrect(146, 69, 6, 11, '#261a12', r=1)
    c.rect(147, 70, 4, 4, '#f2b830')
    # Warm reflections in the river below Hall
    for wy in (94, 98, 103):
        c.rect(136, wy, 24, 1, '#6e5e32')

    # 2 cozy base streetlamps flanking Hall
    for lx in (126, 171):
        c.rect(lx, 70, 2, 10, '#232e3b')
        c.rect(lx - 1, 68, 4, 3, '#ffe066')

    return c.img


def draw_skyline_landmark_layer(lid: str) -> Image.Image:
    W, H = 320, 116
    c = PixelCanvas(W, H)

    if lid == 'water_tower':
        # Slot: x=10..42, y=24..80 (Ironworks Water Tower)
        c.line(18, 52, 13, 80, '#2d3947', 2)
        c.line(34, 52, 39, 80, '#2d3947', 2)
        c.line(26, 52, 26, 80, '#445566', 2)
        c.line(16, 60, 36, 72, '#697e96', 1)
        c.line(36, 60, 16, 72, '#697e96', 1)
        c.rrect(14, 35, 24, 18, OUTLINE_DARK, r=2)
        c.rrect(15, 36, 22, 16, '#7a8ea3', r=2)
        c.rect(16, 37, 7, 14, '#b8cde0')
        c.rect(15, 42, 22, 1, '#3d4c5c')
        c.rect(15, 47, 22, 1, '#3d4c5c')
        c.poly([(13, 36), (26, 26), (39, 36)], OUTLINE_DARK)
        c.poly([(15, 35), (26, 28), (37, 35)], '#556a80')
        c.rect(25, 23, 2, 4, '#ff4d5a')
        c.px(25, 23, '#ffa6ad')

    elif lid == 'neon_district':
        # Slot: x=46..94, y=46..80 (Neon Streetlamp District + river glow!)
        c.rect(47, 56, 22, 24, OUTLINE_DARK)
        c.rect(48, 57, 20, 23, '#4f3547')
        c.rect(71, 52, 22, 28, OUTLINE_DARK)
        c.rect(72, 53, 20, 27, '#3c3152')
        # Neon marquee signs
        c.rect(49, 51, 18, 6, '#182028')
        c.rect(50, 52, 16, 4, '#ff59b4')
        c.rect(52, 53, 12, 2, '#fff0f8')
        c.rect(73, 47, 18, 6, '#182028')
        c.rect(74, 48, 16, 4, '#5ce6ff')
        c.rect(76, 49, 12, 2, WHITE)
        # Glowing colorful windows
        for wx, col in [(51, '#ffe066'), (58, '#62f598'), (75, '#ff7a85'), (83, '#ffe066')]:
            c.rect(wx, 62, 5, 6, col)
            c.rect(wx, 72, 5, 5, col)
        # Vintage streetlamps along promenade
        for lx in (45, 69, 94):
            c.rect(lx, 68, 2, 12, '#1c2633')
            c.rect(lx - 1, 66, 4, 3, '#ffea75')
        # Neon reflections in river
        c.rect(50, 94, 16, 2, '#8a2b60')
        c.rect(53, 99, 12, 1, '#5e2349')
        c.rect(74, 94, 16, 2, '#227494')
        c.rect(76, 99, 12, 1, '#1a5570')

    elif lid == 'assay_mint':
        # Slot: x=98..126, y=38..80 (Precious Mint & Assay Vault)
        c.circle(112, 50, 9, OUTLINE_DARK)
        c.circle(112, 50, 8, '#e5ac24')
        c.circle(110, 48, 4, '#ffe885')
        c.rect(111, 38, 2, 4, '#fff5b8')
        c.poly([(98, 56), (112, 48), (126, 56)], OUTLINE_DARK)
        c.poly([(100, 56), (112, 50), (124, 56)], '#ede9d8')
        c.rect(99, 56, 26, 24, OUTLINE_DARK)
        c.rect(100, 57, 24, 23, '#d9d4c0')
        for cx in (102, 107, 115, 120):
            c.rect(cx, 59, 3, 19, '#faf7eb')
        c.rect(110, 66, 4, 14, '#b57b18')
        c.rect(111, 68, 2, 3, '#ffe066')
        c.rect(103, 95, 18, 1, '#8c7227')

    elif lid == 'optic_spire':
        # Slot: x=174..196, y=10..80 (Optic Signal Spire)
        # Soft sky beacon glow
        c.poly([(183, 14), (177, 0), (193, 0), (187, 14)], (92, 230, 255, 70))
        c.poly([(176, 80), (181, 22), (189, 22), (194, 80)], OUTLINE_DARK)
        c.poly([(178, 80), (182, 23), (188, 23), (192, 80)], '#647b94')
        c.poly([(179, 80), (182, 23), (185, 23), (185, 80)], '#a8c2de')
        for ry, rw in [(34, 10), (46, 12), (58, 14), (70, 16)]:
            c.rect(185 - rw // 2, ry, rw, 3, '#5ce6ff')
            c.rect(185 - rw // 2 + 2, ry + 1, rw - 4, 1, WHITE)
        c.poly([(181, 22), (185, 11), (189, 22)], '#7cf7ff')
        c.rect(184, 14, 2, 4, WHITE)
        c.rect(181, 94, 8, 2, '#2d8ab8')
        c.rect(183, 100, 5, 1, '#1e6082')

    elif lid == 'battery_bank':
        # Slot: x=200..234, y=54..80 (Municipal Battery Bank)
        c.rect(202, 56, 30, 2, '#e5ac24')
        for bx in (201, 212, 223):
            c.rect(bx, 58, 10, 22, OUTLINE_DARK)
            c.rect(bx + 1, 59, 8, 21, '#4c5f73')
            c.rect(bx + 2, 60, 2, 19, '#7d93ab')
            c.rect(bx + 3, 55, 4, 3, '#d99a32')
            c.rect(bx + 4, 62, 3, 14, '#2fd657')
            c.rect(bx + 5, 63, 1, 6, '#b8ffc9')
        c.rect(204, 95, 24, 1, '#1e6e36')

    elif lid == 'cryo_observatory':
        # Slot: x=239..275, y=28..78 (Cryo Star Observatory perched on right hill)
        c.poly([(260, 42), (278, 10), (288, 16), (264, 46)], (100, 195, 255, 65))
        c.circle(257, 54, 13, OUTLINE_DARK)
        c.circle(257, 54, 12, '#b8cce0')
        c.circle(254, 51, 7, '#e8f3fc')
        c.line(257, 43, 265, 51, OUTLINE_DARK, 3)
        c.line(260, 48, 269, 39, '#5ce6ff', 2)
        c.rect(243, 54, 28, 24, OUTLINE_DARK)
        c.rect(244, 55, 26, 23, '#586d85')
        c.rect(245, 56, 8, 21, '#8ea5bf')
        c.rect(248, 61, 18, 3, '#5ce6ff')
        c.rect(248, 68, 18, 2, '#99ebff')

    elif lid == 'tokamak_dome':
        # Slot: x=278..318, y=38..80 (Tokamak Civic Dome on right peninsula)
        c.radial_glow(298, 56, 20, (170, 70, 255, 90))
        c.circle(298, 62, 16, OUTLINE_DARK)
        c.circle(298, 62, 15, '#476594')
        c.circle(296, 59, 11, '#7098cf')
        c.ellipse(298, 58, 11, 5, '#e066ff')
        c.ellipse(298, 58, 8, 3, '#7cf7ff')
        c.ellipse(298, 58, 4, 2, WHITE)
        c.rect(279, 64, 38, 16, OUTLINE_DARK)
        c.rect(280, 65, 36, 15, '#3b4a5e')
        c.rect(280, 65, 36, 2, '#ffe066')
        for wx in range(284, 312, 6):
            c.rect(wx, 70, 3, 5, '#7cf7ff')
        c.rect(284, 94, 28, 2, '#7d38b8')
        c.rect(288, 99, 20, 1, '#318ba8')

    elif lid == 'titanium_bridge':
        # Foreground riverfront suspension bridge spanning x=0..320, piers at x=62 and x=258
        # Keep towers sleek so they frame the skyline gracefully
        for px in (62, 258):
            c.rect(px - 2, 66, 6, 42, OUTLINE_DARK)
            c.rect(px - 1, 67, 4, 40, '#a6bad0')
            c.rect(px, 67, 1, 40, '#eef7ff')
            c.rect(px - 3, 75, 8, 2, '#5c7085')
            c.rect(px, 64, 2, 3, '#ff5964')

        # Main parabolic suspension cable across river
        pts = []
        for x in range(0, W, 3):
            if x <= 62:
                t = (62 - x) / 62.0
                y = 69 + t * t * 22
            elif x <= 258:
                t = (x - 160) / 98.0
                y = 89 - (1 - t * t) * 0
                y = 69 + (1 - t * t) * 20
            else:
                t = (x - 258) / 62.0
                y = 69 + t * t * 22
            pts.append((x, int(y)))
        for i in range(len(pts) - 1):
            c.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], '#d5e6f7', 1)
        # Vertical suspender cables down to bridge deck (y=91)
        for x, y in pts[::3]:
            if y < 91:
                c.line(x, y, x, 91, (180, 208, 232, 165), 1)
        # Bridge deck & warm deck lights
        c.rect(0, 91, W, 4, OUTLINE_DARK)
        c.rect(0, 92, W, 2, '#8fa6bf')
        for lx in range(10, W, 16):
            c.rect(lx, 90, 2, 2, '#ffe066')
            c.rect(lx, 98, 2, 1, '#6e6330')

    return c.img


def main():
    os.makedirs('public/sprites', exist_ok=True)

    # 1. Compounds sheet (4x2 = 256x128)
    comp_sheet = Image.new('RGBA', (256, 128), (0, 0, 0, 0))
    for idx, cid in enumerate(COMPOUND_IDS):
        img = draw_compound(cid)
        comp_sheet.paste(img, ((idx % 4) * 64, (idx // 4) * 64))
    comp_sheet.save('public/sprites/compounds-sheet.png', optimize=True)

    # 2. Landmarks icon sheet (4x2 = 256x128)
    lm_sheet = Image.new('RGBA', (256, 128), (0, 0, 0, 0))
    for idx, lid in enumerate(LANDMARK_IDS):
        img = draw_landmark_icon(lid)
        lm_sheet.paste(img, ((idx % 4) * 64, (idx // 4) * 64))
    lm_sheet.save('public/sprites/landmarks-sheet.png', optimize=True)

    # 3. Skyline base (320x116)
    base_sky = draw_skyline_base()
    base_sky.save('public/sprites/skyline-base.png', optimize=True)

    # 4. Skyline landmark layers strip (320 x 116*8 = 320x928)
    layers_strip = Image.new('RGBA', (320, 116 * len(LANDMARK_IDS)), (0, 0, 0, 0))
    full_composite = base_sky.copy()
    for idx, lid in enumerate(LANDMARK_IDS):
        layer = draw_skyline_landmark_layer(lid)
        layers_strip.paste(layer, (0, idx * 116))
        full_composite = Image.alpha_composite(full_composite, layer)
    layers_strip.save('public/sprites/skyline-layers.png', optimize=True)

    # Save visual QA preview to artifact scratch folder
    scratch_dir = '/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/7b15543c-6e47-4b34-94f2-f90f2b910e47/scratch'
    os.makedirs(scratch_dir, exist_ok=True)
    preview = Image.new('RGBA', (640, 620), (24, 35, 48, 255))
    preview.paste(comp_sheet.resize((320, 160), Image.NEAREST), (0, 0))
    preview.paste(lm_sheet.resize((320, 160), Image.NEAREST), (320, 0))
    preview.paste(base_sky.resize((640, 232), Image.NEAREST), (0, 168))
    preview.paste(full_composite.resize((640, 232), Image.NEAREST), (0, 404))
    preview.save(os.path.join(scratch_dir, 'foundry_landmarks_preview.png'))
    print('Generated sprites & QA preview successfully.')


if __name__ == '__main__':
    main()
