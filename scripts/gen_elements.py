"""Generate 118 crystal-clear 64x64 pixel-art sprites for every element on the Periodic Table."""
import math
import os
import re
from PIL import Image, ImageDraw
from px_lib import PixelCanvas, compose_scene, shade, OUTLINE_DARK, WHITE, CREAM

CATEGORY_PALETTES = {
    'alkali-metal':      ('#261519', '#992c3c', '#e06074', '#ffd4dc', '#ff7088'),
    'alkaline-earth':    ('#261c12', '#a85f1c', '#eb9c44', '#ffe4bd', '#ffba66'),
    'transition-metal':  ('#211e16', '#7d6836', '#c2aa6b', '#f7ecc4', '#ffe066'),
    'post-transition':   ('#152420', '#2b7a62', '#52bd9b', '#c7fae8', '#70ffd0'),
    'metalloid':         ('#13222b', '#227287', '#42bdd4', '#c7f5ff', '#70f2ff'),
    'reactive-nonmetal': ('#142419', '#2b8a42', '#5cd675', '#d4ffdc', '#82ff9e'),
    'halogen':           ('#141f33', '#2d5eb0', '#629eff', '#d9eaff', '#85b8ff'),
    'noble-gas':         ('#1d1530', '#633bb8', '#a67cff', '#ebdeff', '#c9a6ff'),
    'lanthanide':        ('#261529', '#94308a', '#de6ed0', '#ffd4f8', '#ff99f0'),
    'actinide':          ('#29131f', '#a62452', '#f2578c', '#ffd1e0', '#ff78a8'),
}

# Authentic per-element color overrides: (bg, dark, mid, hi, glow)
ELEMENT_PALETTES = {
    'H':  ('#111c33', '#1e5cb8', '#4cb4ff', '#d4f2ff', '#8ce0ff'),
    'He': ('#261626', '#bd382e', '#ff6e52', '#ffd9c2', '#ffe066'),
    'Li': ('#241621', '#8f3052', '#e05c88', '#ffd4e3', '#5ceeff'),
    'Be': ('#11261e', '#147a4c', '#38d688', '#c7ffe4', '#70ffb8'),
    'B':  ('#1d1c19', '#4a4339', '#7d7365', '#c7bba8', '#52eb6e'),
    'C':  ('#141924', '#265c91', '#5cc8ff', '#e8faff', '#a8f0ff'),
    'N':  ('#122233', '#2c6fb0', '#6ec0f5', '#e8f8ff', '#b8ebff'),
    'O':  ('#112438', '#1a6ec2', '#47b4ff', '#d9f4ff', '#99e0ff'),
    'F':  ('#232614', '#949422', '#e6e852', '#ffffbd', '#f5ff8a'),
    'Ne': ('#2b1114', '#b8221a', '#ff4c32', '#ffd4a6', '#ff6e42'),
    'Na': ('#292214', '#7a7d87', '#c4cdd9', '#ffffff', '#ffd43b'),
    'Mg': ('#19202b', '#6d7c8f', '#c7d5e6', '#ffffff', '#fffbe0'),
    'Al': ('#19222e', '#65788f', '#b4c7db', '#f2f8ff', '#d4ebff'),
    'Si': ('#141f2e', '#364d6b', '#6b8eb5', '#b8dcff', '#5ce8ff'),
    'P':  ('#2b1612', '#a82919', '#f05732', '#ffe099', '#ff9c42'),
    'S':  ('#262210', '#b59110', '#f2d424', '#fff8ad', '#ffe84d'),
    'Cl': ('#162919', '#429932', '#94e852', '#e6ffb8', '#bdff6b'),
    'Ar': ('#1a1533', '#5c42c9', '#997dff', '#ebdfff', '#bfa6ff'),
    'K':  ('#24182e', '#6e5c82', '#baa8cc', '#f5ebff', '#d682ff'),
    'Ca': ('#24221d', '#8c887a', '#d4cfc0', '#ffffff', '#ff9c66'),
    'Sc': ('#18242e', '#57738c', '#9ebad4', '#e8f5ff', '#8ce0ff'),
    'Ti': ('#18202c', '#50647a', '#99b0c9', '#e8f3ff', '#78d6ff'),
    'V':  ('#16242b', '#386e82', '#6eb8cc', '#d4f5ff', '#5ce8d4'),
    'Cr': ('#1b212b', '#64758a', '#c2d2e3', '#ffffff', '#a6e0ff'),
    'Mn': ('#261924', '#7a456b', '#c282b0', '#f7dcf0', '#eb78cc'),
    'Fe': ('#241916', '#574a46', '#8f8480', '#dce3eb', '#ff8c38'),
    'Co': ('#111c36', '#1a47a8', '#3d82f5', '#c2deff', '#66adff'),
    'Ni': ('#1a241f', '#607a68', '#a6bfa9', '#ebfae8', '#7ce899'),
    'Cu': ('#291712', '#9c431f', '#e0763d', '#ffd4a6', '#47c999'),
    'Zn': ('#1a212b', '#5d7287', '#9bb2c9', '#e3f0fc', '#70d4ff'),
    'Ga': ('#18242e', '#577894', '#9ec4e0', '#f0faff', '#7ce8ff'),
    'Ge': ('#181e29', '#48576b', '#8296ad', '#d9e6f5', '#4ce0d4'),
    'As': ('#1e2022', '#4f555c', '#8a929c', '#d4dce6', '#a8ff66'),
    'Se': ('#291419', '#8a2434', '#cc4757', '#ffb5c0', '#ff6278'),
    'Br': ('#291210', '#7a1c12', '#c73a22', '#ff946b', '#ff6642'),
    'Kr': ('#13222e', '#3d8cb8', '#8cd9ff', '#ffffff', '#bdf0ff'),
    'Rb': ('#29131c', '#9c2444', '#e05a7c', '#ffd1de', '#ff4275'),
    'Sr': ('#2c1416', '#b52432', '#f25c66', '#ffd1d6', '#ff3344'),
    'Zr': ('#242019', '#8f754a', '#d9bd8c', '#fff7e0', '#ffe699'),
    'Ag': ('#1a1f29', '#758599', '#cbd8e8', '#ffffff', '#e6f4ff'),
    'Cd': ('#262112', '#b88c14', '#f2c72e', '#fff7ad', '#ffe052'),
    'Sn': ('#1e2126', '#68727d', '#aeb8c4', '#eef4fa', '#d1e4f5'),
    'I':  ('#1f122c', '#572091', '#9e57e8', '#ebd4ff', '#c785ff'),
    'Xe': ('#121933', '#264ec7', '#6999ff', '#e6f0ff', '#8ab5ff'),
    'Cs': ('#261f12', '#b0861f', '#f0cc5c', '#fff7c2', '#5ce0ff'),
    'Ba': ('#16261a', '#428c4f', '#85d691', '#d9ffe0', '#70ff88'),
    'W':  ('#221c16', '#4c5763', '#8a97a6', '#fff2ad', '#ffcb42'),
    'Os': ('#121c2c', '#325482', '#6998c9', '#d4ebff', '#8acfff'),
    'Ir': ('#1c202b', '#647591', '#b4c4e0', '#ffffff', '#a3d1ff'),
    'Pt': ('#1c2026', '#758191', '#c7d2e3', '#ffffff', '#ddf0ff'),
    'Au': ('#261c0e', '#b5780c', '#f2ba24', '#fff7ad', '#ffe24d'),
    'Hg': ('#191f29', '#647587', '#b4c4d9', '#ffffff', '#d1eeff'),
    'Pb': ('#171b21', '#3b434f', '#697485', '#aab8c7', '#879ab3'),
    'Bi': ('#191529', '#3ca6cc', '#e862c7', '#ffe05c', '#66f2ff'),
    'Rn': ('#291218', '#9c2034', '#e84757', '#ffd1a3', '#ff734d'),
    'Ra': ('#122618', '#249c46', '#57e87e', '#d9ffe3', '#6bff94'),
    'La': ('#211c30', '#6b4cb0', '#b08cf2', '#efe3ff', '#c9a6ff'),
    'Ce': ('#261e14', '#a87528', '#edb85c', '#fff2cc', '#ffd978'),
    'Pr': ('#14291b', '#269148', '#5ce082', '#d9ffe4', '#82ffaa'),
    'Nd': ('#24162e', '#7032a6', '#b573eb', '#efd9ff', '#d699ff'),
    'Pm': ('#132629', '#1e99a6', '#52e8f2', '#d9fdff', '#82fbff'),
    'Sm': ('#2b1b18', '#b55c38', '#f29c6b', '#ffe6d4', '#ffba8a'),
    'Eu': ('#2c121a', '#b5203f', '#ff5773', '#ffd1da', '#ff4266'),
    'Gd': ('#1e2130', '#63709c', '#a8b8eb', '#e8eeff', '#c4d4ff'),
    'Tb': ('#122919', '#209646', '#4ce078', '#d4ffdf', '#62ff91'),
    'Dy': ('#132233', '#2469bf', '#5cadff', '#d9eeff', '#73c4ff'),
    'Ho': ('#2b1e14', '#bd7824', '#f7b852', '#fff0c7', '#ffd670'),
    'Er': ('#2c1421', '#b53273', '#f275b5', '#ffd6eb', '#ff8fc9'),
    'Tm': ('#142429', '#2c8299', '#6ecce0', '#d9f8ff', '#99f0ff'),
    'Yb': ('#211f29', '#756e8c', '#bdb8d6', '#f2f0ff', '#d6d1ff'),
    'Lu': ('#1c162e', '#5736a8', '#9975eb', '#e6dbff', '#b899ff'),
    'Y':  ('#1a2229', '#5a738a', '#9eb8cf', '#e8f4ff', '#82d4ff'),
    'Nb': ('#18202c', '#4a6282', '#8aa6cc', '#dceaff', '#75c4ff'),
    'Mo': ('#1a1e26', '#525e70', '#94a3b8', '#e3ebf5', '#a8d4ff'),
    'Tc': ('#142426', '#26808a', '#5cc8d4', '#d4faff', '#75f2ff'),
    'Ru': ('#1b1f29', '#596378', '#9ea9bf', '#e8edf7', '#b8ccff'),
    'Rh': ('#1f2229', '#737d8f', '#c7d1e0', '#ffffff', '#e0ecff'),
    'Pd': ('#212226', '#7d808a', '#c9ccd4', '#ffffff', '#e8ebf2'),
    'Hf': ('#18212b', '#4d657d', '#8da8c4', '#dceeff', '#78ccff'),
    'Ta': ('#1b1d26', '#525770', '#8f96b5', '#dfe3f5', '#a8b5ff'),
    'Re': ('#1e2029', '#60667a', '#a6adc2', '#ebeffa', '#c4d1ff'),
    'Th': ('#1b2129', '#5a7082', '#99b5cc', '#e6f5ff', '#6be8b5'),
    'U':  ('#112416', '#198738', '#42e866', '#d4ffde', '#5cff7d'),
    'Np': ('#122429', '#1d8299', '#47d6eb', '#d4faff', '#70f2ff'),
    'Pu': ('#2c1212', '#a31e18', '#f25732', '#ffdda3', '#ff6b3d'),
    'Am': ('#261426', '#8f2978', '#e05cc2', '#ffd6f5', '#ffe066'),
    'Og': ('#140f29', '#7526bd', '#33e4ab', '#ffffff', '#ff578f'),
}


def load_elements_from_ts():
    with open('src/data/elements.ts', 'r', encoding='utf-8') as f:
        text = f.read()
    # Matches [1, 'H', 'Hydrogen', 'reactive-nonmetal', 1, 1, 2, 18, 'brine_pond'],
    pattern = re.compile(
        r"\[\s*(\d+)\s*,\s*'([^']+)'\s*,\s*'([^']+)'\s*,\s*'([^']+)'\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*'([^']+)'\s*\]"
    )
    elements = []
    for m in pattern.finditer(text):
        elements.append({
            'z': int(m.group(1)),
            'symbol': m.group(2),
            'name': m.group(3),
            'category': m.group(4),
            'tier': int(m.group(7)),
        })
    elements.sort(key=lambda e: e['z'])
    assert len(elements) == 118, f'Expected 118 elements, found {len(elements)}'
    return elements


def get_palette(el):
    if el['symbol'] in ELEMENT_PALETTES:
        return ELEMENT_PALETTES[el['symbol']]
    return CATEGORY_PALETTES[el['category']]


def draw_element(el) -> Image.Image:
    sym = el['symbol']
    z = el['z']
    cat = el['category']
    bg_col, dark, mid, hi, glow = get_palette(el)

    bg = PixelCanvas(64, 64)
    bg.grad_v(0, 0, 64, 64, [shade(bg_col, 0.8), bg_col, shade(bg_col, 1.25)])
    # Subtle radial aura behind specimen so it pops cleanly
    bg.radial_glow(32, 32, 24, shade(dark, 0.85))
    fg = PixelCanvas(64, 64)

    # =========================================================================
    # BESPOKE HIGH-CLARITY ICONIC ELEMENT SPRITES (50+ real-world objects!)
    # =========================================================================
    if sym == 'H':
        # Classic Bohr Hydrogen Atom: Tilted orbit ring + glowing blue proton + bright yellow electron
        bg.radial_glow(32, 32, 22, '#1d4c8f')
        fg.ring(32, 32, 23, 12, 20, 9.5, '#52a8e8')
        fg.circle(32, 32, 10, '#1e5cb8')
        fg.circle(31, 31, 7.5, '#4cb4ff')
        fg.circle(29, 29, 4, '#d4f2ff')
        fg.circle(28, 28, 2, WHITE)
        # Orbiting electron on upper-right orbit
        fg.circle(49, 23, 4.5, '#f2b824')
        fg.circle(48, 22, 2.5, '#fff5a6')
        fg.px(48, 21, WHITE)

    elif sym == 'He':
        # Classic Floating Glossy Helium Balloon with string!
        fg.line(32, 43, 30, 50, '#d4dde8', 1)
        fg.line(30, 50, 34, 57, '#d4dde8', 1)
        fg.poly([(30, 41), (34, 41), (36, 44), (28, 44)], '#cc382b')
        fg.ellipse(32, 24, 15, 18, '#b82c22')
        fg.ellipse(31, 23, 13, 16, '#f25742')
        fg.ellipse(26, 17, 6, 8, '#ff9e85')
        fg.ellipse(24, 15, 2.5, 4, WHITE)
        fg.sparkle(50, 12, 3, '#ffe066')

    elif sym == 'Li':
        # Unmistakable Cylindrical Lithium-Ion Battery Cell with '+' nub & cyan lightning bolt!
        fg.rrect(26, 7, 12, 5, '#cfdbe8', r=2)
        fg.rect(28, 8, 4, 3, WHITE)
        fg.draw_bevel_cylinder(18, 12, 28, 43, '#6e223d', '#c7426e', '#ff82ab', '#ffd4e3')
        fg.rect(18, 12, 28, 5, '#cfdbe8')
        fg.rect(18, 50, 28, 5, '#8fa3b8')
        # Crisp '+' sign near top + bright cyan lightning bolt center!
        fg.rect(31, 19, 2, 6, WHITE)
        fg.rect(29, 21, 6, 2, WHITE)
        fg.poly([(34, 27), (25, 38), (31, 38), (29, 47), (39, 35), (33, 35)], '#ffe047')
        fg.poly([(33, 29), (27, 37), (32, 37), (30, 44), (37, 36), (32, 36)], WHITE)

    elif sym == 'Be':
        # Faceted Hexagonal Emerald Beryl Gemstone!
        fg.poly([(32, 8), (47, 18), (47, 46), (32, 56), (17, 46), (17, 18)], '#147a4c')
        fg.poly([(32, 13), (42, 20), (42, 44), (32, 51), (22, 44), (22, 20)], '#38d688')
        fg.poly([(32, 8), (17, 18), (22, 20), (32, 13)], '#99ffd1')
        fg.poly([(17, 18), (22, 20), (22, 44), (17, 46)], '#5ce8a6')
        fg.poly([(32, 13), (42, 20), (32, 25), (22, 20)], '#c7ffe4')
        fg.line(23, 21, 23, 42, WHITE, 1)
        fg.sparkle(15, 13, 3, WHITE)
        fg.sparkle(49, 47, 2, '#99ffd1')

    elif sym == 'C':
        # Sparkling Classic Faceted Diamond resting on Dark Graphite Pedestal!
        fg.draw_iso_ingot(32, 51, 38, 10, '#1e2430', '#384254', '#5c6b82', '#94a6bf')
        # Classic Brilliant-Cut Diamond Silhouette
        fg.poly([(20, 14), (44, 14), (53, 25), (32, 47), (11, 25)], '#2c7ec2')
        # Crown (top trapezoid)
        fg.poly([(20, 14), (44, 14), (53, 25), (11, 25)], '#70d6ff')
        fg.poly([(23, 15), (41, 15), (45, 24), (19, 24)], '#c7f4ff')
        fg.poly([(26, 15), (38, 15), (35, 22), (24, 22)], WHITE)
        # Pavilion facet cuts
        fg.poly([(11, 25), (24, 25), (32, 47)], '#47a8eb')
        fg.poly([(24, 25), (40, 25), (32, 47)], '#99e6ff')
        fg.poly([(40, 25), (53, 25), (32, 47)], '#1f5e94')
        fg.line(12, 25, 52, 25, '#e8fbff', 1)
        fg.sparkle(13, 13, 3, WHITE)
        fg.sparkle(51, 17, 2, '#c7f4ff')

    elif sym == 'N':
        # Frosted Stainless Liquid Nitrogen Dewar Flask billowing Cryo-Fog!
        bg.circle(24, 11, 7, '#cceeff')
        bg.circle(36, 9, 8, WHITE)
        bg.circle(44, 13, 5, '#b8e6ff')
        # Dewar handles
        fg.arc(17, 34, 6, 7, 90, 270, 2, '#8fa3b8', steps=16)
        fg.arc(47, 34, 6, 7, -90, 90, 2, '#8fa3b8', steps=16)
        # Neck & Rounded Insulated Dewar Body
        fg.draw_bevel_cylinder(27, 15, 10, 10, '#61768f', '#a6bad1', '#e8f5ff', WHITE)
        fg.circle(32, 30, 15, '#3b73a8')
        fg.rrect(17, 28, 30, 27, '#3b73a8', r=4)
        fg.rect(20, 26, 9, 28, '#7cc4f5')
        fg.rect(22, 27, 3, 26, '#e8f7ff')
        # Frost Band + Snowflake glint
        fg.rect(17, 37, 30, 6, '#e8f7ff')
        fg.rect(17, 39, 30, 2, '#5cc2ff')
        fg.sparkle(32, 40, 2, WHITE)

    elif sym == 'O':
        # Pressurized Blue Oxygen Cylinder Tank + Brass Valve + Rising Pale-Blue O2 Bubbles!
        fg.rect(23, 11, 8, 4, '#d99e26')
        fg.rect(26, 8, 2, 4, '#ffe066')
        fg.rect(22, 7, 10, 2, '#f2be29')
        fg.circle(27, 20, 10, '#1a68b8')
        fg.draw_bevel_cylinder(17, 20, 20, 35, '#134d8c', '#2688e0', '#6ec6ff', '#d9f4ff')
        fg.rect(17, 28, 20, 7, '#e8f7ff')
        fg.rect(19, 30, 16, 3, '#2688e0')
        # Rising crisp Oxygen Bubbles on right
        for bx, by, br in ((48, 17, 6), (45, 31, 4.5), (51, 42, 3.5)):
            fg.circle(bx, by, br, '#47b4ff')
            fg.circle(bx - 1, by - 1, br * 0.6, '#b8ebff')
            fg.px(bx - int(br * 0.4), by - int(br * 0.4), WHITE)

    elif sym == 'F':
        # Sealed Glass Ampoule of Glowing Pale-Yellow Fluorine Gas
        fg.draw_flask(32, 32, '#94941e', '#e8e84c', '#ffffbd', vapor_color='#e8e852', fill_ratio=0.35, cork=None)
        # Tapered flame-sealed glass tip
        fg.poly([(29, 15), (35, 15), (32, 7)], '#d8eef8')
        fg.sparkle(48, 16, 3, '#ffffbd')

    elif sym == 'Ne':
        # Unmistakable Glowing Red-Orange Curved Neon Tube Sign on Brass Mounts!
        bg.radial_glow(32, 32, 26, '#8f1914')
        fg.rrect(7, 22, 7, 20, '#b88318', r=2)
        fg.rrect(50, 22, 7, 20, '#b88318', r=2)
        fg.rect(9, 24, 2, 16, '#ffe066')
        fg.rect(52, 24, 2, 16, '#ffe066')
        # Curved glowing neon zigzag / S-tube!
        fg.line(14, 32, 22, 32, '#ff3d24', 7)
        fg.line(22, 32, 28, 19, '#ff3d24', 7)
        fg.line(28, 19, 36, 45, '#ff3d24', 7)
        fg.line(36, 45, 42, 32, '#ff3d24', 7)
        fg.line(42, 32, 50, 32, '#ff3d24', 7)
        # Bright hot orange-white plasma core inside tube
        for pts in (((14, 32), (22, 32)), ((22, 32), (28, 19)), ((28, 19), (36, 45)), ((36, 45), (42, 32)), ((42, 32), (50, 32))):
            fg.line(pts[0][0], pts[0][1], pts[1][0], pts[1][1], '#ffb870', 3)
            fg.line(pts[0][0], pts[0][1], pts[1][0], pts[1][1], WHITE, 1)

    elif sym == 'Na':
        # Glass Lab Jar of Amber Mineral Oil with Shiny Cut Sodium Cubes + Golden Sparks!
        fg.rrect(21, 8, 22, 7, '#a86b2c', r=2)
        fg.rect(23, 9, 10, 3, '#d9984a')
        fg.rrect(14, 15, 36, 41, '#9ec4d9', r=5)
        fg.rrect(16, 17, 32, 37, '#223040', r=4)
        # Amber mineral oil
        fg.rrect(16, 25, 32, 29, '#8a6820', r=3)
        fg.rect(16, 25, 32, 3, '#ffe078')
        # Cut bright silvery Sodium metal cube submerged in oil
        fg.draw_iso_ingot(32, 41, 20, 12, '#69788a', '#b8c8db', '#f2f8ff', WHITE)
        fg.line(19, 20, 19, 49, WHITE, 2)
        fg.sparkle(38, 29, 2, '#ffe047')

    elif sym == 'Mg':
        # Burning Magnesium Ribbon erupting in a Dazzling White Star-Flare!
        bg.radial_glow(32, 24, 24, '#6e6a4a')
        # Coiled silver metallic magnesium ribbon at bottom
        fg.arc(30, 44, 14, 8, 0, 360, 4, '#8fa3b8', steps=36)
        fg.arc(30, 43, 14, 8, 170, 350, 2, '#e8f4ff', steps=20)
        fg.line(34, 37, 32, 24, '#cfdbe8', 3)
        # Blinding white-yellow magnesium flare star!
        fg.circle(32, 23, 11, '#fff299')
        fg.sparkle(32, 23, 15, WHITE)
        for dx, dy in ((8, 8), (-8, 8), (8, -8), (-8, -8)):
            fg.line(32, 23, 32 + dx, 23 + dy, '#fff7bd', 2)
        fg.circle(32, 23, 6, WHITE)

    elif sym == 'Al':
        # Gleaming Brushed Aluminum Ingot + Sleek Lightweight Aero Wing Fin!
        fg.poly([(16, 42), (34, 10), (47, 10), (37, 42)], '#8ea3ba')
        fg.poly([(19, 41), (35, 12), (41, 12), (30, 41)], '#dceaff')
        fg.line(35, 12, 22, 39, WHITE, 1)
        fg.draw_iso_ingot(32, 46, 38, 12, '#5c7085', '#a6bad1', '#e8f4ff', WHITE)
        fg.sparkle(44, 13, 3, WHITE)

    elif sym == 'Si':
        # Unmistakable Classic Square Silicon CPU Microchip with Golden IC Pins!
        for p in (18, 25, 32, 39, 46):
            fg.rect(p - 1, 7, 3, 7, '#f2be29')   # top gold pins
            fg.rect(p - 1, 50, 3, 7, '#f2be29')  # bottom gold pins
            fg.rect(7, p - 1, 7, 3, '#f2be29')   # left gold pins
            fg.rect(50, p - 1, 7, 3, '#f2be29')  # right gold pins
        # Dark slate ceramic chip package
        fg.rrect(14, 14, 36, 36, '#263345', r=3)
        fg.rect(16, 16, 32, 32, '#3a4d66')
        # Gleaming iridescent blue-cyan silicon die in center
        fg.rrect(22, 22, 20, 20, '#1c6b9c', r=2)
        fg.rect(24, 24, 16, 16, '#4ec4ff')
        fg.poly([(24, 24), (36, 24), (24, 36)], '#c7f4ff')
        fg.rect(28, 28, 8, 8, '#143859')
        fg.rect(30, 30, 4, 4, '#ffe066')
        # Pin-1 gold orientation dot
        fg.circle(19, 19, 1.8, '#ffe066')

    elif sym == 'Ge':
        # Classic 3-Leg Metal-Can Germanium Point-Contact Transistor!
        for lx in (22, 32, 42):
            fg.rect(lx - 1, 36, 3, 20, '#d99e26')
            fg.rect(lx - 1, 36, 1, 20, '#fff299')
        # Flanged cylindrical metallic TO-5 transistor dome
        fg.ellipse(32, 36, 16, 5, '#52657a')
        fg.ellipse(32, 35, 15, 4, '#9eb4cc')
        fg.circle(32, 21, 13, '#697e96')
        fg.draw_bevel_cylinder(19, 20, 26, 16, '#52657a', '#8ea6bf', '#dceaff', WHITE)
        fg.ellipse(32, 20, 13, 5, '#b8d0e8')
        fg.ellipse(29, 19, 6, 2, WHITE)
        fg.sparkle(44, 14, 3, '#52e0d4')

    elif sym == 'Nd':
        # Iconic Neodymium Super-Magnet (Metallic Bar + Purple-Cyan Magnetic Field Arcs!)
        bg.radial_glow(32, 32, 24, '#5c2694')
        # Curved magnetic field flux loops above & below bar magnet
        fg.arc(32, 26, 20, 13, 195, 345, 2, '#62e8ff', steps=28)
        fg.arc(32, 38, 20, 13, 15, 165, 2, '#d699ff', steps=28)
        # Gleaming Metallic Neodymium Bar Magnet (Red N-pole left, Blue S-pole right, bright silver center)
        fg.rrect(10, 24, 44, 16, '#cfdbe8', r=3)
        fg.rrect(10, 24, 16, 16, '#cc2944', r=3)
        fg.rect(12, 25, 12, 4, '#ff8599')
        fg.rrect(38, 24, 16, 16, '#2668cc', r=3)
        fg.rect(40, 25, 12, 4, '#85bdff')
        fg.rect(26, 25, 12, 4, WHITE)
        fg.sparkle(32, 32, 3, WHITE)

    elif sym == 'Th':
        # Vintage Glowing White-Mint Thorium Gas-Mantle Camping Lantern!
        bg.radial_glow(32, 30, 25, '#2b6e57')
        # Top carry bail & green enamelled hood
        fg.arc(32, 16, 11, 9, 180, 360, 2, '#cfdbe8', steps=20)
        fg.poly([(16, 19), (24, 13), (40, 13), (48, 19)], '#267a5c')
        fg.rect(22, 14, 12, 3, '#62d6ab')
        # Glass lantern globe & blazing white-mint Thorium mantle!
        fg.rrect(20, 19, 24, 24, '#8fb8cc', r=3)
        fg.rect(22, 20, 20, 22, '#223836')
        fg.ellipse(32, 31, 7, 9, '#6be8b5')
        fg.ellipse(32, 31, 4.5, 6.5, '#d9fff0')
        fg.ellipse(32, 30, 2.5, 4, WHITE)
        # Fuel base tank
        fg.rrect(16, 43, 32, 12, '#3b5266', r=4)
        fg.rect(18, 44, 12, 4, '#8fa8bf')

    elif sym == 'Am':
        # Round Smoke-Detector Ionization Chamber with Glowing Violet-Gold Americium Disc!
        bg.radial_glow(32, 32, 24, '#702060')
        fg.circle(32, 32, 22, '#b8c4d1')
        fg.circle(32, 32, 19, '#e8eef5')
        fg.ring(32, 32, 16, 16, 13, 13, '#465466')
        fg.circle(32, 32, 10, '#2c3545')
        # Central glowing Americium-241 foil disc!
        fg.circle(32, 32, 6, '#c742a8')
        fg.circle(31, 31, 3.8, '#ffe066')
        fg.px(30, 30, WHITE)
        fg.circle(44, 20, 2.2, '#ff3847')  # red LED indicator!

    elif sym == 'P':
        # Classic Wooden Matchstick with Red Phosphorus Tip Flaring into Bright Flame!
        # Angled wooden stick
        fg.poly([(13, 52), (33, 32), (38, 37), (18, 57)], '#c99352')
        fg.line(14, 52, 33, 33, '#f2cc8f', 2)
        # Red phosphorus match head
        fg.ellipse(37, 32, 6, 5, '#b82419')
        fg.ellipse(36, 31, 4, 3, '#ff5738')
        # Teardrop multi-layered orange/yellow/white flame!
        fg.poly([(37, 29), (28, 22), (34, 12), (41, 7), (47, 17), (45, 28)], '#ff621f')
        fg.poly([(37, 28), (32, 22), (37, 14), (42, 18), (42, 27)], '#ffd93d')
        fg.poly([(37, 27), (35, 22), (38, 18), (40, 23)], WHITE)

    elif sym == 'S':
        # Sharp Pointed Canary-Yellow Volcanic Sulfur Crystal Cluster!
        fg.poly([(10, 52), (16, 44), (48, 44), (54, 52), (46, 56), (18, 56)], '#4a4337')
        fg.draw_crystal_spire(19, 49, 13, 24, '#997a0c', '#d9b516', '#fff066', WHITE, lean=-4)
        fg.draw_crystal_spire(45, 49, 13, 26, '#997a0c', '#d9b516', '#fff066', WHITE, lean=4)
        fg.draw_crystal_spire(32, 50, 16, 38, '#b58f0e', '#f2d424', '#fff8ad', WHITE, lean=0)
        fg.sparkle(32, 11, 3, WHITE)

    elif sym == 'Cl':
        # Corked Round Glass Flask Swirling with Vivid Yellow-Green Chlorine Gas!
        fg.draw_flask(32, 33, '#2d7522', '#6ed63d', '#d9ff8c', vapor_color='#94e852', fill_ratio=0.58)
        fg.circle(27, 42, 2, '#e8ffb8')
        fg.circle(36, 38, 1.5, WHITE)

    elif sym == 'Ar':
        # Glowing Violet-Blue Argon Plasma Globe on Steel Base!
        bg.radial_glow(32, 28, 24, '#4c32a8')
        fg.poly([(20, 54), (24, 43), (40, 43), (44, 54)], '#4a5a6e')
        fg.rect(22, 48, 20, 3, '#8fa3b8')
        fg.circle(32, 28, 18, '#3c268c')
        fg.circle(32, 28, 16, '#6242d6')
        fg.circle(32, 28, 6, '#e0c7ff')
        fg.circle(32, 28, 3, WHITE)
        # Crackling violet plasma filaments to glass rim
        for deg in (20, 100, 165, 235, 310):
            ax = 32 + math.cos(math.radians(deg)) * 15
            ay = 28 + math.sin(math.radians(deg)) * 15
            mx = 32 + math.cos(math.radians(deg + 14)) * 8
            my = 28 + math.sin(math.radians(deg + 14)) * 8
            fg.line(32, 28, mx, my, '#d9b8ff', 1)
            fg.line(mx, my, ax, ay, '#a8e8ff', 1)
        fg.arc(32, 28, 14, 14, 200, 255, 2, WHITE, steps=16)

    elif sym == 'K':
        # Lab Jar of Silvery Potassium + Iconic Lilac-Purple Flame-Test Spark!
        fg.rrect(22, 16, 20, 6, '#a86b2c', r=2)
        fg.rrect(15, 22, 34, 34, '#9ec4d9', r=4)
        fg.rrect(17, 24, 30, 30, '#2c2238', r=3)
        fg.rrect(17, 32, 30, 22, '#7d6328', r=2)
        fg.draw_iso_ingot(32, 44, 18, 10, '#6e5c82', '#baa8cc', '#f5ebff', WHITE)
        # Lilac-purple flame-test flare above
        fg.poly([(32, 4), (38, 14), (32, 17), (26, 14)], '#c76bff')
        fg.poly([(32, 7), (35, 13), (32, 15), (29, 13)], '#f5d9ff')

    elif sym == 'Ca':
        # Crisp White Calcite Rhombohedron Crystal + Chalk Stick
        fg.poly([(22, 16), (48, 16), (42, 42), (16, 42)], '#b8b2a2')
        fg.poly([(22, 16), (48, 16), (45, 28), (19, 28)], '#f2eee4')
        fg.poly([(16, 42), (42, 42), (46, 50), (20, 50)], '#8c8678')
        fg.line(23, 17, 46, 17, WHITE, 2)
        fg.line(22, 17, 17, 41, WHITE, 1)
        fg.sparkle(46, 16, 3, WHITE)

    elif sym == 'Ti':
        # Sleek Machined Titanium Aerospace Jet Turbine Blade!
        fg.poly([(24, 54), (40, 54), (38, 46), (26, 46)], '#52657a')
        fg.poly([(26, 46), (20, 24), (26, 9), (42, 12), (37, 29), (38, 46)], '#7a94b0')
        fg.poly([(26, 46), (20, 24), (26, 9), (34, 11), (30, 29), (32, 46)], '#cfe3f7')
        fg.line(26, 11, 21, 24, WHITE, 2)
        fg.sparkle(42, 13, 3, '#8ce0ff')

    elif sym == 'V':
        # Rainbow Multi-Oxidation-State Vanadium Glass Test Tube (Yellow / Blue / Green / Violet bands!)
        fg.rect(24, 8, 16, 4, '#d8eef8')
        fg.rrect(25, 12, 14, 44, '#a6cee0', r=6)
        fg.rect(27, 16, 10, 9, '#f2d438')  # +5 Yellow
        fg.rect(27, 25, 10, 9, '#3899eb')  # +4 Blue
        fg.rect(27, 34, 10, 9, '#38c96c')  # +3 Green
        fg.rrect(27, 42, 10, 12, '#9e52eb', r=4)  # +2 Violet
        fg.line(29, 14, 29, 49, WHITE, 2)

    elif sym == 'Cr':
        # Mirror-Bright Chrome Toothed Precision Gear!
        for deg in range(0, 360, 45):
            a = math.radians(deg)
            tx, ty = 32 + math.cos(a) * 20, 32 + math.sin(a) * 20
            fg.circle(tx, ty, 4.5, '#8fa3b8')
            fg.circle(tx - 1, ty - 1, 2.5, '#e8f4ff')
        fg.ring(32, 32, 19, 19, 8, 8, '#7c90a6')
        fg.ring(32, 32, 17, 17, 9, 9, '#cfdbe8')
        fg.arc(32, 32, 14, 14, 185, 295, 3, WHITE, steps=24)
        fg.sparkle(20, 18, 3, WHITE)

    elif sym == 'Fe':
        # Classic Blacksmith Iron Anvil (True curved pointed horn, flat face, waist, flared base) + Forge Sparks!
        bg.radial_glow(32, 48, 22, '#6e2c14')
        # Anvil body (true unmistakable blacksmith anvil silhouette!)
        fg.poly([
            (7, 26), (22, 23), (54, 23), (54, 30), (46, 34),
            (41, 37), (41, 45), (50, 50), (50, 54), (16, 54),
            (16, 50), (25, 45), (25, 37), (19, 32), (7, 28)
        ], '#546373')
        # Bright polished top steel face & curved horn highlight
        fg.poly([(9, 26), (22, 23), (54, 23), (53, 27), (22, 27)], '#b8c8db')
        fg.line(12, 25, 52, 24, WHITE, 1)
        fg.rect(46, 24, 4, 2, '#182028')  # hardy hole!
        # Forge embers & bright sparks flying off the anvil!
        fg.sparkle(26, 14, 3, '#ffe066')
        fg.sparkle(40, 11, 2, '#ff8c38')
        fg.px(19, 17, '#ff6224')
        fg.px(46, 17, '#ffe066')

    elif sym == 'Co':
        # Rich Royal Cobalt-Blue Cut Crystal Faceted Prism
        fg.poly([(32, 8), (48, 20), (44, 52), (20, 52), (16, 20)], '#143c91')
        fg.poly([(32, 8), (42, 22), (38, 50), (22, 50), (18, 22)], '#2e75f2')
        fg.poly([(32, 8), (18, 22), (28, 26), (32, 8)], '#8cc2ff')
        fg.line(23, 24, 25, 48, '#b8e0ff', 2)
        fg.sparkle(24, 15, 3, WHITE)

    elif sym == 'Ni':
        # Gleaming Stamped Metallic Nickel Coin with Raised Rim & Star Emblem!
        fg.circle(32, 32, 22, '#5c7062')
        fg.circle(32, 32, 20, '#a6bfa9')
        fg.ring(32, 32, 18, 18, 16, 16, '#75917a')
        fg.arc(32, 32, 16, 16, 190, 290, 3, '#eefae8', steps=24)
        # Star stamped in center of coin
        fg.poly([(32, 20), (35, 28), (43, 28), (37, 33), (39, 41), (32, 36), (25, 41), (27, 33), (21, 28), (29, 28)], '#e8f7e6')
        fg.sparkle(18, 16, 3, WHITE)

    elif sym == 'Cu':
        # Classic Wooden Spool Wound with Gleaming Orange Copper Wire + Trailing Wire!
        # Trailing copper wire tail on bottom-right
        fg.line(44, 42, 54, 46, '#e0763d', 3)
        fg.line(54, 46, 56, 52, '#ffb882', 2)
        # Top & Bottom Wooden Spool Flanges
        fg.ellipse(32, 14, 20, 6, '#7a4b1e')
        fg.ellipse(32, 13, 19, 5, '#b87634')
        fg.ellipse(32, 13, 7, 2.5, '#3b2410')
        fg.ellipse(32, 50, 20, 6, '#7a4b1e')
        fg.ellipse(32, 49, 19, 5, '#a36529')
        # Tightly Wound Bright Copper Wire Coils
        for cy in (19, 24, 29, 34, 39, 44):
            fg.rrect(16, cy, 32, 5, '#b54d1e', r=2)
            fg.rect(17, cy, 30, 3, '#e87d3e')
            fg.rect(20, cy, 12, 2, '#ffc799')
            fg.rect(22, cy, 4, 1, WHITE)

    elif sym == 'Zn':
        # Galvanized Blue-Silver Hex Bolt & Threaded Shaft!
        fg.poly([(20, 12), (44, 12), (50, 21), (44, 30), (20, 30), (14, 21)], '#6e849c')
        fg.poly([(22, 14), (42, 14), (46, 20), (42, 25), (22, 25), (18, 20)], '#c7dcf0')
        fg.line(22, 15, 41, 15, WHITE, 1)
        fg.draw_bevel_cylinder(24, 30, 16, 24, '#506478', '#9eb6cc', '#e3f0fc', WHITE)
        for ty in (34, 39, 44, 49):
            fg.line(24, ty, 39, ty + 2, '#3a4a5c', 2)

    elif sym == 'Ga':
        # Melting Gallium Metal Spoon & Liquid Silver Droplets!
        # Curved lab spoon handle
        fg.line(12, 16, 30, 32, '#8fa3b8', 4)
        fg.line(13, 15, 29, 30, '#e8f4ff', 1)
        # Melting silvery gallium bowl dripping downwards
        fg.ellipse(34, 35, 11, 7, '#7ca3c2')
        fg.ellipse(32, 33, 8, 4, '#d9f2ff')
        fg.poly([(30, 38), (39, 38), (37, 48), (34, 52), (31, 47)], '#9ec4e0')
        fg.line(33, 39, 33, 48, WHITE, 1)
        # Puddle at bottom
        fg.ellipse(34, 54, 14, 4, '#8cb8d9')
        fg.ellipse(30, 53, 7, 2, '#e8f8ff')

    elif sym == 'Br':
        # Curved Glass Flask of Dark Red-Brown Liquid Bromine + Fuming Orange-Red Vapor!
        fg.draw_flask(32, 33, '#6e160e', '#bd321a', '#ff7c52', vapor_color='#d94a26', fill_ratio=0.52)

    elif sym == 'Kr':
        # Glowing Cyan-White Krypton Laser Discharge Tube!
        fg.rrect(8, 23, 8, 18, '#b88318', r=2)
        fg.rrect(48, 23, 8, 18, '#b88318', r=2)
        fg.rrect(16, 25, 32, 14, '#24668f', r=2)
        fg.rect(16, 27, 32, 10, '#5cc8ff')
        fg.rect(16, 30, 32, 4, '#d9f7ff')
        fg.line(4, 32, 60, 32, WHITE, 2)
        fg.sparkle(32, 32, 6, '#99e8ff')

    elif sym == 'Sr':
        # Bright Crimson-Red Strontium Firework Flare Crystal!
        fg.draw_crystal_spire(32, 52, 18, 30, '#8f1924', '#e03d4b', '#ff99a3', WHITE, lean=0)
        fg.circle(32, 18, 9, '#ff4757')
        fg.sparkle(32, 18, 12, '#ffb8c0')
        fg.circle(32, 18, 4, WHITE)

    elif sym == 'Ag':
        # Gleaming Pure Silver Ingot + Mirror Coin!
        fg.draw_iso_ingot(28, 44, 36, 14, '#5e6d80', '#b4c4d9', '#eef5fc', WHITE)
        fg.circle(44, 26, 12, '#69788c')
        fg.circle(44, 26, 10, '#cfdbe8')
        fg.arc(44, 26, 7.5, 7.5, 190, 290, 2, WHITE, steps=18)
        fg.sparkle(16, 36, 3, WHITE)
        fg.sparkle(49, 15, 3, WHITE)

    elif sym == 'I':
        # Round Glass Flask with Dark Iodine Crystals Sublimating into Vivid Purple Vapor!
        fg.draw_flask(32, 33, '#3b1463', '#7532bd', '#d49eff', vapor_color='#a652f2', fill_ratio=0.45)
        # Dark crystalline iodine chunks at bottom of flask
        fg.poly([(24, 50), (29, 43), (35, 45), (40, 50)], '#2a1242')
        fg.px(29, 45, '#e8c7ff')
        fg.px(35, 47, '#e8c7ff')

    elif sym == 'Xe':
        # Intense Electric-Blue Xenon Arc Lamp Headlight with Glowing Beam!
        bg.radial_glow(32, 32, 26, '#1f44b8')
        fg.circle(32, 32, 21, '#4a5a6e')
        fg.circle(32, 32, 18, '#1a3c9e')
        fg.circle(32, 32, 14, '#478eff')
        fg.circle(32, 32, 9, '#b8deff')
        fg.circle(32, 32, 5, WHITE)
        fg.sparkle(32, 32, 14, '#8cc2ff')

    elif sym == 'Cs':
        # Sealed Curved Glass Ampoule Filled with Liquid Golden Cesium!
        fg.draw_flask(32, 33, '#9c7214', '#e8be42', '#fff5ad', vapor_color=None, fill_ratio=0.58, cork=None)
        fg.poly([(29, 16), (35, 16), (32, 7)], '#d8eef8')
        fg.sparkle(46, 22, 3, '#fff7bd')

    elif sym == 'W':
        # Classic Pear-Shaped Edison Lightbulb with Zigzag Glowing White-Hot Tungsten Filament!
        bg.radial_glow(32, 24, 24, '#705014')
        # Threaded brass Edison screw base
        fg.rrect(24, 42, 16, 13, '#9c7019', r=2)
        fg.rect(26, 43, 5, 11, '#f0c44d')
        for sy in (45, 49, 53):
            fg.line(24, sy, 39, sy, '#5c3f0a', 1)
        fg.poly([(27, 55), (37, 55), (34, 58), (30, 58)], '#4a5a6e')
        # Pear-shaped glass bulb envelope
        fg.circle(32, 23, 16, '#8c7a52')
        fg.poly([(20, 31), (44, 31), (39, 43), (25, 43)], '#8c7a52')
        fg.circle(32, 23, 14, '#4a3a1e')
        fg.poly([(22, 31), (42, 31), (38, 42), (26, 42)], '#4a3a1e')
        # Lead wires + blazing zigzag tungsten filament!
        fg.line(28, 41, 26, 26, '#cfdbe8', 1)
        fg.line(36, 41, 38, 26, '#cfdbe8', 1)
        fg.line(26, 26, 29, 21, '#ffe047', 2)
        fg.line(29, 21, 32, 26, '#ffe047', 2)
        fg.line(32, 26, 35, 21, '#ffe047', 2)
        fg.line(35, 21, 38, 26, '#ffe047', 2)
        fg.circle(32, 23, 5, '#fff5a6')
        fg.circle(32, 23, 2.5, WHITE)
        fg.arc(32, 23, 11.5, 11.5, 195, 245, 2, WHITE, steps=16)

    elif sym == 'Os':
        # Ultra-Dense 3D Isometric Blue-Silver Osmium Cube!
        # Top face
        fg.poly([(32, 11), (52, 21), (32, 31), (12, 21)], '#99d4ff')
        # Left lit face
        fg.poly([(12, 21), (32, 31), (32, 53), (12, 43)], '#4a85c4')
        # Right deep face
        fg.poly([(32, 31), (52, 21), (52, 43), (32, 53)], '#254a78')
        # Crisp bright bevel edges
        fg.line(32, 11, 13, 21, WHITE, 1)
        fg.line(32, 31, 32, 52, '#8cc8ff', 1)
        fg.sparkle(32, 16, 3, WHITE)

    elif sym == 'Pt':
        # Gleaming Platinum Ring & Bullion Bar!
        fg.draw_iso_ingot(32, 48, 36, 11, '#5e6d80', '#b4c4d9', '#eef5fc', WHITE)
        fg.ring(32, 26, 13, 13, 8.5, 8.5, '#9eb2c9')
        fg.arc(32, 26, 11, 11, 180, 310, 2, WHITE, steps=22)
        fg.sparkle(22, 15, 3, WHITE)
        fg.sparkle(44, 20, 2, '#d4ebff')

    elif sym == 'Au':
        # Classic 3D Pyramid of Stacked 24K Gold Bullion Bars!
        fg.draw_iso_ingot(20, 44, 26, 13, '#9c6208', '#e5a417', '#ffe24d', WHITE)
        fg.draw_iso_ingot(44, 44, 26, 13, '#9c6208', '#e5a417', '#ffe24d', WHITE)
        fg.draw_iso_ingot(32, 29, 28, 14, '#a66b0a', '#f2b822', '#fff066', WHITE)
        fg.sparkle(15, 22, 3, WHITE)
        fg.sparkle(49, 20, 3, '#ffe452')

    elif sym == 'Hg':
        # Classic Glass Mercury Thermometer + Glossy Curved Quicksilver Droplets!
        # Angled glass thermometer
        fg.poly([(14, 44), (44, 14), (49, 19), (19, 49)], '#d8eef8')
        fg.line(18, 46, 42, 22, '#9eb2c9', 2)
        fg.circle(16, 47, 7, '#7c90a6')
        fg.circle(15, 46, 5, '#cfdbe8')
        fg.circle(14, 45, 2, WHITE)
        for tick in range(4):
            tx, ty = 26 + tick * 5, 34 - tick * 5
            fg.line(tx, ty, tx + 3, ty + 3, '#364557', 1)
        # Mirror-bright curved liquid mercury droplets below-right
        fg.ellipse(44, 48, 11, 7, '#6e8094')
        fg.ellipse(43, 47, 9, 5.5, '#c4d6e8')
        fg.ellipse(40, 45, 4.5, 2.5, WHITE)
        fg.circle(51, 36, 4, '#b8cae0')
        fg.px(50, 35, WHITE)

    elif sym == 'Pb':
        # Heavy Stamped Dark-Slate Lead Radiation Shield Brick (3D Isometric Brick)
        fg.poly([(14, 24), (38, 16), (52, 24), (28, 32)], '#8798ab')
        fg.poly([(14, 24), (28, 32), (28, 49), (14, 41)], '#4f5b6b')
        fg.poly([(28, 32), (52, 24), (52, 41), (28, 49)], '#323a47')
        fg.line(15, 24, 38, 17, '#cfdbe8', 1)
        fg.line(28, 32, 28, 48, '#7a8b9e', 1)

    elif sym == 'Bi':
        # Iconic 3D Rainbow Iridescent Stepped Bismuth Hopper Crystal!
        fg.poly([(32, 7), (56, 32), (32, 57), (8, 32)], '#2694b8')
        fg.poly([(32, 11), (52, 32), (32, 53), (12, 32)], '#42d6eb')
        fg.poly([(32, 16), (47, 32), (32, 48), (17, 32)], '#c736b5')
        fg.poly([(32, 20), (43, 32), (32, 44), (21, 32)], '#ff6ee0')
        fg.poly([(32, 24), (39, 32), (32, 40), (25, 32)], '#f2c724')
        fg.poly([(32, 27), (36, 32), (32, 37), (28, 32)], '#4ee89d')
        fg.line(32, 11, 13, 31, WHITE, 1)
        fg.line(32, 20, 22, 31, WHITE, 1)

    elif sym == 'Ra':
        # Vintage Brass Glow-in-the-Dark Radium Watch Dial!
        bg.radial_glow(32, 32, 24, '#1a7536')
        fg.rrect(28, 6, 8, 6, '#c78c1e', r=2)  # watch crown
        fg.circle(32, 34, 21, '#a87518')
        fg.circle(32, 34, 19, '#e8b842')
        fg.circle(32, 34, 16, '#14261c')
        # Luminous emerald-green watch markers & hands!
        for deg in range(0, 360, 30):
            hx = 32 + math.cos(math.radians(deg)) * 13
            hy = 34 + math.sin(math.radians(deg)) * 13
            fg.circle(hx, hy, 1.3, '#62ff8c')
        fg.line(32, 34, 32, 23, '#a8ffbe', 2)
        fg.line(32, 34, 41, 37, '#62ff8c', 2)
        fg.circle(32, 34, 2.2, WHITE)

    elif sym == 'U':
        # Iconic Glowing Emerald-Green Uranium Fuel Rod inside Glass Cylinder + Trefoil Warning!
        bg.radial_glow(32, 32, 26, '#17752e')
        fg.rrect(19, 8, 26, 7, '#5c6c80', r=2)
        fg.rrect(19, 49, 26, 7, '#5c6c80', r=2)
        fg.rect(21, 9, 8, 5, '#a6bad1')
        fg.rect(21, 50, 8, 5, '#a6bad1')
        # Transparent glass casing
        fg.rect(21, 15, 22, 34, '#1a3622')
        # Glowing emerald Uranium fuel pellet rod!
        fg.draw_bevel_cylinder(26, 17, 12, 30, '#148232', '#38e862', '#a8ffbe', WHITE)
        fg.line(23, 17, 23, 47, '#c7f2d4', 1)
        # Crisp trefoil warning badge overlapping lower-right!
        fg.trefoil(45, 45, 8, '#182028', '#ffe047')

    elif sym == 'Pu':
        # Iconic Glowing Red-Orange Plutonium Core Sphere radiating Heat Rings in Steel Cradle!
        bg.radial_glow(32, 32, 26, '#9c2214')
        # Steel containment ring & clamps
        fg.ring(32, 32, 23, 23, 19, 19, '#5c6c80')
        fg.arc(32, 32, 21, 21, 195, 295, 2, '#b8cce0', steps=22)
        # Blazing red-orange Plutonium Pit Sphere
        fg.circle(32, 32, 13, '#b82214')
        fg.circle(31, 31, 10, '#ff5c24')
        fg.circle(29, 29, 6.5, '#ffcb52')
        fg.circle(28, 28, 3.5, WHITE)
        fg.trefoil(48, 48, 7, '#182028', '#ffe047')

    elif sym == 'Og':
        # Oganesson Prismatic Relativistic Atom (Concentric Multi-Color Rings + Star Core)!
        bg.radial_glow(32, 32, 27, '#5c1f9c')
        fg.ring(32, 32, 24, 10, 21.5, 7.5, '#33e4ab')
        fg.ring(32, 32, 10, 24, 7.5, 21.5, '#ff578f')
        fg.ring(32, 32, 18, 18, 15.5, 15.5, '#ffe066')
        fg.circle(32, 32, 7.5, '#9947ff')
        fg.circle(32, 32, 4.5, WHITE)
        fg.sparkle(32, 32, 10, WHITE)

    # =========================================================================
    # CRISP, DISTINCT CATEGORY ARCHETYPES FOR ALL REMAINING ELEMENTS
    # =========================================================================
    elif cat == 'noble-gas':
        # Classic Glowing Glass Spectral Discharge Tube with Brass Electrodes!
        bg.radial_glow(32, 32, 24, dark)
        fg.rrect(6, 20, 9, 24, '#a87518', r=2)
        fg.rrect(49, 20, 9, 24, '#a87518', r=2)
        fg.rect(8, 22, 3, 20, '#ffe066')
        fg.rect(51, 22, 3, 20, '#ffe066')
        fg.rrect(15, 22, 34, 20, dark, r=3)
        fg.rect(15, 25, 34, 14, mid)
        fg.rect(16, 28, 32, 8, hi)
        fg.line(18, 32, 46, 32, WHITE, 2)
        fg.sparkle(22, 14, 2, glow)
        fg.sparkle(42, 49, 2, hi)

    elif cat == 'halogen':
        # Sealed Round Glass Ampoule with Fuming Colored Vapor & Liquid Meniscus
        fg.draw_flask(32, 33, dark, mid, hi, vapor_color=mid, fill_ratio=0.52, cork=None)
        fg.poly([(29, 16), (35, 16), (32, 7)], '#d8eef8')
        fg.sparkle(46, 18, 2, glow)

    elif cat == 'alkali-metal':
        # Corked Lab Jar with Amber Oil, Shiny Submerged Alkali Metal & Reactive Flame Spark
        fg.rrect(22, 14, 20, 6, '#a86b2c', r=2)
        fg.rrect(15, 20, 34, 36, '#9ec4d9', r=4)
        fg.rrect(17, 22, 30, 32, '#243040', r=3)
        fg.rrect(17, 30, 30, 24, '#8a6820', r=2)
        fg.rect(17, 30, 30, 2, '#ffe082')
        fg.draw_iso_ingot(32, 43, 18, 10, dark, mid, hi, WHITE)
        fg.line(19, 24, 19, 50, WHITE, 1)
        fg.sparkle(32, 8, 4, glow)

    elif cat == 'alkaline-earth':
        # Faceted Mineral Crystal Chunk with Characteristic Flame-Test Flare Above!
        fg.poly([(14, 52), (18, 28), (32, 22), (46, 28), (50, 52)], dark)
        fg.poly([(18, 50), (20, 30), (32, 24), (44, 30), (46, 50)], mid)
        fg.poly([(20, 30), (32, 24), (32, 40), (20, 42)], hi)
        fg.line(21, 30, 31, 25, WHITE, 2)
        # Bright Flame-Test Teardrop Flare
        fg.poly([(32, 6), (39, 16), (32, 22), (25, 16)], glow)
        fg.poly([(32, 10), (36, 16), (32, 19), (28, 16)], WHITE)

    elif z >= 104:
        # Superheavy Synthetics (104–117): Circular Bubble-Chamber Particle Detector with Unique Spiral Tracks!
        bg.radial_glow(32, 32, 26, '#36226e')
        fg.circle(32, 32, 24, '#36455c')
        fg.circle(32, 32, 21, '#14132b')
        # Crosshair reticle
        fg.line(12, 32, 52, 32, '#2d2b5c', 1)
        fg.line(32, 12, 32, 52, '#2d2b5c', 1)
        # Unique curved spiral decay tracks based on Z
        angle_off = (z - 104) * 28
        fg.arc(32, 32, 13, 13, angle_off, angle_off + 125, 2, mid, steps=22)
        fg.arc(32, 32, 17, 17, angle_off + 150, angle_off + 260, 2, '#5ceeff', steps=22)
        fg.line(32, 32, 32 + math.cos(math.radians(angle_off + 60)) * 18,
                32 + math.sin(math.radians(angle_off + 60)) * 18, '#ffe066', 1)
        fg.circle(32, 32, 6.5, dark)
        fg.circle(32, 32, 4.2, hi)
        fg.circle(32, 32, 2.2, WHITE)

    elif cat == 'actinide':
        # Actinides (89–103): Domed Glass Containment Vessel with Radiant Radioactive Core & Hazard Base!
        bg.radial_glow(32, 26, 22, dark)
        # Heavy Shielded Pedestal Base
        fg.rrect(12, 42, 40, 14, '#526275', r=3)
        fg.rect(14, 48, 36, 5, '#f2c724')
        for sx in range(14, 50, 8):
            fg.rect(sx, 48, 4, 5, '#182028')
        # Curved Glass Containment Bell Dome
        fg.circle(32, 24, 16, '#8fb8cc')
        fg.rect(16, 24, 32, 19, '#8fb8cc')
        fg.circle(32, 24, 14, '#18222c')
        fg.rect(18, 24, 28, 18, '#18222c')
        # Glowing Radioactive Core Pellet Orb
        fg.circle(32, 29, 9.5, dark)
        fg.circle(31, 28, 7, mid)
        fg.circle(29, 26, 4, hi)
        fg.circle(28, 25, 2, WHITE)
        fg.arc(32, 24, 11.5, 11.5, 195, 250, 2, WHITE, steps=16)

    elif cat == 'lanthanide':
        # Lanthanides (57–71): Dramatic Pointed 3-Spire Rare-Earth Luminescent Crystal Cluster!
        fg.poly([(10, 52), (16, 45), (48, 45), (54, 52), (46, 56), (18, 56)], '#383047')
        lean_bias = ((z % 3) - 1) * 2
        fg.draw_crystal_spire(18, 50, 12, 25, dark, mid, hi, WHITE, lean=-5 + lean_bias)
        fg.draw_crystal_spire(46, 50, 12, 27, dark, mid, hi, WHITE, lean=5 + lean_bias)
        fg.draw_crystal_spire(32, 51, 15, 39, dark, mid, hi, WHITE, lean=lean_bias)
        fg.sparkle(32 + lean_bias, 11, 3, WHITE)
        fg.sparkle(14, 22, 2, glow)

    elif cat == 'metalloid':
        # Metalloids: Jagged Angled Metallic-Crystalline Dendrite Shard on Lab Slate
        fg.poly([(10, 52), (16, 46), (48, 46), (54, 52), (46, 56), (18, 56)], '#293645')
        fg.draw_crystal_spire(26, 50, 16, 36, dark, mid, hi, WHITE, lean=-3)
        fg.draw_crystal_spire(41, 50, 13, 28, dark, mid, hi, WHITE, lean=6)
        fg.sparkle(23, 14, 3, glow)

    elif cat == 'reactive-nonmetal':
        # Reactive Nonmetals (Se, etc.): Glossy Crystalline Sample in Curved Glass Lab Dish
        fg.ellipse(32, 46, 22, 8, '#5c7085')
        fg.ellipse(32, 45, 19, 6, '#9eb4cc')
        fg.ellipse(32, 45, 16, 4.5, '#223040')
        fg.poly([(20, 44), (24, 24), (34, 16), (44, 26), (44, 44)], dark)
        fg.poly([(22, 44), (26, 26), (34, 19), (41, 28), (41, 44)], mid)
        fg.poly([(25, 27), (34, 19), (33, 35), (23, 37)], hi)
        fg.line(27, 25, 33, 20, WHITE, 2)
        fg.sparkle(34, 15, 3, glow)

    else:
        # Transition & Post-Transition Metals: 3 Crisp 3D Industrial Specimen Shapes by Z % 3
        variant = z % 3
        if variant == 0:
            # 3D Stacked Beveled Metal Ingot Bar
            fg.draw_iso_ingot(32, 36, 44, 18, dark, mid, hi, WHITE)
            fg.sparkle(18, 22, 3, WHITE)
            fg.sparkle(48, 28, 2, glow)
        elif variant == 1:
            # Faceted Metallic Ore Nugget with Gleaming Vein
            fg.poly([(16, 48), (11, 32), (20, 16), (38, 12), (52, 24), (50, 44), (34, 52)], dark)
            fg.poly([(18, 45), (15, 32), (22, 18), (37, 15), (47, 25), (45, 42), (33, 48)], mid)
            fg.poly([(18, 30), (23, 18), (37, 15), (34, 28), (24, 34)], hi)
            fg.line(23, 19, 36, 16, WHITE, 2)
            fg.poly([(36, 31), (43, 29), (44, 38), (37, 40)], glow)
            fg.sparkle(25, 16, 3, WHITE)
        else:
            # 3D Machined Hexagonal Cylinder Billet
            fg.poly([(16, 20), (32, 12), (48, 20), (48, 44), (32, 52), (16, 44)], dark)
            fg.poly([(16, 20), (32, 12), (48, 20), (32, 28)], hi)
            fg.poly([(16, 20), (32, 28), (32, 52), (16, 44)], mid)
            fg.line(17, 20, 32, 13, WHITE, 2)
            fg.line(32, 28, 32, 51, hi, 1)
            fg.circle(32, 20, 4, dark)
            fg.circle(32, 20, 2, glow)

    return compose_scene(bg, fg, OUTLINE_DARK, add_shadow=False).img


def main():
    elements = load_elements_from_ts()
    os.makedirs('public/sprites', exist_ok=True)
    cols, rows = 12, 10
    sheet = Image.new('RGBA', (cols * 64, rows * 64), (0, 0, 0, 0))

    # Build 2 visual inspection sheets (elements 1-60 and 61-118) at 2x scale with labels!
    scratch_dir = '/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/7b15543c-6e47-4b34-94f2-f90f2b910e47/scratch'
    os.makedirs(scratch_dir, exist_ok=True)

    pcols, prows = 10, 6
    pad_x, pad_y = 142, 152
    prev1 = Image.new('RGBA', (pcols * pad_x + 12, prows * pad_y + 12), (20, 26, 36, 255))
    prev2 = Image.new('RGBA', (pcols * pad_x + 12, prows * pad_y + 12), (20, 26, 36, 255))
    d1, d2 = ImageDraw.Draw(prev1), ImageDraw.Draw(prev2)

    for idx, el in enumerate(elements):
        c, r = idx % cols, idx // cols
        sprite = draw_element(el)
        sheet.paste(sprite, (c * 64, r * 64))

        big = sprite.resize((128, 128), Image.Resampling.NEAREST)
        if idx < 60:
            pc, pr = idx % pcols, idx // pcols
            px, py = 12 + pc * pad_x, 12 + pr * pad_y
            prev1.paste(big, (px, py))
            d1.rectangle([px - 1, py - 1, px + 128, py + 128], outline=(210, 200, 160, 255))
            d1.text((px + 2, py + 132), f"{el['z']} {el['symbol']} ({el['name'][:11]})", fill=(245, 242, 230, 255))
        else:
            j = idx - 60
            pc, pr = j % pcols, j // pcols
            px, py = 12 + pc * pad_x, 12 + pr * pad_y
            prev2.paste(big, (px, py))
            d2.rectangle([px - 1, py - 1, px + 128, py + 128], outline=(210, 200, 160, 255))
            d2.text((px + 2, py + 132), f"{el['z']} {el['symbol']} ({el['name'][:11]})", fill=(245, 242, 230, 255))

    sheet.save('public/sprites/elements-sheet.png', optimize=True)
    p1_path = os.path.join(scratch_dir, 'elements_preview_1.png')
    p2_path = os.path.join(scratch_dir, 'elements_preview_2.png')
    prev1.save(p1_path)
    prev2.save(p2_path)
    print(f'Generated elements-sheet.png ({os.path.getsize("public/sprites/elements-sheet.png")} bytes)')


if __name__ == '__main__':
    main()
