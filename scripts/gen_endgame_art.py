#!/usr/bin/env python3
"""
Generate crisp 64-bit retro pixel art sprites for post-118 Endgame systems:
1. public/sprites/megaproject-icons.png     (192x64, 3x1 icons for the 3 World's Fair Mega-Projects)
2. public/sprites/skyline-megaprojects.png  (320x1392, 12 layered 320x116 skyline overlays: 3 projects x 4 stages)
3. public/sprites/period8-sheet.png         (256x128, 4x2 icons for speculative Period 8 elements 119-126)
4. public/sprites/trophies-sheet.png        (320x192, 5x3 icons for all 13 Municipal Accreditation Trophies)
"""
import math
import os
from PIL import Image
from px_lib import PixelCanvas, OUTLINE_DARK, WHITE, shade

MEGA_PROJECT_IDS = ['orbital_elevator', 'grand_museum', 'fusion_ring']
PERIOD8_SPECS = [
    ('Uue', '#ff70a6', '#ffd1e6', '#7a1f4a', 'alkali'),
    ('Ubn', '#ff9770', '#ffe0cc', '#7a3319', 'ring'),
    ('Ubu', '#ffd670', '#fff2bf', '#7a5912', 'prism'),
    ('Ubb', '#70ff94', '#ccffda', '#146b2c', 'helix'),
    ('Ubt', '#5ce6ff', '#cff7ff', '#125a70', 'lattice'),
    ('Ubq', '#7aa6ff', '#d6e4ff', '#1f3b7a', 'star'),
    ('Ubp', '#c78cff', '#edd9ff', '#4b217a', 'vortex'),
    ('Ubh', '#ffe066', '#ffffff', '#8c5e08', 'crown'),
]
TROPHY_IDS = [
    'periodic_laureate',
    'million_dollar_utility',
    'grid_titan_10gw',
    'thermal_equilibrium',
    'all_green_fleet',
    'full_foundry_rigging',
    'master_metallurgist',
    'grand_capital',
    'worlds_fair_patron',
    'island_of_stability',
    'centimillionaire_utility',
    'self_driving_utility',
    'total_infrastructure',
]


def draw_megaproject_icon(mp_id: str) -> Image.Image:
    c = PixelCanvas(64, 64, '#131d2a')
    # Starry dark twilight backdrop
    for sx, sy, col in [(8, 8, '#ffe066'), (52, 10, '#5ce6ff'), (18, 16, '#9cb8d9'), (46, 20, '#ffffff'), (10, 28, '#9cb8d9')]:
        c.rect(sx, sy, 2, 2, col)

    if mp_id == 'orbital_elevator':
        # Orbital ring dock in upper sky
        c.ellipse(32, 12, 24, 6, OUTLINE_DARK)
        c.ellipse(32, 12, 22, 5, '#3b5775')
        c.ellipse(32, 12, 18, 3, '#5ce6ff')
        c.ellipse(32, 12, 12, 2, '#131d2a')
        # Central carbon tether column
        c.rect(28, 12, 8, 46, OUTLINE_DARK)
        c.rect(29, 12, 6, 46, '#6e8aa8')
        c.rect(31, 12, 2, 46, '#5ce6ff')
        # Climber carriage with glowing cyan rails
        c.rect(25, 28, 14, 10, OUTLINE_DARK)
        c.rect(26, 29, 12, 8, '#d5e4f2')
        c.rect(28, 31, 8, 4, '#ffe066')
        # Heavy bedrock anchor base
        c.poly([(14, 60), (22, 46), (42, 46), (50, 60)], OUTLINE_DARK)
        c.poly([(16, 59), (23, 47), (41, 47), (48, 59)], '#4d647a')
        c.rect(24, 48, 16, 3, '#ffe066')
        c.rect(20, 54, 24, 4, '#2c3d4f')

    elif mp_id == 'grand_museum':
        # Golden World's Fair searchlights
        c.line(32, 18, 10, 4, (255, 224, 102, 110), 3)
        c.line(32, 18, 54, 4, (255, 224, 102, 110), 3)
        # Crystal rotunda dome
        c.circle(32, 28, 15, OUTLINE_DARK)
        c.circle(32, 28, 13, '#3c8dc4')
        c.circle(29, 25, 9, '#7ae8ff')
        c.circle(26, 22, 4, WHITE)
        # Golden finial spire
        c.rect(30, 8, 4, 8, OUTLINE_DARK)
        c.rect(31, 9, 2, 6, '#ffe066')
        c.rect(29, 6, 6, 3, '#ffe066')
        # Brass colonnade pavilion
        c.rect(8, 34, 48, 24, OUTLINE_DARK)
        c.rect(9, 35, 46, 22, '#d9b56c')
        c.rect(9, 35, 46, 3, '#fff0a6')
        # Pillars & glowing exhibit arches
        for px in range(12, 52, 8):
            c.rect(px, 39, 4, 16, '#8c611f')
            c.rect(px + 1, 39, 2, 16, '#ffe066')
        for ax in (16, 24, 32, 40, 48):
            if ax + 4 <= 52:
                c.rect(ax, 42, 4, 11, '#1e3a5f')
                c.rect(ax + 1, 43, 2, 9, '#5ce6ff')
        # Grand steps
        c.rect(6, 56, 52, 5, OUTLINE_DARK)
        c.rect(7, 57, 50, 3, '#e8e2cc')

    elif mp_id == 'fusion_ring':
        # Radiant plasma halo arcing across upper sky
        c.ellipse(32, 28, 26, 14, OUTLINE_DARK)
        c.ellipse(32, 28, 24, 12, '#a33be8')
        c.ellipse(32, 28, 21, 9, '#e066ff')
        c.ellipse(32, 28, 17, 6, '#5ce6ff')
        c.ellipse(32, 28, 13, 4, '#131d2a')
        # Central sun-crown core
        c.circle(32, 28, 8, '#ffe066')
        c.circle(32, 28, 5, WHITE)
        # Cryogenic support pylons
        for px in (12, 46):
            c.rect(px, 34, 6, 26, OUTLINE_DARK)
            c.rect(px + 1, 35, 4, 24, '#6e8aa8')
            c.rect(px + 2, 35, 2, 24, '#b8d4f0')
            c.rect(px - 2, 54, 10, 6, '#3a4e63')
        # Base platform
        c.rect(10, 56, 44, 5, OUTLINE_DARK)
        c.rect(11, 57, 42, 3, '#4c6278')
        c.rect(20, 58, 24, 1, '#5ce6ff')

    c.box(0, 0, 64, 64, OUTLINE_DARK)
    return c.img


def draw_skyline_megaproject_stage(mp_id: str, stage: int) -> Image.Image:
    """Draw a 320x116 transparent overlay for a given Mega-Project at stage 1..4."""
    W, H = 320, 116
    c = PixelCanvas(W, H, None)

    if mp_id == 'orbital_elevator':
        # Left-center headland at x=84..102, rising straight to y=0
        cx = 92
        # Stage 1: Bedrock anchor pier + foundation
        c.poly([(cx - 12, 82), (cx - 7, 68), (cx + 7, 68), (cx + 12, 82)], OUTLINE_DARK)
        c.poly([(cx - 10, 81), (cx - 6, 69), (cx + 6, 69), (cx + 10, 81)], '#4c637a')
        c.rect(cx - 5, 70, 10, 2, '#ffe066')
        c.rect(cx - 8, 76, 16, 4, '#2a3c4f')
        if stage == 1:
            # Construction cranes
            c.rect(cx - 1, 54, 2, 14, '#ffe066')
            c.rect(cx - 1, 54, 10, 2, '#ffe066')
        if stage >= 2:
            # Carbon nanotube tether rising to y=24 (or y=0 at stage 3+)
            top_y = 28 if stage == 2 else 0
            c.rect(cx - 3, top_y, 6, 69 - top_y, OUTLINE_DARK)
            c.rect(cx - 2, top_y, 4, 69 - top_y, '#7b9ab8')
            c.rect(cx - 1, top_y, 2, 69 - top_y, '#5ce6ff')
            # Stabilizer collars
            for cy in range(max(top_y + 8, 12), 66, 14):
                c.rect(cx - 5, cy, 10, 3, OUTLINE_DARK)
                c.rect(cx - 4, cy + 1, 8, 1, '#ffe066')
        if stage >= 3:
            # Stratosphere climber relay station at y=24
            c.rect(cx - 10, 22, 20, 8, OUTLINE_DARK)
            c.rect(cx - 9, 23, 18, 6, '#c8dff5')
            c.rect(cx - 7, 25, 14, 2, '#5ce6ff')
            c.rect(cx - 13, 24, 3, 4, '#ffe066')
            c.rect(cx + 10, 24, 3, 4, '#ffe066')
        if stage >= 4:
            # Grand Orbital Ring Dock crowning the starry sky at y=6
            c.ellipse(cx, 7, 28, 5, OUTLINE_DARK)
            c.ellipse(cx, 7, 26, 4, '#3e5e80')
            c.ellipse(cx, 7, 22, 3, '#5ce6ff')
            c.ellipse(cx, 7, 14, 2, '#ffe066')
            c.ellipse(cx, 7, 8, 1, WHITE)
            # Beacon lights
            for bx in (cx - 24, cx + 24):
                c.rect(bx, 5, 2, 2, '#ff59b4')

    elif mp_id == 'grand_museum':
        # Center-right mid-skyline promenade at x=156..204
        cx = 180
        # Stage 1: Marble plinth & grand colonnade foundation
        c.rect(cx - 24, 72, 48, 10, OUTLINE_DARK)
        c.rect(cx - 23, 73, 46, 8, '#d9c698')
        c.rect(cx - 23, 73, 46, 2, '#fff5cc')
        if stage == 1:
            for px in range(cx - 18, cx + 20, 8):
                c.rect(px, 65, 2, 8, '#b58d3d')
        if stage >= 2:
            # Brass exhibit wings & glowing noble-gas windows
            c.rect(cx - 22, 58, 44, 15, OUTLINE_DARK)
            c.rect(cx - 21, 59, 42, 13, '#c99f50')
            c.rect(cx - 21, 59, 42, 2, '#ffe066')
            for wx in range(cx - 17, cx + 18, 6):
                c.rect(wx, 63, 3, 7, '#22456e')
                c.rect(wx + 1, 64, 1, 5, '#5ce6ff')
        if stage >= 3:
            # Crystal Periodic Rotunda dome
            c.circle(cx, 56, 13, OUTLINE_DARK)
            c.circle(cx, 56, 11, '#3c8dc4')
            c.circle(cx - 2, 53, 8, '#7ae8ff')
            c.circle(cx - 4, 51, 3, WHITE)
            # Re-stamp roofline so dome sits cleanly behind cornice
            c.rect(cx - 21, 58, 42, 2, '#ffe066')
        if stage >= 4:
            # Golden World's Fair Beacon spire + sky searchlights
            c.line(cx, 40, cx - 26, 6, (255, 224, 102, 85), 3)
            c.line(cx, 40, cx + 26, 6, (255, 224, 102, 85), 3)
            c.rect(cx - 2, 36, 4, 8, OUTLINE_DARK)
            c.rect(cx - 1, 37, 2, 6, '#ffe066')
            c.rect(cx - 3, 34, 6, 3, WHITE)
            # River golden shimmer
            c.rect(cx - 16, 95, 32, 2, '#b8942e')
            c.rect(cx - 10, 100, 20, 1, '#ffe066')

    elif mp_id == 'fusion_ring':
        # Majestic stellarator halo arcing above the right-side Tokamak Dome (x=236..314, y=10..52)
        cx, cy = 276, 32
        # Stage 1: Twin cryogenic magnet anchor towers
        for px in (cx - 28, cx + 24):
            c.rect(px, 40, 5, 34, OUTLINE_DARK)
            c.rect(px + 1, 41, 3, 32, '#7c98b5')
            c.rect(px + 1, 41, 1, 32, '#cfe6ff')
            c.rect(px - 1, 43, 7, 2, '#5ce6ff')
        if stage >= 2:
            # Primary plasma torus arc
            c.ellipse(cx, cy, 32, 11, OUTLINE_DARK)
            c.ellipse(cx, cy, 30, 9, '#9c3be0')
            c.ellipse(cx, cy, 27, 7, '#e066ff')
            c.ellipse(cx, cy, 23, 5, (0, 0, 0, 0))
        if stage >= 3:
            # Secondary orthogonal superconducting containment ring
            c.ellipse(cx, cy, 24, 17, '#5ce6ff')
            c.ellipse(cx, cy, 21, 14, (0, 0, 0, 0))
            # Re-stroke primary bright plasma ring over it
            c.ellipse(cx, cy, 30, 9, '#e066ff')
            c.ellipse(cx, cy, 25, 6, (0, 0, 0, 0))
            for bx in (cx - 28, cx + 28, cx):
                c.rect(bx - 1, cy - 1, 3, 3, WHITE)
        if stage >= 4:
            # Perpetual Sun-Crown fusion core + radiant starlight beams
            c.line(cx - 18, cy, cx + 18, cy, (255, 224, 102, 140), 2)
            c.line(cx, cy - 14, cx, cy + 14, (92, 230, 255, 140), 2)
            c.circle(cx, cy, 7, '#ffe066')
            c.circle(cx, cy, 4, WHITE)
            # Violet-gold shimmer on the water below
            c.rect(cx - 18, 96, 36, 2, '#b55cff')
            c.rect(cx - 10, 101, 20, 1, '#ffe066')

    return c.img


def draw_period8_icon(spec) -> Image.Image:
    sym, main_col, hi_col, dark_col, motif = spec
    c = PixelCanvas(64, 64, '#0d1522')
    # Subtle outer cosmic glow ring
    c.circle(32, 32, 26, dark_col)
    c.circle(32, 32, 22, '#131d2e')

    # Decorative atomic orbital rings
    c.ellipse(32, 32, 24, 10, main_col)
    c.ellipse(32, 32, 21, 8, '#131d2e')
    c.ellipse(32, 32, 10, 24, shade(main_col, 0.8))
    c.ellipse(32, 32, 8, 21, '#131d2e')

    if motif == 'crown':
        # Doubly-magic Island of Stability golden star-crown (126 Ubh)
        c.circle(32, 32, 14, OUTLINE_DARK)
        c.circle(32, 32, 12, '#d99b16')
        c.circle(32, 32, 9, '#ffe066')
        c.circle(30, 30, 5, WHITE)
        # Crown spikes
        c.poly([(20, 22), (24, 10), (29, 19), (32, 7), (35, 19), (40, 10), (44, 22)], OUTLINE_DARK)
        c.poly([(21, 21), (24, 12), (29, 20), (32, 9), (35, 20), (40, 12), (43, 21)], '#ffe066')
    elif motif in ('prism', 'lattice'):
        # Faceted exotic crystal core
        c.poly([(32, 12), (48, 28), (32, 52), (16, 28)], OUTLINE_DARK)
        c.poly([(32, 14), (46, 28), (32, 50), (18, 28)], main_col)
        c.poly([(32, 14), (32, 50), (18, 28)], hi_col)
        c.poly([(32, 22), (38, 28), (32, 38), (26, 28)], WHITE)
    elif motif in ('star', 'vortex'):
        # Radiant plasma pulsar core
        for angle in range(0, 360, 45):
            rad = math.radians(angle)
            x1 = 32 + math.cos(rad) * 20
            y1 = 32 + math.sin(rad) * 20
            c.line(32, 32, x1, y1, main_col, 2)
        c.circle(32, 32, 11, OUTLINE_DARK)
        c.circle(32, 32, 9, main_col)
        c.circle(32, 32, 6, hi_col)
        c.circle(30, 30, 3, WHITE)
    else:
        # Exotic relativistic nucleus cluster (alkali, ring, helix)
        c.circle(32, 32, 12, OUTLINE_DARK)
        c.circle(32, 32, 10, main_col)
        c.circle(29, 29, 6, hi_col)
        c.circle(27, 27, 3, WHITE)
        # Orbiting relativistic electron beads
        for ex, ey in [(10, 32), (54, 32), (32, 10), (32, 54)]:
            c.circle(ex, ey, 3, OUTLINE_DARK)
            c.circle(ex, ey, 2, hi_col)

    # Sparkle pixels
    for sx, sy in [(10, 10), (52, 12), (12, 52), (50, 50)]:
        c.rect(sx, sy, 2, 2, hi_col)

    c.box(0, 0, 64, 64, OUTLINE_DARK)
    return c.img


def draw_trophy_icon(tid: str) -> Image.Image:
    c = PixelCanvas(64, 64, '#182330')
    # Subtle radial backing disc
    c.circle(32, 30, 24, '#223347')
    c.circle(32, 30, 20, '#182330')

    # Classic gilded chalice / medal base shared silhouette with distinct emblem!
    # Pedestal base
    c.rect(18, 50, 28, 8, OUTLINE_DARK)
    c.rect(19, 51, 26, 6, '#7a5219')
    c.rect(21, 52, 22, 3, '#c98e2c')
    c.rect(26, 44, 12, 7, OUTLINE_DARK)
    c.rect(27, 45, 10, 5, '#d9a426')

    # Cup handles
    c.ellipse(16, 26, 7, 9, OUTLINE_DARK)
    c.ellipse(16, 26, 5, 7, '#d9a426')
    c.ellipse(16, 26, 3, 5, '#182330')
    c.ellipse(48, 26, 7, 9, OUTLINE_DARK)
    c.ellipse(48, 26, 5, 7, '#d9a426')
    c.ellipse(48, 26, 3, 5, '#182330')

    # Main trophy cup body
    c.poly([(16, 14), (48, 14), (44, 38), (36, 45), (28, 45), (20, 38)], OUTLINE_DARK)
    c.poly([(18, 16), (46, 16), (42, 37), (35, 43), (29, 43), (22, 37)], '#e5b22c')
    c.poly([(19, 16), (30, 16), (28, 40), (23, 36)], '#ffe066')
    c.rect(16, 12, 32, 4, OUTLINE_DARK)
    c.rect(17, 13, 30, 2, '#fff5b8')

    # Center medallion emblem unique to each trophy
    emblem_colors = {
        'periodic_laureate': ('#0c4a1c', '#2fd657'),
        'million_dollar_utility': ('#5c3d04', '#ffe066'),
        'grid_titan_10gw': ('#0c3e5e', '#5ce6ff'),
        'thermal_equilibrium': ('#143d6b', '#7ae8ff'),
        'all_green_fleet': ('#0c4a1c', '#38c958'),
        'full_foundry_rigging': ('#6e280f', '#ff9770'),
        'master_metallurgist': ('#4f3406', '#ffd166'),
        'grand_capital': ('#3e1b6e', '#c78cff'),
        'worlds_fair_patron': ('#6e4c06', '#fff08a'),
        'island_of_stability': ('#6e1446', '#ff70a6'),
        'centimillionaire_utility': ('#593104', '#fff08a'),
        'self_driving_utility': ('#0b4728', '#4ef09a'),
        'total_infrastructure': ('#122e66', '#7aa6ff'),
    }
    bg_em, fg_em = emblem_colors[tid]
    c.circle(32, 28, 10, OUTLINE_DARK)
    c.circle(32, 28, 8, bg_em)

    if tid in ('periodic_laureate', 'all_green_fleet'):
        # Crisp checkmark
        c.line(27, 28, 30, 32, fg_em, 2)
        c.line(30, 32, 37, 24, fg_em, 2)
    elif tid == 'million_dollar_utility':
        # $ sign
        c.rect(31, 22, 2, 12, fg_em)
        c.rect(28, 24, 8, 2, fg_em)
        c.rect(28, 27, 8, 2, fg_em)
        c.rect(28, 30, 8, 2, fg_em)
    elif tid == 'grid_titan_10gw':
        # Lightning bolt
        c.poly([(33, 21), (27, 29), (32, 29), (30, 35), (37, 27), (32, 27)], fg_em)
    elif tid == 'thermal_equilibrium':
        # Snowflake / cryo crystal
        c.line(32, 22, 32, 34, fg_em, 2)
        c.line(26, 28, 38, 28, fg_em, 2)
        c.line(28, 24, 36, 32, fg_em, 1)
        c.line(36, 24, 28, 32, fg_em, 1)
    elif tid in ('full_foundry_rigging', 'master_metallurgist'):
        # Hex gear / ingot
        c.rect(27, 24, 10, 8, fg_em)
        c.rect(29, 26, 6, 4, WHITE)
    elif tid in ('grand_capital', 'worlds_fair_patron'):
        # Crown / skyline tower
        c.poly([(26, 33), (26, 24), (29, 28), (32, 22), (35, 28), (38, 24), (38, 33)], fg_em)
    elif tid == 'island_of_stability':
        # Atomic star
        c.ellipse(32, 28, 7, 3, fg_em)
        c.ellipse(32, 28, 3, 7, fg_em)
        c.circle(32, 28, 2, WHITE)
    elif tid == 'centimillionaire_utility':
        # Pyramid of gleaming gold bullion ingots + glint
        c.rect(26, 30, 12, 3, fg_em)
        c.rect(27, 26, 10, 3, '#ffd166')
        c.rect(29, 22, 6, 3, WHITE)
    elif tid == 'self_driving_utility':
        # Automated twin-arrow cycle ring + green core
        c.circle(32, 28, 6, fg_em)
        c.circle(32, 28, 4, bg_em)
        c.rect(31, 21, 3, 3, WHITE)
        c.rect(30, 32, 3, 3, WHITE)
        c.circle(32, 28, 2, fg_em)
    elif tid == 'total_infrastructure':
        # Full-height 3-bar utility grid / maxed infrastructure columns
        c.rect(26, 24, 3, 9, fg_em)
        c.rect(30, 22, 4, 11, WHITE)
        c.rect(35, 24, 3, 9, fg_em)
        c.rect(25, 33, 14, 2, '#ffe066')

    # Corner starlight glints
    c.rect(8, 8, 2, 2, '#ffe066')
    c.rect(54, 10, 2, 2, WHITE)
    c.box(0, 0, 64, 64, OUTLINE_DARK)
    return c.img


def main():
    os.makedirs('public/sprites', exist_ok=True)

    # 1. Mega-Project icon strip (3x1 = 192x64)
    mp_icons = Image.new('RGBA', (64 * len(MEGA_PROJECT_IDS), 64), (0, 0, 0, 0))
    for idx, mp_id in enumerate(MEGA_PROJECT_IDS):
        mp_icons.paste(draw_megaproject_icon(mp_id), (idx * 64, 0))
    mp_icons.save('public/sprites/megaproject-icons.png', optimize=True)

    # 2. Skyline Mega-Projects layered strip (320 x 116*12 = 320x1392)
    sky_strip = Image.new('RGBA', (320, 116 * len(MEGA_PROJECT_IDS) * 4), (0, 0, 0, 0))
    slice_idx = 0
    for mp_id in MEGA_PROJECT_IDS:
        for stage in (1, 2, 3, 4):
            layer = draw_skyline_megaproject_stage(mp_id, stage)
            sky_strip.paste(layer, (0, slice_idx * 116))
            slice_idx += 1
    sky_strip.save('public/sprites/skyline-megaprojects.png', optimize=True)

    # 3. Period 8 sheet (4x2 = 256x128)
    p8_sheet = Image.new('RGBA', (256, 128), (0, 0, 0, 0))
    for idx, spec in enumerate(PERIOD8_SPECS):
        p8_sheet.paste(draw_period8_icon(spec), ((idx % 4) * 64, (idx // 4) * 64))
    p8_sheet.save('public/sprites/period8-sheet.png', optimize=True)

    # 4. Trophies sheet (5x3 = 320x192)
    tr_sheet = Image.new('RGBA', (320, 192), (0, 0, 0, 0))
    for idx, tid in enumerate(TROPHY_IDS):
        tr_sheet.paste(draw_trophy_icon(tid), ((idx % 5) * 64, (idx // 5) * 64))
    tr_sheet.save('public/sprites/trophies-sheet.png', optimize=True)

    print('Generated endgame sprite sheets successfully:')
    for p in (
        'public/sprites/megaproject-icons.png',
        'public/sprites/skyline-megaprojects.png',
        'public/sprites/period8-sheet.png',
        'public/sprites/trophies-sheet.png',
    ):
        im = Image.open(p)
        print(f'  {p}: {im.size} ({os.path.getsize(p)} bytes)')


if __name__ == '__main__':
    main()
