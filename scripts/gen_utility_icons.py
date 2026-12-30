"""Generate crisp 64x64 pixel-art icons for all 8 Grid & Utility upgrades."""
import math
import os
from PIL import Image, ImageDraw
from px_lib import PixelCanvas, compose_scene, OUTLINE_DARK, WHITE

UTILITY_IDS = [
    'generators',
    'geothermal_plants',
    'fission_reactors',
    'fusion_reactors',
    'transmission',
    'drills',
    'cryo',
    'liquid_helium_chiller',
    'magnetic_heat_sink',
    'spectrometer',
]


def draw_utility(uid: str) -> Image.Image:
    bg = PixelCanvas(64, 64)
    fg = PixelCanvas(64, 64)

    if uid == 'generators':
        # Solar & Steam Generators: Sunny sky, tilted blue solar array + brass steam dynamo
        bg.grad_v(0, 0, 64, 42, ['#52b4f2', '#b8e8ff'])
        bg.circle(52, 11, 6, '#ffe047')
        bg.circle(51, 10, 3.5, '#fff9c4')
        bg.rect(0, 42, 64, 22, '#4ba347')
        bg.rect(0, 42, 64, 2, '#7ce075')
        # Angled blue solar panel mounted on steel mast
        fg.rect(24, 34, 5, 18, '#697c91')
        fg.rect(18, 49, 17, 4, '#52657a')
        fg.poly([(8, 18), (44, 14), (41, 35), (6, 37)], '#1c4da6')
        fg.poly([(10, 20), (42, 16), (39, 33), (8, 35)], '#2e7df2')
        for sx in (16, 25, 34):
            fg.line(sx, 18, sx - 2, 34, '#99dcff', 1)
        fg.line(9, 27, 40, 24, '#99dcff', 1)
        # Compact brass steam boiler drum on right
        fg.rrect(44, 32, 14, 20, '#b57b24', r=3)
        fg.rect(46, 34, 4, 16, '#f5c763')
        fg.circle(51, 24, 4, '#eef7fc')
        fg.circle(54, 19, 3, WHITE)

    elif uid == 'geothermal_plants':
        # Geothermal & Molten-Salt Plants: Glowing orange magma pipes + steaming heat exchanger
        bg.grad_v(0, 0, 64, 44, ['#2e1d26', '#54333b'])
        bg.rect(0, 44, 64, 20, '#6e2e1d')
        bg.dither_rect(0, 49, 64, 15, '#c7471e', '#ff8524', 0.45)
        bg.circle(44, 12, 6, '#e6f2fa')
        bg.circle(50, 8, 5, WHITE)
        # Glowing molten-salt U-pipe descending into crust
        fg.rect(11, 34, 8, 22, '#ff6e24')
        fg.rect(13, 34, 3, 22, '#ffe066')
        fg.rect(18, 34, 14, 6, '#ff8524')
        fg.rect(18, 35, 14, 2, '#fff08a')
        # Main industrial turbine hall + steaming stack
        fg.rrect(26, 24, 28, 26, '#5c6d82', r=3)
        fg.rect(28, 26, 10, 22, '#8fa6bf')
        fg.poly([(39, 24), (41, 14), (47, 14), (49, 24)], '#7a8ea6')
        # Glowing molten-salt window gauge
        fg.rrect(32, 31, 16, 12, '#182028', r=2)
        fg.rect(34, 33, 12, 8, '#e8521e')
        fg.rect(36, 35, 8, 4, '#ffe066')
        fg.rect(38, 36, 4, 2, WHITE)

    elif uid == 'fission_reactors':
        # Nuclear Fission Reactors: Twin curved hyperbolic cooling towers + glowing emerald reactor dome!
        bg.grad_v(0, 0, 64, 48, ['#1c2738', '#334863'])
        bg.rect(0, 48, 64, 16, '#465261')
        bg.radial_glow(32, 40, 20, '#1e8a3b')
        # Steam plumes above cooling towers
        bg.circle(16, 10, 6, '#dce8f5')
        bg.circle(21, 7, 5, WHITE)
        bg.circle(48, 10, 6, '#dce8f5')
        bg.circle(53, 7, 5, WHITE)
        # Left & Right Classic Curved Hyperbolic Cooling Towers!
        for cx in (16, 48):
            fg.poly([
                (cx - 10, 50), (cx - 7, 32), (cx - 8, 18),
                (cx + 8, 18), (cx + 7, 32), (cx + 10, 50),
            ], '#7d8fa3')
            fg.poly([
                (cx - 9, 50), (cx - 6, 32), (cx - 7, 18),
                (cx - 1, 18), (cx - 2, 32), (cx - 2, 50),
            ], '#bfd0e3')
            fg.ellipse(cx, 18, 8, 2.5, '#4c5c6e')
        # Center Concrete Containment Dome with Glowing Emerald Core & Trefoil!
        fg.circle(32, 34, 13, '#697a8f')
        fg.circle(30, 32, 9.5, '#9eb2c9')
        fg.rect(19, 34, 26, 18, '#697a8f')
        fg.rrect(26, 38, 12, 13, '#179c3c', r=2)
        fg.rect(28, 40, 8, 9, '#57f582')
        fg.rect(30, 41, 3, 7, '#d9ffe3')
        fg.trefoil(32, 27, 5.5, '#182028', '#ffe047')

    elif uid == 'fusion_reactors':
        # Tokamak Fusion Reactors: Blazing circular magenta-cyan plasma donut + golden magnets!
        bg.grad_v(0, 0, 64, 64, ['#110e24', '#221942'])
        bg.radial_glow(32, 32, 27, '#751f6e')
        # Outer dark superconducting toroidal chamber
        fg.ring(32, 32, 26, 26, 10, 10, '#46546b')
        # Luminous Fusion Plasma Donut Ring (Hot Magenta -> Cyan -> White core!)
        fg.ring(32, 32, 22, 22, 14, 14, '#e8388a')
        fg.ring(32, 32, 20, 20, 16, 16, '#5ceeff')
        fg.ring(32, 32, 18.8, 18.8, 17.2, 17.2, WHITE)
        # 6 Golden Toroidal Field Magnet Coils clamping around the donut!
        for deg in range(0, 360, 60):
            a = math.radians(deg)
            x0, y0 = 32 + math.cos(a) * 11, 32 + math.sin(a) * 11
            x1, y1 = 32 + math.cos(a) * 26, 32 + math.sin(a) * 26
            fg.line(x0, y0, x1, y1, '#d99e1c', 5)
            fg.line(x0, y0, x1, y1, '#fff08a', 2)
        # Central magnetic solenoid column
        fg.circle(32, 32, 8, '#3a4a63')
        fg.circle(31, 31, 5, '#6ec6ff')
        fg.circle(30, 30, 2.5, WHITE)
        fg.sparkle(32, 14, 3, WHITE)

    elif uid == 'transmission':
        # Transmission Lines: High-voltage steel lattice pylon + copper coils + crackling power arcs
        bg.grad_v(0, 0, 64, 52, ['#1e2e47', '#38547a'])
        bg.rect(0, 52, 64, 12, '#3d4f40')
        # Steel Lattice Pylon A-Frame
        fg.poly([(18, 54), (29, 8), (35, 8), (46, 54), (41, 54), (32, 16), (23, 54)], '#8fa3b8')
        fg.line(23, 44, 41, 44, '#cfdbe8', 2)
        fg.line(25, 34, 39, 34, '#cfdbe8', 2)
        fg.line(23, 44, 39, 34, '#697c91', 2)
        fg.line(41, 44, 25, 34, '#697c91', 2)
        # Upper & Lower Horizontal Cross-Arms
        fg.rect(12, 16, 40, 4, '#a6bad1')
        fg.rect(8, 28, 48, 4, '#a6bad1')
        # Copper Insulator Bells & Glowing Power Lines
        for ix, iy in ((13, 21), (51, 21), (9, 33), (55, 33)):
            fg.rrect(ix - 2, iy - 1, 5, 6, '#d97634', r=1)
            fg.px(ix, iy, '#ffd4a6')
        fg.line(2, 24, 13, 25, '#5ceeff', 2)
        fg.line(51, 25, 62, 24, '#5ceeff', 2)
        fg.line(2, 36, 9, 37, '#ffe066', 2)
        fg.line(55, 37, 62, 36, '#ffe066', 2)
        fg.sparkle(32, 9, 4, '#ffe066')

    elif uid == 'drills':
        # Tungsten-Ti Drill Heads: Giant heavy conical spiral drill bit spraying bright orange sparks!
        bg.grad_v(0, 0, 64, 64, ['#241c18', '#422d24'])
        bg.radial_glow(32, 46, 20, '#8c3b14')
        # Heavy Titanium Chuck Collar
        fg.rrect(16, 7, 32, 12, '#5c6e85', r=3)
        fg.rect(18, 9, 10, 8, '#a6bad1')
        fg.rect(31, 10, 12, 6, '#f2be29')
        # Conical Spiral Tungsten Bit
        fg.poly([(18, 19), (46, 19), (32, 56)], '#8798ab')
        fg.poly([(19, 19), (32, 19), (32, 56)], '#e3effa')
        for y0, hw in ((23, 12), (31, 9), (39, 6), (47, 3)):
            fg.line(32 - hw, y0, 32 + hw, y0 + 4, '#2b3645', 3)
            fg.line(32 - hw + 1, y0 + 1, 32 + hw - 1, y0 + 5, WHITE, 1)
        fg.sparkle(32, 55, 5, '#ffe066')
        fg.sparkle(20, 48, 3, '#ff8524')
        fg.sparkle(45, 46, 3, '#ff8524')

    elif uid == 'cryo':
        # Cryo-Cooling Loops: Frosted liquid-helium tank + coiled icy cyan coolant pipes + snowflake!
        bg.grad_v(0, 0, 64, 64, ['#112036', '#1e3c5e'])
        bg.radial_glow(32, 32, 24, '#226b99')
        # Coiled frosted cyan cryo pipes wrapping behind tank
        for py in (18, 29, 40):
            fg.rrect(8, py, 48, 6, '#47c8f5', r=3)
            fg.rect(10, py + 1, 44, 2, '#d4f8ff')
        # Vertical Insulated Liquid-Helium Cylinder
        fg.circle(32, 14, 11, '#8fa6bf')
        fg.draw_bevel_cylinder(21, 14, 22, 38, '#4a627a', '#9eb8d1', '#e8f5ff', WHITE)
        fg.rect(19, 48, 26, 6, '#52657a')
        # Crisp White-Cyan Snowflake Emblem in center!
        fg.line(32, 22, 32, 42, '#47d4ff', 2)
        fg.line(22, 32, 42, 32, '#47d4ff', 2)
        fg.line(25, 25, 39, 39, '#47d4ff', 2)
        fg.line(39, 25, 25, 39, '#47d4ff', 2)
        fg.circle(32, 32, 3.5, WHITE)

    elif uid == 'liquid_helium_chiller':
        # Superfluid Helium-4 Chillers: Twin pressurized Dewar cryo-towers + frosty cyan vortex bridge!
        bg.grad_v(0, 0, 64, 64, ['#0c1c36', '#163866'])
        bg.radial_glow(32, 30, 28, '#1fa6e8')
        # Frost vapor mist behind top manifold
        bg.circle(20, 12, 6, '#99ebff')
        bg.circle(44, 12, 6, '#99ebff')
        # Overhead superfluid bridge pipe
        fg.rrect(12, 13, 40, 7, '#47c8f5', r=3)
        fg.rect(14, 14, 36, 2, WHITE)
        # Twin insulated Dewar vessels (left & right)
        for tx in (10, 36):
            fg.rrect(tx, 18, 18, 36, '#465e78', r=4)
            fg.rect(tx + 2, 20, 5, 32, '#8fb4d9')
            fg.rrect(tx + 6, 24, 6, 22, '#0e223d', r=2)
            fg.rect(tx + 7, 26, 4, 18, '#5ce6ff')
            fg.rect(tx + 8, 27, 2, 9, WHITE)
        # Central frosted cryogenic heat-exchanger core
        fg.rrect(25, 29, 14, 14, '#246eb8', r=3)
        fg.circle(32, 36, 5, '#7cf7ff')
        fg.circle(32, 36, 2, WHITE)
        # Base mounting skid
        fg.rrect(7, 51, 50, 6, '#3b4a5e', r=2)
        fg.rect(9, 52, 46, 2, '#7d93ad')

    elif uid == 'magnetic_heat_sink':
        # Magnetic Flux Heat Sinks: Layered gold-titanium radiator fins + glowing violet-cyan flux rings!
        bg.grad_v(0, 0, 64, 64, ['#12122b', '#231e4d'])
        bg.radial_glow(32, 32, 28, '#4e36b8')
        # Horizontal machined radiator fins stacked top to bottom
        for fy in (14, 21, 28, 35, 42, 49):
            fg.rrect(9, fy, 46, 4, '#6d8299', r=1)
            fg.rect(11, fy, 16, 2, '#c7daed')
            fg.rect(42, fy, 11, 2, '#e5ac24')
        # Central magnetic flux containment column
        fg.rrect(23, 10, 18, 46, '#2d3b52', r=3)
        fg.rect(25, 12, 4, 42, '#627994')
        # Glowing cryo-magnetic plasma core siphoning heat away
        fg.rrect(27, 15, 10, 36, '#1a2740', r=2)
        fg.rect(29, 17, 6, 32, '#5ce6ff')
        fg.rect(31, 19, 2, 28, WHITE)
        # Curved magnetic field flux arcs left & right
        fg.arc(24, 33, 17, 19, 120, 240, 2, '#c47dff', steps=22)
        fg.arc(40, 33, 17, 19, -60, 60, 2, '#c47dff', steps=22)
        # Top & bottom golden cap rings
        fg.rrect(20, 8, 24, 5, '#e5ac24', r=2)
        fg.rrect(20, 53, 24, 5, '#e5ac24', r=2)

    elif uid == 'spectrometer':
        # Mass Spectrometer Array: Curved magnetic sector tube splitting ion beam into rainbow spectrum!
        bg.grad_v(0, 0, 64, 64, ['#161429', '#282247'])
        bg.radial_glow(36, 30, 22, '#4a2678')
        # Curved Metallic Magnetic Analyzer Sector Arch
        fg.arc(46, 48, 32, 32, 180, 270, 12, '#5c6e85', steps=36)
        fg.arc(46, 48, 32, 32, 185, 265, 6, '#9eb4cc', steps=30)
        # Ion Source Emitter (bottom-left)
        fg.rrect(7, 42, 14, 14, '#7a8ea6', r=2)
        fg.rect(10, 45, 8, 8, '#ffe066')
        # Split Rainbow Mass Spectrum Beams hitting Detector Plate (top-right)!
        fg.arc(46, 48, 35, 35, 190, 268, 2, '#ff5278', steps=28)
        fg.arc(46, 48, 32, 32, 190, 268, 2, '#ffe066', steps=28)
        fg.arc(46, 48, 29, 29, 190, 268, 2, '#4ee89d', steps=28)
        fg.arc(46, 48, 26, 26, 190, 268, 2, '#5ceeff', steps=28)
        # Detector screen on right showing 3 sharp spectral peaks!
        fg.rrect(44, 10, 14, 24, '#36455c', r=2)
        fg.rect(46, 12, 10, 20, '#141e2e')
        fg.rect(47, 15, 7, 2, '#ff5278')
        fg.rect(47, 21, 9, 2, '#4ee89d')
        fg.rect(47, 27, 6, 2, '#5ceeff')

    return compose_scene(bg, fg, OUTLINE_DARK, add_shadow=False).img


def main():
    os.makedirs('public/sprites', exist_ok=True)
    cols, rows = 5, 2
    sheet = Image.new('RGBA', (cols * 64, rows * 64), (0, 0, 0, 0))

    pad_x, pad_y = 148, 158
    prev = Image.new('RGBA', (cols * pad_x + 12, rows * pad_y + 12), (24, 32, 44, 255))
    pdraw = ImageDraw.Draw(prev)

    for idx, uid in enumerate(UTILITY_IDS):
        c, r = idx % cols, idx // cols
        sprite = draw_utility(uid)
        sheet.paste(sprite, (c * 64, r * 64))

        big = sprite.resize((128, 128), Image.Resampling.NEAREST)
        px, py = 12 + c * pad_x, 12 + r * pad_y
        prev.paste(big, (px, py))
        pdraw.rectangle([px - 1, py - 1, px + 128, py + 128], outline=(230, 215, 160, 255))
        pdraw.text((px + 2, py + 132), uid, fill=(245, 242, 230, 255))

    sheet.save('public/sprites/utility-icons.png', optimize=True)
    scratch_dir = '/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/7b15543c-6e47-4b34-94f2-f90f2b910e47/scratch'
    os.makedirs(scratch_dir, exist_ok=True)
    preview_path = os.path.join(scratch_dir, 'utility_icons_preview.png')
    prev.save(preview_path)
    print(f'Generated utility-icons.png ({os.path.getsize("public/sprites/utility-icons.png")} bytes) and {preview_path}')


if __name__ == '__main__':
    main()
