"""Generate 30 crystal-clear 64x64 pixel-art sprites for Mendeleev's Municipal Works mining rigs."""
import math
import os
from PIL import Image, ImageDraw
from px_lib import PixelCanvas, compose_scene, shade, OUTLINE_DARK, WHITE

SITE_IDS = [
    # Sector 1: Surface Quarry & Mines (6)
    'surface_quarry', 'bauxite_pit', 'galena_shaft', 'alloy_mine', 'silver_vein', 'metalloid_drift',
    # Sector 2: Brine, Salts & Evaporites (6)
    'brine_pond', 'lithium_pan', 'halide_vat', 'alkali_well', 'smelter_flue', 'radio_evaporator',
    # Sector 3: Atmospheric & Cryo Towers (2)
    'air_tower', 'noble_still',
    # Sector 4: Deep Core Drills & Rare Earths (9)
    'titanium_bore', 'refractory_drill', 'noble_metal_rig', 'osmium_sink',
    'rare_earth_1', 'rare_earth_2', 'rare_earth_3', 'rare_earth_4', 'actinide_shaft',
    # Sector 5: Particle Accelerators & Synthesizers (7)
    'isotope_breeder', 'transuranic_ring', 'fermium_collider', 'transactinide_1',
    'transactinide_2', 'superheavy_1', 'superheavy_2',
]


def draw_rig(site_id: str) -> Image.Image:
    bg = PixelCanvas(64, 64)
    fg = PixelCanvas(64, 64)

    # =========================================================================
    # 1. SURFACE QUARRY RIG — Mine tunnel portal, wooden beams, rails, ore cart + pickaxe
    # =========================================================================
    if site_id == 'surface_quarry':
        bg.grad_v(0, 0, 64, 30, ['#55a8e8', '#9bd8fa'])
        # Clouds
        bg.ellipse(12, 8, 7, 3, WHITE)
        bg.ellipse(16, 7, 5, 3, WHITE)
        bg.ellipse(50, 10, 8, 3, WHITE)
        # Green grassy hills
        bg.poly([(0, 26), (16, 16), (34, 24), (52, 17), (64, 25), (64, 34), (0, 34)], '#4ca34b')
        bg.poly([(0, 27), (16, 18), (34, 25), (52, 19), (64, 26), (64, 30), (0, 30)], '#64bf5e')
        # Stepped rocky cliff face
        bg.poly([(0, 26), (12, 20), (52, 20), (64, 26), (64, 50), (0, 50)], '#8c6038')
        bg.poly([(2, 26), (12, 21), (52, 21), (62, 26), (62, 31), (2, 31)], '#b58350')
        bg.dither_rect(0, 36, 64, 14, '#8c6038', '#6e4929', 0.4)
        # Grass & gravel foreground + perspective iron rails
        bg.rect(0, 49, 64, 15, '#4da347')
        bg.rect(0, 49, 64, 2, '#7edb74')
        bg.poly([(20, 49), (44, 49), (54, 64), (10, 64)], '#c7b491')
        for ry in (51, 55, 59, 62):
            span = int((ry - 48) * 1.1)
            bg.rect(22 - span // 2, ry, 20 + span, 2, '#7a522c')
        bg.line(23, 49, 14, 64, '#4d5d6e', 2)
        bg.line(40, 49, 49, 64, '#4d5d6e', 2)
        bg.line(23, 49, 14, 64, '#a6bad1', 1)
        bg.line(40, 49, 49, 64, '#a6bad1', 1)

        # Foreground: Arched timber mine entrance + dark tunnel + lantern + wheeled ore cart + pickaxe
        fg.poly([(14, 50), (14, 26), (20, 20), (44, 20), (50, 26), (50, 50)], '#996024')
        fg.poly([(19, 50), (19, 28), (23, 24), (41, 24), (45, 28), (45, 50)], '#141923')
        # Highlighted timber crossbeam & posts
        fg.rect(18, 20, 28, 4, '#d99843')
        fg.rect(18, 20, 28, 1, '#fce097')
        fg.rect(15, 25, 4, 24, '#ba792f')
        fg.rect(45, 25, 4, 24, '#8a551c')
        # Warm glowing lantern hanging from beam
        fg.line(32, 24, 32, 28, '#5c6c7d', 1)
        fg.circle(32, 31, 3.2, '#ffd94a')
        fg.circle(32, 31, 1.8, WHITE)
        # Wheeled iron ore cart piled with Copper & Iron chunks
        fg.poly([(21, 39), (43, 39), (40, 48), (24, 48)], '#52657a')
        fg.poly([(22, 39), (42, 39), (41, 42), (23, 42)], '#8ea6bf')
        fg.line(23, 44, 40, 44, '#364557', 1)
        # Ore mound (copper orange + iron silver + gold glint)
        fg.poly([(23, 39), (26, 34), (32, 32), (38, 34), (41, 39)], '#cc6024')
        fg.poly([(26, 38), (29, 34), (35, 34), (38, 38)], '#f29244')
        fg.rect(28, 35, 3, 2, '#d4e2f0')
        fg.rect(34, 36, 3, 2, '#ffe066')
        # Cart wheels
        fg.circle(26, 50, 3, '#3c4a59')
        fg.circle(26, 50, 1.5, '#cfdbe8')
        fg.circle(38, 50, 3, '#3c4a59')
        fg.circle(38, 50, 1.5, '#cfdbe8')
        # Pickaxe leaning on left rock
        fg.line(7, 54, 15, 38, '#a66929', 2)
        fg.arc(15, 41, 6, 5, 210, 340, 2, '#b8c8db', steps=20)

    # =========================================================================
    # 2. BAUXITE & SILICA PIT — Yellow tracked excavator with articulated scoop arm
    # =========================================================================
    elif site_id == 'bauxite_pit':
        bg.grad_v(0, 0, 64, 24, ['#6ec2f5', '#bce6ff'])
        # Stepped red bauxite clay pit terraces
        bg.rect(0, 22, 64, 42, '#a84b2a')
        bg.rect(0, 22, 64, 5, '#d16d43')
        bg.dither_rect(0, 33, 64, 4, '#a84b2a', '#85351b', 0.5)
        bg.rect(0, 37, 64, 27, '#85351b')
        bg.rect(0, 48, 64, 16, '#6b2814')
        # White silica sand pile (left) & yellow sulfur mound (right)
        bg.poly([(0, 56), (6, 44), (15, 41), (24, 56)], '#e8e3d3')
        bg.poly([(6, 44), (15, 41), (13, 56), (2, 56)], '#ffffff')
        bg.poly([(46, 54), (53, 43), (62, 54)], '#e8c41c')
        bg.poly([(49, 54), (53, 43), (55, 54)], '#fff48f')
        # Steam puffs above sulfur
        bg.circle(55, 35, 3, '#fff9cc')
        bg.circle(58, 29, 2.5, WHITE)

        # Foreground: Unmistakable Yellow Tracked Excavator!
        # Heavy caterpillar tracks
        fg.rrect(26, 44, 28, 9, '#323c47', r=3)
        fg.rrect(28, 46, 24, 5, '#596778', r=2)
        for wx in (30, 36, 42, 48):
            fg.circle(wx, 48, 2, '#9fb0c4')
        # Swivel base + yellow engine house + slanted glass cab
        fg.rect(31, 41, 18, 3, '#465466')
        fg.poly([(29, 41), (29, 28), (38, 24), (52, 26), (54, 41)], '#e8ad1c')
        fg.poly([(30, 28), (38, 24), (52, 26), (52, 29), (30, 29)], '#ffe266')
        fg.rect(44, 31, 8, 8, '#c28810')  # engine vent
        for vy in (32, 35, 38):
            fg.line(45, vy, 51, vy, '#7a5208', 1)
        # Slanted sky-blue cab window
        fg.poly([(31, 35), (31, 29), (38, 26), (41, 26), (41, 35)], '#5cc8ff')
        fg.line(32, 33, 37, 27, WHITE, 1)
        # Exhaust stack
        fg.rect(50, 20, 3, 6, '#465466')
        # Articulated boom arm going up-left then down to toothed scoop bucket
        fg.poly([(30, 34), (16, 16), (20, 14), (33, 30)], '#f2bc24')
        fg.line(18, 15, 31, 31, '#fff08a', 1)
        fg.poly([(16, 16), (12, 34), (16, 35), (20, 17)], '#d99e16')
        # Hydraulic piston cylinder
        fg.line(26, 28, 19, 20, '#cfdbe8', 2)
        # Curved toothed metal digging bucket scooping silica
        fg.poly([(6, 34), (16, 33), (18, 42), (9, 44), (5, 39)], '#6f8296')
        fg.poly([(8, 35), (15, 34), (15, 39), (8, 39)], '#a8bdd4')
        # Bucket teeth
        for ty in (36, 39, 42):
            fg.rect(4, ty, 3, 2, '#e3eef7')

    # =========================================================================
    # 3. GALENA & TIN SHAFT — Tall slanted A-frame headframe, spoked pulley wheel, ore bucket
    # =========================================================================
    elif site_id == 'galena_shaft':
        bg.grad_v(0, 0, 64, 42, ['#485e7a', '#8aa3bf'])
        bg.rect(0, 42, 64, 22, '#5c4b3b')
        bg.rect(0, 42, 64, 3, '#7a6550')
        # Dark mine shaft pit opening in ground
        bg.poly([(16, 44), (48, 44), (52, 62), (12, 62)], '#181e28')
        bg.poly([(20, 47), (44, 47), (47, 62), (17, 62)], '#0d1118')

        # Foreground: Slanted timber A-frame headframe tower
        # Left & right angled main legs
        fg.poly([(16, 46), (25, 8), (29, 8), (21, 46)], '#a86b2c')
        fg.poly([(48, 46), (39, 8), (35, 8), (43, 46)], '#87521d')
        fg.line(17, 45, 26, 9, '#d9984a', 1)
        # Diagonal back-brace strut to winch house
        fg.poly([(38, 12), (56, 44), (52, 46), (35, 16)], '#754618')
        # Top gantry beam & cross-bracing X
        fg.rect(22, 6, 20, 4, '#c78336')
        fg.rect(22, 6, 20, 1, '#f7ce79')
        fg.line(23, 24, 41, 36, '#8f5a24', 2)
        fg.line(41, 24, 23, 36, '#8f5a24', 2)
        fg.rect(21, 23, 22, 3, '#ba792f')
        # Spoked circular iron pulley wheel at top!
        fg.circle(32, 16, 7.5, '#4c5c6e')
        fg.circle(32, 16, 5.5, '#8fa6bf')
        fg.circle(32, 16, 3.8, '#2b3645')
        for deg in (0, 60, 120):
            dx, dy = math.cos(math.radians(deg)) * 6, math.sin(math.radians(deg)) * 6
            fg.line(32 - dx, 16 - dy, 32 + dx, 16 + dy, '#cfdbe8', 1)
        fg.circle(32, 16, 2, '#ffe066')
        # Steel cable dropping straight down into shaft with heavy Galena/Tin bucket
        fg.line(32, 23, 32, 44, '#cfdbe8', 2)
        fg.poly([(24, 44), (40, 44), (38, 56), (26, 56)], '#5e7085')
        fg.rect(25, 44, 14, 3, '#9fb4cc')
        # Shiny galena & tin crystals heaped on top of bucket
        fg.poly([(25, 44), (29, 39), (34, 40), (38, 44)], '#b8cce0')
        fg.rect(29, 40, 3, 2, WHITE)
        # Stacked lead/tin ingots on ground left
        fg.draw_iso_ingot(10, 52, 14, 7, '#4d5b6b', '#8798ab', '#cfdbe8')

    # =========================================================================
    # 4. FERRO-ALLOY MINE — Semicircular riveted steel blast arch + glowing cobalt crucible
    # =========================================================================
    elif site_id == 'alloy_mine':
        bg.grad_v(0, 0, 64, 48, ['#283547', '#3f5066'])
        # Craggy dark slate mountain backdrop
        bg.poly([(0, 26), (14, 10), (32, 8), (50, 12), (64, 24), (64, 52), (0, 52)], '#465466')
        bg.poly([(4, 26), (14, 12), (32, 10), (48, 14), (40, 26)], '#5f7187')
        bg.rect(0, 50, 64, 14, '#323e4f')
        bg.rect(0, 50, 64, 2, '#5e7085')

        # Foreground: True semicircular riveted chrome-steel blast arch!
        fg.circle(32, 34, 22, '#697c91')
        fg.rect(10, 34, 44, 18, '#697c91')
        fg.circle(32, 34, 20, '#a6bad1')
        fg.rect(12, 34, 40, 18, '#a6bad1')
        # Inner dark tunnel arch
        fg.circle(32, 34, 14, '#141c28')
        fg.rect(18, 34, 28, 18, '#141c28')
        # Rivets around the curved steel arch
        for deg in range(180, 361, 30):
            rx = 32 + math.cos(math.radians(deg)) * 17
            ry = 34 + math.sin(math.radians(deg)) * 17
            fg.circle(rx, ry, 1.3, '#e8f3ff')
        # Cobalt-blue industrial floodlights flanking arch
        for lx in (10, 54):
            fg.rrect(lx - 4, 26, 8, 9, '#3d4c5e', r=2)
            fg.circle(lx, 30, 2.5, '#3b9dff')
            fg.px(lx - 1, 29, WHITE)
        # Glowing molten alloy crucible & pouring ladle inside portal
        fg.poly([(24, 40), (40, 40), (37, 51), (27, 51)], '#4a5a6e')
        fg.ellipse(32, 40, 7, 2.5, '#ff8e38')
        fg.ellipse(32, 40, 4, 1.5, '#fff08a')
        # Rising blue-white plasma/alloy steam
        fg.line(32, 38, 32, 27, '#5cc8ff', 2)
        fg.circle(32, 27, 3, '#a6e4ff')
        fg.px(32, 26, WHITE)
        # Heavy steel ingots on floor
        fg.draw_iso_ingot(12, 56, 12, 6, '#364a63', '#6283a8', '#c4e0ff')
        fg.draw_iso_ingot(52, 56, 12, 6, '#364a63', '#6283a8', '#c4e0ff')

    # =========================================================================
    # 5. SILVER & BARITE VEIN — Crystal cave, angled silver spires, rainbow bismuth, mercury pool
    # =========================================================================
    elif site_id == 'silver_vein':
        bg.grad_v(0, 0, 64, 64, ['#131824', '#242e42'])
        # Cavern rocky arch framing
        bg.poly([(0, 0), (64, 0), (64, 16), (48, 10), (32, 7), (16, 11), (0, 18)], '#2e384d')
        bg.poly([(0, 0), (14, 0), (10, 48), (0, 52)], '#364359')
        bg.poly([(50, 0), (64, 0), (64, 52), (54, 48)], '#364359')
        bg.rect(0, 46, 64, 18, '#3d4961')

        # Foreground: Dramatic pointed silver crystal clusters + bismuth + curved liquid mercury basin!
        fg.draw_crystal_spire(13, 45, 9, 26, '#6e8199', '#b8cae0', '#eef6ff', WHITE, lean=4)
        fg.draw_crystal_spire(20, 46, 7, 18, '#6e8199', '#a8bdd4', '#e3f0ff', WHITE, lean=6)
        fg.draw_crystal_spire(51, 45, 9, 24, '#6e8199', '#b8cae0', '#eef6ff', WHITE, lean=-4)
        fg.draw_crystal_spire(44, 46, 7, 16, '#6e8199', '#a8bdd4', '#e3f0ff', WHITE, lean=-5)
        # Rainbow stepped Bismuth crystal perched center-top
        fg.poly([(32, 16), (41, 24), (32, 32), (23, 24)], '#38c7e8')
        fg.poly([(32, 19), (38, 24), (32, 29), (26, 24)], '#eb5cd6')
        fg.poly([(32, 21), (35, 24), (32, 27), (29, 24)], '#ffe047')
        fg.px(32, 24, '#62f598')
        # Curved Mirror-Bright Liquid Mercury Pool in center floor
        fg.ellipse(32, 52, 20, 7, '#5a6b80')
        fg.ellipse(32, 51, 17, 5.5, '#a8bcd1')
        fg.ellipse(29, 50, 11, 3, '#e8f4ff')
        fg.ellipse(26, 49, 5, 1.5, WHITE)
        fg.sparkle(15, 16, 3, WHITE)
        fg.sparkle(49, 18, 3, '#d9f2ff')

    # =========================================================================
    # 6. TRACE METALLOID DRIFT — Glowing cyan semiconductor crystal cave + red laser tripod scanner
    # =========================================================================
    elif site_id == 'metalloid_drift':
        bg.grad_v(0, 0, 64, 64, ['#0f1c26', '#1c3342'])
        # Perspective tunnel arches receding
        for r, col in ((28, '#244154'), (21, '#1a3140'), (14, '#11212c')):
            bg.ring(32, 30, r, r, r - 3, r - 3, col)
        bg.rect(0, 48, 64, 16, '#233a4a')
        bg.rect(0, 48, 64, 2, '#3c627a')

        # Pointed glowing cyan germanium/semiconductor crystal clusters on walls
        fg.draw_crystal_spire(12, 48, 10, 26, '#14697a', '#26b8cf', '#8cf4ff', WHITE, lean=4)
        fg.draw_crystal_spire(19, 49, 7, 15, '#14697a', '#26b8cf', '#8cf4ff', WHITE, lean=5)
        fg.draw_crystal_spire(52, 48, 9, 22, '#14697a', '#26b8cf', '#8cf4ff', WHITE, lean=-4)
        # Laser Spectrometer Rig on Tripod
        fg.line(36, 40, 28, 56, '#6e8196', 2)
        fg.line(36, 40, 44, 56, '#6e8196', 2)
        fg.line(36, 40, 36, 55, '#4a5a6b', 2)
        fg.rrect(28, 28, 17, 13, '#8ea6bf', r=2)
        fg.rect(30, 30, 10, 7, '#142433')
        fg.line(31, 34, 34, 31, '#4ee89d', 1)
        fg.line(34, 31, 37, 35, '#4ee89d', 1)
        fg.line(37, 35, 39, 32, '#4ee89d', 1)
        # Laser emitter barrel + crisp red scanning laser beam hitting left crystal!
        fg.rect(24, 32, 5, 4, '#52657a')
        fg.line(23, 34, 14, 32, '#ff385c', 2)
        fg.line(23, 34, 14, 32, '#ffc2cf', 1)
        fg.sparkle(14, 32, 3, '#ff708c')

    # =========================================================================
    # 7. BRINE EVAPORATION POND — 4-blade wooden windmill, bright sun, turquoise salt pans & salt pyramids
    # =========================================================================
    elif site_id == 'brine_pond':
        bg.grad_v(0, 0, 64, 30, ['#5cbdf5', '#b8e8ff'])
        # Bright Sun
        bg.circle(52, 10, 6, '#ffd93d')
        bg.circle(51, 9, 3.5, '#fff8ba')
        # Warm sandy salt-flat dikes & gleaming turquoise evaporation basins
        bg.rect(0, 29, 64, 35, '#e8cfa0')
        bg.rect(0, 29, 64, 2, '#c7a56d')
        # Left & right evaporation ponds (perspective trapezoids)
        bg.poly([(3, 34), (29, 34), (28, 59), (1, 59)], '#1a88c9')
        bg.poly([(5, 36), (27, 36), (26, 56), (4, 56)], '#33b5eb')
        bg.line(8, 41, 20, 41, '#a8f2ff', 2)
        bg.line(12, 49, 23, 49, '#a8f2ff', 1)
        bg.poly([(35, 34), (61, 34), (63, 59), (36, 59)], '#1a88c9')
        bg.poly([(37, 36), (59, 36), (60, 56), (38, 56)], '#29a8de')
        bg.line(41, 43, 54, 43, '#a8f2ff', 2)
        bg.line(44, 52, 56, 52, '#a8f2ff', 1)

        # Foreground: Classic Wooden Windmill Pump (left) + Sharp White Salt Pyramids (center & right)
        fg.poly([(11, 36), (14, 14), (18, 14), (21, 36)], '#a86b2c')
        fg.poly([(12, 36), (14, 14), (16, 14), (15, 36)], '#d9984a')
        # 4 Diagonal windmill sails (classic X!)
        for deg in (35, 125, 215, 305):
            a = math.radians(deg)
            x1, y1 = 16 + math.cos(a) * 12, 15 + math.sin(a) * 12
            fg.line(16, 15, x1, y1, '#7a4b1c', 2)
            # Sail lattice cloth offset slightly
            perp = a + math.pi / 2
            sx, sy = math.cos(perp) * 3, math.sin(perp) * 3
            fg.poly([
                (16 + math.cos(a) * 3, 15 + math.sin(a) * 3),
                (x1, y1),
                (x1 + sx, y1 + sy),
                (16 + math.cos(a) * 3 + sx, 15 + math.sin(a) * 3 + sy),
            ], '#f8f5e8')
        fg.circle(16, 15, 2.2, '#4a3016')
        # Sharp sparkling white salt cone pyramids!
        fg.poly([(24, 34), (34, 19), (44, 34)], '#d4dde6')
        fg.poly([(24, 34), (34, 19), (34, 34)], WHITE)
        fg.poly([(44, 35), (52, 24), (60, 35)], '#d4dde6')
        fg.poly([(44, 35), (52, 24), (52, 35)], WHITE)
        fg.sparkle(34, 19, 2, WHITE)

    # =========================================================================
    # 8. LITHIUM & POTASH PAN — Desert mesas, turquoise + rose salar pools & angled solar array
    # =========================================================================
    elif site_id == 'lithium_pan':
        bg.grad_v(0, 0, 64, 28, ['#f59e56', '#ffdca3'])
        # Flat-topped red desert mesas
        bg.poly([(0, 26), (4, 16), (20, 16), (25, 26)], '#b86238')
        bg.poly([(40, 26), (45, 14), (60, 14), (64, 22), (64, 26)], '#a3522c')
        # Pale salt-crust flats
        bg.rect(0, 26, 64, 38, '#f0d8c7')
        # Vivid turquoise Lithium brine pond (left)
        bg.poly([(2, 32), (30, 32), (29, 60), (2, 60)], '#149ea6')
        bg.poly([(4, 34), (28, 34), (27, 58), (4, 58)], '#36dce6')
        bg.line(8, 40, 22, 40, '#c2fcff', 2)
        bg.line(10, 50, 20, 50, '#c2fcff', 1)
        # Vivid rose-pink Potash pond (right)
        bg.poly([(34, 32), (62, 32), (62, 60), (35, 60)], '#c75284')
        bg.poly([(36, 34), (60, 34), (60, 58), (37, 58)], '#f28cb6')
        bg.line(42, 42, 54, 42, '#ffd6e8', 2)
        bg.line(40, 51, 52, 51, '#ffd6e8', 1)

        # Foreground: Angled Blue Solar Panel Array on White Pole
        fg.rect(30, 18, 4, 20, '#cfdbe8')
        fg.rect(27, 36, 10, 4, '#8fa3b8')
        fg.poly([(18, 12), (46, 10), (44, 21), (16, 22)], '#1e4ea8')
        fg.poly([(19, 13), (45, 11), (43, 20), (17, 21)], '#337ef2')
        # Solar cell grid lines
        for sx in (24, 31, 38):
            fg.line(sx, 12, sx - 1, 21, '#99d6ff', 1)
        fg.line(18, 17, 44, 15, '#99d6ff', 1)

    # =========================================================================
    # 9. HALIDE BRINE CONDENSER — Twin domed glass vats (red Bromine + purple Iodine) + dial gauge
    # =========================================================================
    elif site_id == 'halide_vat':
        bg.grad_v(0, 0, 64, 48, ['#1a2436', '#2a3a52'])
        bg.rect(0, 48, 64, 16, '#46576e')
        bg.rect(0, 48, 64, 2, '#6e829c')

        # Overhead arched copper pipe connecting both glass tanks
        fg.arc(32, 16, 16, 8, 180, 360, 4, '#c7722c', steps=36)
        fg.arc(32, 15, 16, 8, 195, 345, 2, '#ffb878', steps=28)
        # Left Domed Glass Vat: Dark Red-Orange Fuming Bromine
        fg.circle(16, 22, 9, '#9ec4d9')
        fg.rect(7, 22, 18, 28, '#9ec4d9')
        fg.circle(16, 22, 7.5, '#5c1e14')
        fg.rect(9, 22, 14, 26, '#8c2818')
        fg.rect(9, 30, 14, 18, '#d94c26')
        fg.line(11, 22, 11, 45, '#ff9e78', 2)
        fg.rect(6, 48, 20, 4, '#52657a')
        # Right Domed Glass Vat: Glowing Violet Iodine
        fg.circle(48, 22, 9, '#9ec4d9')
        fg.rect(39, 22, 18, 28, '#9ec4d9')
        fg.circle(48, 22, 7.5, '#3b1a61')
        fg.rect(41, 22, 14, 26, '#5c2999')
        fg.rect(41, 30, 14, 18, '#9a52e8')
        fg.line(43, 22, 43, 45, '#e0b8ff', 2)
        fg.rect(38, 48, 20, 4, '#52657a')
        # Center Brass Pipe Stand + Circular Dial Pressure Gauge
        fg.rect(30, 28, 4, 24, '#7a8fa6')
        fg.circle(32, 27, 7, '#d99e26')
        fg.circle(32, 27, 5, '#f8f5e8')
        fg.line(32, 27, 35, 24, '#cc2936', 1)
        fg.px(32, 27, '#182028')

    # =========================================================================
    # 10. ALKALI THERMAL WELL — Steaming geyser, red wellhead valves, hot spring & golden drum
    # =========================================================================
    elif site_id == 'alkali_well':
        bg.grad_v(0, 0, 64, 38, ['#3a2d47', '#664e6b'])
        bg.rect(0, 38, 64, 26, '#6b4f42')
        bg.rect(0, 38, 64, 2, '#8c6b5a')
        # Billowing white geothermal steam plume
        bg.circle(30, 18, 8, '#d4e8f5')
        bg.circle(25, 11, 7, '#eef7fc')
        bg.circle(35, 9, 8, WHITE)
        bg.circle(30, 24, 5, '#b8d9ed')
        # Steaming turquoise hot spring pool (left)
        bg.ellipse(13, 52, 11, 6, '#229bb0')
        bg.ellipse(13, 51, 8, 4, '#4ce0f0')
        bg.line(9, 50, 16, 50, '#d4fcff', 1)

        # Foreground: Industrial Red Geothermal Wellhead Tree with Round Yellow Handwheel Valves
        fg.draw_bevel_cylinder(25, 26, 12, 26, '#8c281c', '#cc4230', '#f57d67', '#ffc2b5')
        fg.rect(22, 48, 18, 5, '#52657a')
        # Horizontal manifold + 2 round yellow handwheels
        fg.rect(16, 33, 30, 4, '#b83828')
        fg.ring(15, 35, 5, 5, 2.5, 2.5, '#f2bd24')
        fg.ring(47, 35, 5, 5, 2.5, 2.5, '#f2bd24')
        # Golden Cesium Separator Drum on right
        fg.rrect(44, 41, 15, 16, '#c78c18', r=3)
        fg.rect(46, 43, 5, 12, '#ffe066')
        fg.line(47, 44, 47, 53, WHITE, 1)

    # =========================================================================
    # 11. SMELTER FLUE COLLECTOR — Tapered red-brick smokestack + green electrostatic spark dome
    # =========================================================================
    elif site_id == 'smelter_flue':
        bg.grad_v(0, 0, 64, 46, ['#435163', '#6b7c91'])
        bg.rect(0, 46, 64, 18, '#36414f')
        bg.rect(0, 46, 64, 2, '#57687d')
        # Curly smoke puffs rising from chimney
        bg.circle(16, 10, 5, '#cfd8e3')
        bg.circle(22, 7, 6, '#e6eef7')
        bg.circle(29, 6, 4, '#b8c6d6')

        # Tapered Red-Brick Smokestack (left)
        fg.poly([(11, 52), (14, 16), (22, 16), (25, 52)], '#9e402e')
        fg.poly([(12, 52), (15, 16), (18, 16), (17, 52)], '#c75d46')
        fg.rect(13, 15, 10, 3, '#526070')  # iron chimney crown
        for by in (22, 28, 34, 40, 46):
            fg.line(13, by, 23, by, '#6e281b', 1)
        # Angled steel flue duct connecting stack to precipitator
        fg.poly([(22, 24), (38, 28), (38, 34), (22, 30)], '#788ea6')
        fg.line(23, 25, 37, 29, '#c7d8eb', 1)
        # Green Cylindrical Electrostatic Precipitator + Glowing Cyan Tesla Spark Dome
        fg.draw_bevel_cylinder(36, 24, 20, 28, '#1d5948', '#2f8a6e', '#57c9a6', '#b8ffeb')
        fg.ellipse(46, 24, 10, 4, '#57c9a6')
        # Insulator rings & crackling electric cyan dome
        fg.rect(42, 16, 8, 7, '#cfdbe8')
        fg.circle(46, 13, 5, '#42d6f5')
        fg.circle(45, 12, 2.5, WHITE)
        # Lightning arcs!
        fg.line(38, 11, 41, 13, '#ffe066', 1)
        fg.line(54, 10, 51, 13, '#ffe066', 1)
        fg.line(46, 4, 46, 8, '#ffe066', 1)

    # =========================================================================
    # 12. RADIOGENIC EVAPORATOR — Sloped lead bunker, hazard stripes, glowing porthole + trefoil
    # =========================================================================
    elif site_id == 'radio_evaporator':
        bg.grad_v(0, 0, 64, 48, ['#1e1b2b', '#332f47'])
        bg.rect(0, 48, 64, 16, '#383d4a')
        bg.rect(0, 48, 64, 2, '#5c6478')

        # Heavy Sloped Lead-Concrete Containment Bunker
        fg.poly([(6, 52), (10, 18), (54, 18), (58, 52)], '#5b687a')
        fg.poly([(10, 18), (54, 18), (55, 24), (9, 24)], '#8ea0b5')
        # Top condenser dome with green vent glow
        fg.rrect(23, 8, 18, 10, '#6e7d91', r=3)
        fg.rect(28, 11, 8, 4, '#4ee882')
        fg.rect(30, 12, 4, 2, WHITE)
        # Diagonal Yellow/Black Hazard Stripe Strip at base
        fg.rect(8, 44, 48, 6, '#f2c724')
        for sx in range(8, 56, 8):
            fg.poly([(sx, 50), (sx + 4, 44), (sx + 7, 44), (sx + 3, 50)], '#182028')
        # Thick Bolted Circular Porthole glowing Radium Magenta/Pink
        fg.circle(26, 33, 9, '#3a4654')
        fg.circle(26, 33, 7, '#a8225e')
        fg.circle(26, 33, 5, '#ff5c99')
        fg.circle(25, 32, 2.5, '#ffe0ee')
        # Crisp Trefoil Warning Badge on right wall
        fg.trefoil(45, 33, 6.5, '#182028', '#ffe047')

    # =========================================================================
    # 13. AIR-LIQUEFACTION TOWER — Silvery domed cryo column, cooling fins, neon rings, turbine fans
    # =========================================================================
    elif site_id == 'air_tower':
        bg.grad_v(0, 0, 64, 52, ['#263963', '#4e6da8'])
        bg.rect(0, 52, 64, 12, '#57687d')
        bg.rect(0, 52, 64, 2, '#8fa3b8')
        # Crisp puffy clouds
        bg.ellipse(10, 12, 7, 3, '#dff2ff')
        bg.ellipse(54, 16, 8, 3, '#dff2ff')

        # Tall Rounded-Top Silvery Cryogenic Distillation Tower
        fg.circle(32, 13, 10, '#a3bad1')
        fg.circle(30, 11, 6, '#e8f5ff')
        fg.draw_bevel_cylinder(22, 13, 20, 41, '#61768f', '#a3bad1', '#e3f2ff', WHITE)
        # Top antenna beacon
        fg.rect(31, 2, 2, 4, '#cfdbe8')
        fg.circle(32, 2, 2, '#5ceeff')
        # Glowing Neon/Argon Separation Rings wrapping column
        fg.rrect(19, 20, 26, 5, '#8c5cf5', r=2)
        fg.rect(21, 21, 22, 2, '#dfc7ff')
        fg.rrect(19, 34, 26, 5, '#26bdd9', r=2)
        fg.rect(21, 35, 22, 2, '#b8f7ff')
        # Side Circular Air Intake Turbines (left & right)
        for tx in (13, 51):
            fg.circle(tx, 29, 7, '#5a6e85')
            fg.circle(tx, 29, 5, '#1d2d40')
            fg.line(tx - 4, 29, tx + 4, 29, '#8cf2ff', 1)
            fg.line(tx, 25, tx, 33, '#8cf2ff', 1)
            fg.circle(tx, 29, 1.8, WHITE)

    # =========================================================================
    # 14. HEAVY NOBLE-GAS STILL — Twin spherical Dewar cryo tanks + glowing Xenon plasma arc bridge
    # =========================================================================
    elif site_id == 'noble_still':
        bg.grad_v(0, 0, 64, 50, ['#151730', '#272c54'])
        bg.rect(0, 50, 64, 14, '#38405c')
        bg.rect(0, 50, 64, 2, '#626f96')
        bg.radial_glow(32, 16, 18, '#6e47d9')

        # Tripod steel legs under twin spherical Dewar tanks
        for cx in (16, 48):
            fg.line(cx - 6, 44, cx - 9, 54, '#6e8199', 2)
            fg.line(cx + 6, 44, cx + 9, 54, '#6e8199', 2)
            fg.line(cx, 46, cx, 54, '#4a5a6e', 2)
            # True Spherical Silvery Dewar Tank
            fg.circle(cx, 37, 11, '#5e738c')
            fg.circle(cx - 1, 36, 9.5, '#9cb4cf')
            fg.circle(cx - 3, 33, 5, '#e8f5ff')
            fg.circle(cx - 4, 32, 2, WHITE)
            # Vertical glass feed column rising from tank
            fg.rect(cx - 2, 18, 4, 10, '#62d4ff')
            fg.rect(cx - 1, 18, 1, 10, WHITE)
        # Overhead Glowing Xenon/Krypton Glass Discharge Tube with Brass Electrodes
        fg.rrect(12, 11, 8, 10, '#c78c1e', r=2)
        fg.rrect(44, 11, 8, 10, '#c78c1e', r=2)
        fg.rect(20, 12, 24, 8, '#5a36c9')
        fg.rect(20, 14, 24, 4, '#c49eff')
        fg.line(21, 16, 43, 16, WHITE, 2)
        fg.sparkle(32, 16, 4, '#a6e8ff')

    # =========================================================================
    # 15. TITANIUM-TUNGSTEN BORE — Deep derrick tower + conical spiral drill bit plunging into magma
    # =========================================================================
    elif site_id == 'titanium_bore':
        bg.grad_v(0, 0, 64, 44, ['#2e1f1c', '#4d3129'])
        # Basalt crust + glowing magma chamber below
        bg.rect(0, 42, 64, 22, '#992416')
        bg.dither_rect(0, 46, 64, 18, '#d94d1e', '#ff8c24', 0.45)
        bg.ellipse(14, 56, 9, 3, '#ffe066')
        bg.ellipse(50, 54, 8, 3, '#ffe066')

        # Heavy Yellow Industrial Derrick Frame
        fg.poly([(14, 42), (20, 6), (44, 6), (50, 42), (45, 42), (40, 12), (24, 12), (19, 42)], '#d9981c')
        fg.rect(18, 6, 28, 5, '#ffe066')
        # Steel rotary drive motor block
        fg.rrect(19, 14, 26, 12, '#5a6d82', r=2)
        fg.rect(21, 16, 8, 8, '#9fb4cc')
        fg.rect(31, 17, 10, 6, '#ffd93d')
        # True Conical Spiral Tungsten Auger Drill Bit!
        fg.poly([(22, 26), (42, 26), (32, 57)], '#8fa3b8')
        fg.poly([(23, 26), (32, 26), (32, 57)], '#e6f0fa')
        # Diagonal spiral cutting flutes across cone
        for y0, hw in ((29, 9), (35, 7), (41, 5), (47, 3)):
            fg.line(32 - hw, y0, 32 + hw, y0 + 3, '#2e3a47', 2)
            fg.line(32 - hw + 1, y0 + 1, 32 + hw - 1, y0 + 4, WHITE, 1)
        # White-hot sparks at magma drill tip!
        fg.sparkle(32, 56, 4, '#ffe066')
        fg.px(25, 51, '#ffe066')
        fg.px(39, 50, WHITE)

    # =========================================================================
    # 16. REFRACTORY CORE DRILL — Twin brass hydraulic rams + ceramic heat-shield bell + plasma lance
    # =========================================================================
    elif site_id == 'refractory_drill':
        bg.grad_v(0, 0, 64, 46, ['#261c1a', '#422c26'])
        bg.rect(0, 46, 64, 18, '#8c2b16')
        bg.dither_rect(0, 50, 64, 14, '#cc471e', '#ff8524', 0.5)

        # Twin Brass Hydraulic Piston Cylinders (left & right)
        for px in (9, 45):
            fg.draw_bevel_cylinder(px, 8, 10, 26, '#7a5214', '#c78c24', '#f7ca63', WHITE)
            fg.rect(px + 3, 34, 4, 12, '#cfdbe8')
            fg.rect(px + 1, 44, 8, 4, '#52657a')
        # Cross steel gantry beam
        fg.rect(18, 12, 28, 7, '#697d94')
        fg.rect(18, 12, 28, 2, '#b8cce0')
        # Domed White Ceramic Refractory Heat-Shield Bell
        fg.circle(32, 30, 11, '#bfb5a8')
        fg.circle(30, 28, 8, '#f5efe6')
        fg.poly([(20, 30), (44, 30), (46, 42), (18, 42)], '#e6ddd1')
        fg.poly([(22, 30), (31, 30), (30, 42), (20, 42)], WHITE)
        fg.rect(18, 39, 28, 3, '#a89c8e')
        # Blinding White-Gold Plasma Core Piercer Jet
        fg.poly([(27, 42), (37, 42), (34, 60), (30, 60)], '#ffae24')
        fg.poly([(29, 42), (35, 42), (33, 59), (31, 59)], '#fff280')
        fg.rect(31, 42, 2, 16, WHITE)
        fg.sparkle(32, 57, 4, WHITE)

    # =========================================================================
    # 17. GOLD & PLATINUM RIG — Ornate gilded hoist arch, gold-filled bucket, stacked 3D bullion bars
    # =========================================================================
    elif site_id == 'noble_metal_rig':
        bg.grad_v(0, 0, 64, 44, ['#211c17', '#382f24'])
        bg.rect(0, 44, 64, 20, '#4a3d2d')
        bg.rect(0, 44, 64, 2, '#735f46')

        # Ornate Gilded Hoist Arch
        fg.circle(32, 20, 18, '#b57e0e')
        fg.rect(14, 20, 36, 26, '#b57e0e')
        fg.circle(32, 20, 16, '#f2be29')
        fg.rect(16, 20, 32, 26, '#f2be29')
        fg.circle(32, 20, 12, '#14110e')
        fg.rect(20, 20, 24, 26, '#14110e')
        # Cable & Bucket brimming with Gold Nuggets
        fg.line(32, 8, 32, 24, '#e6eef7', 2)
        fg.poly([(23, 27), (41, 27), (38, 39), (26, 39)], '#5c6c80')
        fg.rect(24, 27, 16, 3, '#a6bad1')
        fg.poly([(24, 27), (28, 21), (34, 20), (39, 24), (40, 27)], '#ffd43b')
        fg.circle(31, 23, 2.5, '#fff7b0')
        # Crisp 3D Gold (left) & Platinum (right) Bullion Bars in front!
        fg.draw_iso_ingot(15, 53, 18, 9, '#9e6809', '#e5a81c', '#ffe452', WHITE)
        fg.draw_iso_ingot(49, 53, 18, 9, '#5e7085', '#a8bdd4', '#e8f4ff', WHITE)
        fg.sparkle(15, 47, 3, '#fff7b0')
        fg.sparkle(49, 47, 3, WHITE)

    # =========================================================================
    # 18. OSMIUM-IRIDIUM SINKER — Heavy riveted blue-steel diving caisson + twin brass winches
    # =========================================================================
    elif site_id == 'osmium_sink':
        bg.grad_v(0, 0, 64, 42, ['#141d2b', '#22334a'])
        bg.rect(0, 42, 64, 22, '#28394f')
        bg.dither_rect(0, 42, 64, 6, '#395270', '#28394f', 0.5)

        # Overhead hoist cable + shackle lowering the heavy caisson
        fg.line(32, 0, 32, 7, '#cfdbe8', 2)
        fg.ring(32, 8, 4, 4, 2, 2, '#9eb2c9')
        # Twin Brass Winch Drums & Cables on sides
        for wx, cx_cable in ((8, 13), (56, 51)):
            fg.rrect(wx - 5, 30, 10, 18, '#a87d24', r=2)
            fg.rect(wx - 3, 32, 4, 14, '#f0c44d')
            fg.line(cx_cable, 36, cx_cable + (5 if wx < 32 else -5), 24, '#cfdbe8', 2)
        # Heavy Riveted Diving-Bell Caisson Body
        fg.circle(32, 20, 15, '#4c6078')
        fg.circle(30, 18, 11, '#7c96b5')
        fg.rrect(17, 18, 30, 34, '#4c6078', r=3)
        fg.rect(19, 20, 11, 30, '#7c96b5')
        # Corner Steel Bolts
        for bx, by in ((20, 21), (44, 21), (20, 48), (44, 48)):
            fg.circle(bx, by, 1.5, '#e3eef7')
        # Round Luminous Blue-Silver Osmium Core Viewport
        fg.circle(32, 34, 9.5, '#2b3847')
        fg.circle(32, 34, 7.5, '#2b6cb0')
        fg.circle(31, 33, 5.2, '#6ec6ff')
        fg.circle(29, 31, 2.5, WHITE)

    # =========================================================================
    # 19. LIGHT RARE-EARTH AUGER — Tilted cylindrical rotating trommel sieve + lavender ore hopper
    # =========================================================================
    elif site_id == 'rare_earth_1':
        bg.grad_v(0, 0, 64, 44, ['#2e2238', '#4c3859'])
        bg.rect(0, 44, 64, 20, '#6e5744')
        bg.rect(0, 44, 64, 2, '#96795f')

        # Steel support legs
        fg.line(14, 34, 10, 56, '#5c6c80', 3)
        fg.line(50, 38, 54, 56, '#5c6c80', 3)
        # Tilted Cylindrical Rotating Trommel Sieve Drum!
        fg.poly([(10, 16), (52, 22), (50, 39), (8, 33)], '#8fa3b8')
        fg.poly([(10, 16), (52, 22), (51, 27), (9, 21)], '#dce8f5')
        # Circular open end of drum (left)
        fg.ellipse(10, 25, 4, 9, '#2b3645')
        fg.ellipse(51, 30, 4, 9, '#5a6b80')
        # Perforated screen slots along cylinder
        for sx in (18, 26, 34, 42):
            sy = 24 + int((sx - 18) * 0.14)
            fg.rect(sx, sy, 3, 7, '#222c38')
        # Glowing Lavender Rare-Earth Collection Hopper Below
        fg.poly([(20, 40), (44, 40), (39, 55), (25, 55)], '#5c6c80')
        fg.poly([(22, 41), (42, 41), (38, 49), (26, 49)], '#c752b8')
        fg.poly([(25, 41), (38, 41), (35, 45), (28, 45)], '#ffadfa')
        # Falling glowing sand grains
        for dx, dy in ((27, 36), (32, 38), (36, 37)):
            fg.px(dx, dy, '#ffe066')

    # =========================================================================
    # 20. MAGNET-ORE EXTRACTOR — Giant classic curved red horseshoe electromagnet + lightning + floating ore
    # =========================================================================
    elif site_id == 'rare_earth_2':
        bg.grad_v(0, 0, 64, 48, ['#1a162e', '#2d264d'])
        bg.rect(0, 48, 64, 16, '#3b3357')
        bg.radial_glow(32, 42, 18, '#4a2b7a')

        # True Curved Red Horseshoe Electromagnet!
        fg.arc(32, 24, 16, 16, 180, 360, 10, '#cc243d', steps=48)
        fg.arc(32, 23, 16, 16, 195, 345, 4, '#ff6e85', steps=36)
        # Straight vertical legs of horseshoe
        fg.rect(11, 24, 10, 12, '#cc243d')
        fg.rect(12, 24, 3, 12, '#ff6e85')
        fg.rect(43, 24, 10, 12, '#cc243d')
        fg.rect(44, 24, 3, 12, '#ff6e85')
        # Gleaming Silver Magnetic Pole Tips
        fg.rect(11, 34, 10, 7, '#b8cce0')
        fg.rect(12, 35, 4, 5, WHITE)
        fg.rect(43, 34, 10, 7, '#b8cce0')
        fg.rect(44, 35, 4, 5, WHITE)
        # Electric Cyan-Magenta Magnetic Flux Lightning Arcs
        fg.line(16, 42, 24, 46, '#5ceeff', 2)
        fg.line(24, 46, 32, 43, '#5ceeff', 2)
        fg.line(32, 43, 40, 46, '#5ceeff', 2)
        fg.line(40, 46, 48, 42, '#5ceeff', 2)
        # Levitating Faceted Purple Neodymium Ore Chunk!
        fg.poly([(32, 45), (39, 51), (35, 58), (29, 58), (25, 51)], '#9e47e8')
        fg.poly([(32, 45), (36, 51), (32, 54), (27, 51)], '#e6b8ff')
        fg.sparkle(32, 49, 2, WHITE)

    # =========================================================================
    # 21. PHOSPHOR-EARTH RIG — Triangular optical glass prism + 3 vivid glowing RGB phosphor chambers
    # =========================================================================
    elif site_id == 'rare_earth_3':
        bg.grad_v(0, 0, 64, 50, ['#171526', '#282540'])
        bg.rect(0, 50, 64, 14, '#34324f')

        # Main Industrial Optical Sorting Console
        fg.rrect(8, 22, 48, 32, '#5e6e85', r=3)
        fg.rect(10, 24, 44, 4, '#9eb2cc')
        # Triangular Glass Prism perched on top splitting light into R, G, B!
        fg.poly([(32, 5), (43, 22), (21, 22)], '#a6d8f5')
        fg.poly([(32, 7), (37, 21), (24, 21)], '#e8f7ff')
        fg.line(32, 6, 23, 21, WHITE, 1)
        # Incoming white light beam + emerging RGB spectrum rays into the 3 vials!
        fg.line(8, 13, 27, 13, WHITE, 2)
        fg.line(30, 22, 19, 29, '#ff4769', 2)
        fg.line(32, 22, 32, 29, '#38eb70', 2)
        fg.line(34, 22, 45, 29, '#47a8ff', 2)
        # 3 Tall Rounded Glowing RGB Phosphor Vials (Eu Red, Tb Green, Dy Blue)
        for vx, dark, mid, hi in (
            (15, '#a81936', '#ff3d61', '#ffc2cf'),
            (28, '#178a3b', '#38eb70', '#c7ffda'),
            (41, '#1b5cc7', '#47a8ff', '#cce8ff'),
        ):
            fg.rrect(vx, 29, 9, 20, '#182028', r=3)
            fg.rrect(vx + 1, 30, 7, 18, dark, r=2)
            fg.rect(vx + 2, 31, 5, 16, mid)
            fg.rect(vx + 3, 32, 2, 13, hi)
        fg.sparkle(32, 13, 3, WHITE)

    # =========================================================================
    # 22. HEAVY LANTHANIDE DRILL — Triple tall bubbling glass ion-exchange columns on brass manifold
    # =========================================================================
    elif site_id == 'rare_earth_4':
        bg.grad_v(0, 0, 64, 48, ['#1c1326', '#332245'])
        bg.rect(0, 48, 64, 16, '#423054')

        # Heavy Steel & Brass Base Manifold with Dial
        fg.rrect(6, 44, 52, 10, '#62758c', r=2)
        fg.rect(8, 45, 48, 3, '#a6bad1')
        # 3 Tall Cylindrical Glass Columns with Violet/Magenta/Amethyst Liquids + Bubbles
        for cx, dark, mid, hi in (
            (14, '#6b2280', '#a83dc9', '#f2b8ff'),
            (32, '#8c1f6e', '#e04fb8', '#ffc7f0'),
            (50, '#4c1e8c', '#8247e0', '#d4b8ff'),
        ):
            fg.rrect(cx - 6, 10, 12, 35, '#9ec4d9', r=4)
            fg.rrect(cx - 4, 12, 8, 32, dark, r=2)
            fg.rect(cx - 4, 18, 8, 26, mid)
            fg.rect(cx - 3, 14, 2, 28, hi)
            # Bubbles inside glass
            fg.circle(cx + 1, 24, 1.5, WHITE)
            fg.circle(cx - 1, 33, 1.5, hi)
            # Brass cap on top
            fg.rrect(cx - 5, 7, 10, 4, '#d99e26', r=1)
        fg.circle(32, 49, 3, '#ffe066')

    # =========================================================================
    # 23. DEEP ACTINIDE BOREHOLE — Rounded concrete reactor dome + glowing green Uranium cask + trefoil
    # =========================================================================
    elif site_id == 'actinide_shaft':
        bg.grad_v(0, 0, 64, 46, ['#222933', '#394554'])
        bg.rect(0, 46, 64, 18, '#46505e')
        bg.radial_glow(32, 36, 20, '#228c3e')

        # True Semicircular Concrete Containment Dome!
        fg.circle(32, 28, 22, '#738294')
        fg.circle(29, 25, 17, '#a8b8cc')
        fg.rect(10, 28, 44, 22, '#738294')
        fg.rect(12, 28, 14, 22, '#9eb0c4')
        # Caution stripes along lower walls
        fg.rect(10, 45, 44, 5, '#f2c724')
        for sx in range(10, 54, 8):
            fg.rect(sx, 45, 4, 5, '#182028')
        # Arched Vault Doorway framing Glowing Emerald Uranium Core Cask
        fg.circle(32, 31, 10, '#18221e')
        fg.rect(22, 31, 20, 19, '#18221e')
        fg.rrect(27, 29, 10, 17, '#1da843', r=2)
        fg.rect(29, 31, 6, 13, '#57f582')
        fg.rect(30, 32, 3, 11, '#d9ffe3')
        # Trefoil above doorway
        fg.trefoil(32, 16, 5.5, '#182028', '#ffe047')

    # =========================================================================
    # 24. ISOTOPE BREEDER REACTOR — Nuclear reactor vessel + brass control rods + electric blue Cherenkov glow
    # =========================================================================
    elif site_id == 'isotope_breeder':
        bg.grad_v(0, 0, 64, 50, ['#101a2b', '#1c2f4a'])
        bg.rect(0, 50, 64, 14, '#2a3c54')
        bg.radial_glow(32, 34, 22, '#146ee0')

        # 3 Vertical Brass Control Rod Drive Shafts plunging from top
        for rx in (22, 32, 42):
            fg.rect(rx - 2, 4, 4, 18, '#b88318')
            fg.rect(rx - 1, 4, 2, 18, '#ffe066')
            fg.circle(rx, 4, 2.5, '#ffd93d')
        # Cylindrical Steel Pressure Reactor Vessel
        fg.rrect(12, 16, 40, 36, '#526880', r=6)
        fg.rect(15, 19, 10, 30, '#8ca4bf')
        # Rounded Heavy-Water Window with Vivid Blue Cherenkov Radiation Core!
        fg.circle(32, 35, 12, '#142030')
        fg.circle(32, 35, 10, '#126de0')
        fg.circle(32, 35, 7, '#47c4ff')
        fg.circle(32, 35, 4, '#ccf4ff')
        fg.circle(31, 34, 2, WHITE)
        # Submerged fuel rods silhouetted in Cherenkov pool
        for fx in (27, 32, 37):
            fg.line(fx, 27, fx, 43, '#10448a', 1)

    # =========================================================================
    # 25. TRANSURANIC CYCLOTRON — True circular crimson cyclotron torus + 4 brass magnets + mint beam
    # =========================================================================
    elif site_id == 'transuranic_ring':
        bg.grad_v(0, 0, 64, 64, ['#161829', '#242947'])
        bg.radial_glow(32, 32, 26, '#3b1c47')

        # True Circular Crimson Cyclotron Ring!
        fg.ring(32, 32, 26, 26, 15, 15, '#b81d48')
        fg.ring(32, 32, 24, 24, 17, 17, '#e8436e')
        fg.arc(32, 32, 22, 22, 190, 290, 2, '#ff9eb8', steps=30)
        # 4 Brass Quadrupole Focusing Magnets at diagonals
        for deg in (45, 135, 225, 315):
            mx = 32 + math.cos(math.radians(deg)) * 20
            my = 32 + math.sin(math.radians(deg)) * 20
            fg.circle(mx, my, 4.5, '#d99e1e')
            fg.circle(mx - 1, my - 1, 2, '#fff08a')
        # Swirling Mint-Cyan Ion Beam Orbit Ring inside vacuum chamber
        fg.ring(32, 32, 13, 13, 9.5, 9.5, '#2fd6a3')
        fg.ring(32, 32, 11.8, 11.8, 10.6, 10.6, '#b8ffea')
        # Bright center collision core
        fg.circle(32, 32, 5.5, '#5ceeff')
        fg.circle(32, 32, 3, WHITE)
        fg.sparkle(32, 32, 6, WHITE)

    # =========================================================================
    # 26. HEAVY ACTINIDE COLLIDER — True Figure-8 intersecting circular rings + blazing collision star
    # =========================================================================
    elif site_id == 'fermium_collider':
        bg.grad_v(0, 0, 64, 64, ['#151226', '#261f42'])
        bg.radial_glow(32, 32, 20, '#6e3d1a')

        # Left Crimson Ring + Right Cobalt Blue Ring intersecting cleanly at center!
        fg.ring(19, 32, 15, 15, 9.5, 9.5, '#c7225c')
        fg.ring(19, 32, 13.5, 13.5, 11, 11, '#ff6b9e')
        fg.ring(45, 32, 15, 15, 9.5, 9.5, '#2462bf')
        fg.ring(45, 32, 13.5, 13.5, 11, 11, '#6ec6ff')
        # Bright glowing particle arcs entering collision
        fg.arc(19, 32, 12, 12, -50, 50, 2, '#ffe066', steps=20)
        fg.arc(45, 32, 12, 12, 130, 230, 2, '#5ceeff', steps=20)
        # Blazing 8-point collision starburst at center (32, 32)
        fg.circle(32, 32, 7.5, '#ffae24')
        fg.sparkle(32, 32, 10, '#ffe066')
        for dx, dy in ((5, 5), (-5, 5), (5, -5), (-5, -5)):
            fg.line(32, 32, 32 + dx, 32 + dy, '#ff85b3', 1)
        fg.circle(32, 32, 4, WHITE)

    # =========================================================================
    # 27. RUTHERFORDIUM BEAMLINE — Perspective circular superconducting RF tunnel + blazing beam
    # =========================================================================
    elif site_id == 'transactinide_1':
        bg.grad_v(0, 0, 64, 64, ['#111626', '#1e2540'])
        bg.radial_glow(32, 32, 24, '#245d78')

        # Concentric Perspective Circular Superconducting RF Accelerator Cavities
        for r, col_out, col_in in (
            (27, '#5c266e', '#9947b5'),
            (20, '#8c225e', '#d64f9c'),
            (13, '#227a99', '#5ceeff'),
        ):
            fg.ring(32, 32, r, r, r - 4, r - 4, col_out)
            fg.arc(32, 32, r - 1.5, r - 1.5, 190, 310, 1.5, col_in, steps=24)
        # 4 Gold Superconducting RF Cavity Coils around outer ring
        for deg in (0, 90, 180, 270):
            cx = 32 + math.cos(math.radians(deg)) * 25
            cy = 32 + math.sin(math.radians(deg)) * 25
            fg.circle(cx, cy, 3.8, '#e8b024')
            fg.circle(cx - 1, cy - 1, 1.5, '#fff5a6')
        # Blazing Ion Beam firing straight through center
        fg.line(2, 32, 62, 32, '#47dcff', 4)
        fg.line(2, 32, 62, 32, WHITE, 2)
        fg.circle(32, 32, 6, '#70f2ff')
        fg.circle(32, 32, 3.2, WHITE)

    # =========================================================================
    # 28. HASSIUM SYNCHROTRON — Octagonal golden-dipole storage ring + tangential laser beamlines
    # =========================================================================
    elif site_id == 'transactinide_2':
        bg.grad_v(0, 0, 64, 64, ['#151429', '#252245'])
        bg.radial_glow(32, 32, 22, '#631747')

        # Tangential Synchrotron Light Beamlines shooting off top & bottom
        fg.line(32, 12, 62, 12, '#ff66a3', 3)
        fg.line(32, 12, 62, 12, '#ffd6e8', 1)
        fg.line(2, 52, 32, 52, '#5ceeff', 3)
        fg.line(2, 52, 32, 52, '#d9f9ff', 1)
        # True Octagonal Storage Ring (outer & inner octagons)
        oct_out = [(32 + math.cos(math.radians(22.5 + i * 45)) * 23,
                    32 + math.sin(math.radians(22.5 + i * 45)) * 23) for i in range(8)]
        oct_in = [(32 + math.cos(math.radians(22.5 + i * 45)) * 15,
                   32 + math.sin(math.radians(22.5 + i * 45)) * 15) for i in range(8)]
        fg.poly(oct_out, '#991b60')
        fg.poly(oct_in, '#1c1a33')
        # 4 Golden Bending Dipole Magnets on cardinal sides
        fg.rrect(25, 8, 14, 7, '#f2be29', r=2)
        fg.rrect(25, 49, 14, 7, '#f2be29', r=2)
        fg.rrect(8, 25, 7, 14, '#f2be29', r=2)
        fg.rrect(49, 25, 7, 14, '#f2be29', r=2)
        # Luminous Orbit & Core
        fg.ring(32, 32, 11, 11, 8.5, 8.5, '#ff5c99')
        fg.circle(32, 32, 4.5, WHITE)

    # =========================================================================
    # 29. SUPERHEAVY ION FORGE — Opposing plasma cannons firing onto spinning golden target foil
    # =========================================================================
    elif site_id == 'superheavy_1':
        bg.grad_v(0, 0, 64, 64, ['#171126', '#2a1d42'])
        bg.radial_glow(32, 32, 22, '#7a1954')

        # Left & Right Tapered Plasma Cannon Injectors
        fg.poly([(2, 22), (16, 25), (16, 39), (2, 42)], '#6b3299')
        fg.poly([(3, 24), (15, 26), (15, 30), (3, 29)], '#b87dff')
        fg.rect(16, 27, 4, 10, '#cfdbe8')
        fg.poly([(62, 22), (48, 25), (48, 39), (62, 42)], '#6b3299')
        fg.poly([(61, 24), (49, 26), (49, 30), (61, 29)], '#b87dff')
        fg.rect(44, 27, 4, 10, '#cfdbe8')
        # Spinning Vertical Golden Target Foil Disc (true narrow ellipse!)
        fg.ellipse(32, 32, 5.5, 23, '#c78c14')
        fg.ellipse(31, 32, 3.8, 21, '#ffd947')
        fg.ellipse(30, 28, 1.8, 14, '#fff8c4')
        # Opposing Emerald-Mint Plasma Beams slamming into target disc
        fg.line(19, 32, 45, 32, '#2fd6a3', 5)
        fg.line(19, 32, 45, 32, WHITE, 2)
        # Central Magenta Fusion Flash
        fg.circle(32, 32, 7.5, '#ff4788')
        fg.sparkle(32, 32, 9, '#ffe066')
        fg.circle(32, 32, 3.5, WHITE)

    # =========================================================================
    # 30. ISLAND-OF-STABILITY RING — Concentric prismatic triple-ring collider in starfield
    # =========================================================================
    elif site_id == 'superheavy_2':
        bg.grad_v(0, 0, 64, 64, ['#0d0b1f', '#1c153b'])
        bg.radial_glow(32, 32, 28, '#4a1c75')
        for sx, sy, sc in ((7, 8, '#ffe066'), (55, 10, '#5ceeff'), (9, 55, '#ff70c2'), (54, 53, '#62f598')):
            bg.sparkle(sx, sy, 2, sc)

        # Cardinal Superconducting Energy Conduits
        fg.rect(30, 2, 4, 60, '#42c8f5')
        fg.rect(2, 30, 60, 4, '#ffd947')
        # Concentric Circular Prismatic Triple Rings (Violet -> Gold -> Mint-Cyan)
        fg.ring(32, 32, 26, 26, 21, 21, '#7b2cbf')
        fg.arc(32, 32, 23.5, 23.5, 190, 310, 2, '#d49eff', steps=28)
        fg.ring(32, 32, 18.5, 18.5, 14.5, 14.5, '#e8b024')
        fg.arc(32, 32, 16.5, 16.5, 190, 310, 1.5, '#fff5a6', steps=24)
        fg.ring(32, 32, 12, 12, 8.5, 8.5, '#2fd6a3')
        # Radiant Island-of-Stability Diamond-Star Core!
        fg.poly([(32, 23), (41, 32), (32, 41), (23, 32)], '#ff4d94')
        fg.poly([(32, 26), (38, 32), (32, 38), (26, 32)], WHITE)
        fg.sparkle(32, 32, 8, WHITE)

    return compose_scene(bg, fg, OUTLINE_DARK, add_shadow=False).img


def main():
    os.makedirs('public/sprites', exist_ok=True)
    cols, rows = 6, 5
    sheet = Image.new('RGBA', (cols * 64, rows * 64), (0, 0, 0, 0))

    # Also create a 2x-scaled labeled preview contact sheet for visual QA!
    pad_x, pad_y = 148, 158
    preview = Image.new('RGBA', (cols * pad_x + 12, rows * pad_y + 12), (24, 32, 44, 255))
    pdraw = ImageDraw.Draw(preview)

    for idx, site_id in enumerate(SITE_IDS):
        c, r = idx % cols, idx // cols
        sprite = draw_rig(site_id)
        sheet.paste(sprite, (c * 64, r * 64))

        big = sprite.resize((128, 128), Image.Resampling.NEAREST)
        px, py = 12 + c * pad_x, 12 + r * pad_y
        preview.paste(big, (px, py))
        pdraw.rectangle([px - 1, py - 1, px + 128, py + 128], outline=(230, 215, 160, 255))
        pdraw.text((px + 2, py + 132), f'{idx + 1}. {site_id}', fill=(245, 242, 230, 255))

    sheet.save('public/sprites/rigs-sheet.png', optimize=True)
    scratch_dir = '/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/7b15543c-6e47-4b34-94f2-f90f2b910e47/scratch'
    os.makedirs(scratch_dir, exist_ok=True)
    preview_path = os.path.join(scratch_dir, 'rigs_preview.png')
    preview.save(preview_path)
    print(f'Generated rigs-sheet.png ({os.path.getsize("public/sprites/rigs-sheet.png")} bytes) and {preview_path}')


if __name__ == '__main__':
    main()
