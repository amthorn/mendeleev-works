"""Crisp 64x64 pixel-art rasterizer toolkit (zero anti-aliasing, authentic 16/32/64-bit pixel art)."""
import math
from PIL import Image, ImageDraw

OUTLINE_DARK = (20, 25, 35, 255)
WHITE = (255, 255, 255, 255)
CREAM = (248, 245, 232, 255)


def rgba(color, alpha=255):
    if color is None:
        return (0, 0, 0, 0)
    if isinstance(color, tuple):
        if len(color) == 4:
            return color
        return (color[0], color[1], color[2], alpha)
    h = color.lstrip('#')
    if len(h) == 6:
        return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), alpha)
    if len(h) == 8:
        return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), int(h[6:8], 16))
    raise ValueError(f'Invalid color: {color}')


def shade(color, factor):
    r, g, b, a = rgba(color)
    if factor >= 1.0:
        t = min(1.0, factor - 1.0)
        return (
            min(255, int(r + (255 - r) * t)),
            min(255, int(g + (255 - g) * t)),
            min(255, int(b + (255 - b) * t)),
            a,
        )
    return (
        max(0, int(r * factor)),
        max(0, int(g * factor)),
        max(0, int(b * factor)),
        a,
    )


def blend(c1, c2, t):
    r1, g1, b1, a1 = rgba(c1)
    r2, g2, b2, a2 = rgba(c2)
    return (
        int(r1 + (r2 - r1) * t),
        int(g1 + (g2 - g1) * t),
        int(b1 + (b2 - b1) * t),
        int(a1 + (a2 - a1) * t),
    )


BAYER_4 = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5],
]


class PixelCanvas:
    def __init__(self, w=64, h=64, bg=None):
        self.w = w
        self.h = h
        self.img = Image.new('RGBA', (w, h), rgba(bg) if bg is not None else (0, 0, 0, 0))
        self.draw = ImageDraw.Draw(self.img)

    def px(self, x, y, color):
        ix, iy = int(round(x)), int(round(y))
        if 0 <= ix < self.w and 0 <= iy < self.h:
            self.img.putpixel((ix, iy), rgba(color))

    def get_px(self, x, y):
        if 0 <= x < self.w and 0 <= y < self.h:
            return self.img.getpixel((x, y))
        return (0, 0, 0, 0)

    def rect(self, x, y, w, h, color):
        if w <= 0 or h <= 0:
            return
        x0, y0 = int(round(x)), int(round(y))
        x1, y1 = int(round(x + w - 1)), int(round(y + h - 1))
        self.draw.rectangle([x0, y0, x1, y1], fill=rgba(color))

    def box(self, x, y, w, h, color):
        if w <= 0 or h <= 0:
            return
        x0, y0 = int(round(x)), int(round(y))
        x1, y1 = int(round(x + w - 1)), int(round(y + h - 1))
        self.draw.rectangle([x0, y0, x1, y1], outline=rgba(color))

    def rrect(self, x, y, w, h, color, r=2):
        """Rounded pixel rectangle (corners clipped by r px)."""
        c = rgba(color)
        x0, y0 = int(round(x)), int(round(y))
        w, h = int(round(w)), int(round(h))
        if w <= 2 * r or h <= 2 * r:
            self.rect(x0, y0, w, h, c)
            return
        self.rect(x0 + r, y0, w - 2 * r, h, c)
        self.rect(x0, y0 + r, w, h - 2 * r, c)
        if r >= 2:
            self.rect(x0 + 1, y0 + 1, w - 2, h - 2, c)

    def poly(self, pts, color):
        if len(pts) < 3:
            return
        ipts = [(int(round(px)), int(round(py))) for px, py in pts]
        self.draw.polygon(ipts, fill=rgba(color))

    def line(self, x0, y0, x1, y1, color, thickness=1):
        c = rgba(color)
        x0, y0, x1, y1 = int(round(x0)), int(round(y0)), int(round(x1)), int(round(y1))
        dx = abs(x1 - x0)
        dy = abs(y1 - y0)
        sx = 1 if x0 < x1 else -1
        sy = 1 if y0 < y1 else -1
        err = dx - dy
        r = max(0, (thickness - 1) // 2)
        while True:
            if thickness == 1:
                self.px(x0, y0, c)
            elif thickness == 2:
                self.rect(x0, y0, 2, 2, c)
            else:
                self.circle(x0, y0, r, c)
            if x0 == x1 and y0 == y1:
                break
            e2 = 2 * err
            if e2 > -dy:
                err -= dy
                x0 += sx
            if e2 < dx:
                err += dx
                y0 += sy

    def ellipse(self, cx, cy, rx, ry, color):
        c = rgba(color)
        if rx <= 0 or ry <= 0:
            return
        x0, x1 = max(0, int(math.floor(cx - rx))), min(self.w - 1, int(math.ceil(cx + rx)))
        y0, y1 = max(0, int(math.floor(cy - ry))), min(self.h - 1, int(math.ceil(cy + ry)))
        inv_rx2 = 1.0 / (rx * rx)
        inv_ry2 = 1.0 / (ry * ry)
        for y in range(y0, y1 + 1):
            dy2 = (y - cy) * (y - cy) * inv_ry2
            for x in range(x0, x1 + 1):
                if (x - cx) * (x - cx) * inv_rx2 + dy2 <= 1.0:
                    self.img.putpixel((x, y), c)

    def circle(self, cx, cy, r, color):
        self.ellipse(cx, cy, r, r, color)

    def ring(self, cx, cy, rx_out, ry_out, rx_in, ry_in, color):
        c = rgba(color)
        x0, x1 = max(0, int(math.floor(cx - rx_out))), min(self.w - 1, int(math.ceil(cx + rx_out)))
        y0, y1 = max(0, int(math.floor(cy - ry_out))), min(self.h - 1, int(math.ceil(cy + ry_out)))
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                dout = ((x - cx) / rx_out) ** 2 + ((y - cy) / ry_out) ** 2
                din = ((x - cx) / max(0.001, rx_in)) ** 2 + ((y - cy) / max(0.001, ry_in)) ** 2
                if dout <= 1.0 and din >= 1.0:
                    self.img.putpixel((x, y), c)

    def arc(self, cx, cy, rx, ry, deg_start, deg_end, thickness, color, steps=90):
        c = rgba(color)
        for i in range(steps + 1):
            ang = math.radians(deg_start + (deg_end - deg_start) * (i / steps))
            x = cx + math.cos(ang) * rx
            y = cy + math.sin(ang) * ry
            if thickness <= 1:
                self.px(x, y, c)
            else:
                self.circle(x, y, thickness / 2.0, c)

    def dither_rect(self, x, y, w, h, c1, c2, ratio=0.5):
        p1, p2 = rgba(c1), rgba(c2)
        thresh = int(ratio * 16)
        x0, y0 = max(0, int(x)), max(0, int(y))
        x1, y1 = min(self.w, int(x + w)), min(self.h, int(y + h))
        for py in range(y0, y1):
            row = BAYER_4[py & 3]
            for px in range(x0, x1):
                self.img.putpixel((px, py), p2 if row[px & 3] < thresh else p1)

    def grad_v(self, x, y, w, h, colors):
        """Retro Bayer-dithered vertical multi-stop gradient."""
        if not colors or h <= 0 or w <= 0:
            return
        if len(colors) == 1:
            self.rect(x, y, w, h, colors[0])
            return
        cols = [rgba(c) for c in colors]
        n = len(cols) - 1
        x0, y0 = max(0, int(x)), max(0, int(y))
        x1, y1 = min(self.w, int(x + w)), min(self.h, int(y + h))
        for py in range(y0, y1):
            t = (py - y) / max(1, h - 1)
            seg = min(n - 1, int(t * n))
            local = t * n - seg
            thresh = int(local * 16)
            c1, c2 = cols[seg], cols[seg + 1]
            row = BAYER_4[py & 3]
            for px in range(x0, x1):
                self.img.putpixel((px, py), c2 if row[px & 3] < thresh else c1)

    def radial_glow(self, cx, cy, r_outer, color, bg_color=None):
        """Dithered retro radial glow (no fuzzy alpha blur, crisp pixel dither!)."""
        c = rgba(color)
        x0, x1 = max(0, int(cx - r_outer)), min(self.w - 1, int(cx + r_outer))
        y0, y1 = max(0, int(cy - r_outer)), min(self.h - 1, int(cy + r_outer))
        for py in range(y0, y1 + 1):
            row = BAYER_4[py & 3]
            for px in range(x0, x1 + 1):
                d = math.hypot(px - cx, py - cy)
                if d <= r_outer:
                    strength = 1.0 - (d / r_outer)
                    if row[px & 3] < int(strength * 14):
                        self.img.putpixel((px, py), c)

    def sparkle(self, cx, cy, size=3, color=WHITE):
        c = rgba(color)
        self.px(cx, cy, WHITE)
        for i in range(1, size + 1):
            col = WHITE if i == 1 else c
            self.px(cx - i, cy, col)
            self.px(cx + i, cy, col)
            self.px(cx, cy - i, col)
            self.px(cx, cy + i, col)

    def trefoil(self, cx, cy, r, fg='#141923', bg='#ffe047'):
        """Crisp pixel-art radioactive trefoil badge."""
        self.circle(cx, cy, r + 1, fg)
        self.circle(cx, cy, r, bg)
        # 3 wedge blades at 210, 330, 90 degrees
        for deg in (210, 330, 90):
            a0 = math.radians(deg - 24)
            a1 = math.radians(deg + 24)
            pts = [(cx, cy)]
            for step in range(7):
                a = a0 + (a1 - a0) * (step / 6)
                pts.append((cx + math.cos(a) * (r - 1), cy + math.sin(a) * (r - 1)))
            self.poly(pts, fg)
        self.circle(cx, cy, max(1.6, r * 0.32), bg)
        self.circle(cx, cy, max(1.0, r * 0.18), fg)

    def draw_bevel_cylinder(self, x, y, w, h, dark, mid, hi, spec=WHITE):
        """3D cylindrical shaded vertical column with crisp highlights."""
        self.rect(x, y, w, h, dark)
        if w >= 4:
            self.rect(x + 1, y, max(1, w - 3), h, mid)
            self.rect(x + 2, y, max(1, w // 3), h, hi)
            if w >= 7:
                self.rect(x + 3, y, max(1, w // 7), h, spec)

    def draw_iso_ingot(self, cx, cy, w, h, dark, mid, hi, spec=WHITE):
        """True 3D trapezoidal/beveled metal bullion ingot."""
        hw = w // 2
        tw = max(4, int(w * 0.68)) // 2
        # Front face (shadowed mid)
        self.poly([(cx - hw, cy + h // 2), (cx + hw, cy + h // 2),
                   (cx + tw, cy - h // 2), (cx - tw, cy - h // 2)], mid)
        # Top flat bright face
        top_h = max(3, h // 2)
        self.poly([(cx - tw, cy - h // 2), (cx + tw, cy - h // 2),
                   (cx + tw - 2, cy - h // 2 + top_h), (cx - tw + 2, cy - h // 2 + top_h)], hi)
        # Right bevel shadow
        self.poly([(cx + tw, cy - h // 2), (cx + hw, cy + h // 2),
                   (cx + tw - 2, cy + h // 2), (cx + tw - 2, cy - h // 2 + top_h)], dark)
        # Bottom edge shadow
        self.line(cx - hw + 1, cy + h // 2, cx + hw - 1, cy + h // 2, dark)
        # Specular shine along top-left ridge
        self.line(cx - tw + 2, cy - h // 2 + 1, cx + tw - 4, cy - h // 2 + 1, spec)
        self.line(cx - tw + 1, cy - h // 2 + 2, cx - hw + 2, cy + h // 2 - 2, hi)

    def draw_crystal_spire(self, cx, base_y, width, height, dark, mid, hi, spec=WHITE, lean=0):
        """Pointed faceted polygonal crystal prism (not a flat rectangle!)."""
        hw = width / 2.0
        tip_x = cx + lean
        tip_y = base_y - height
        shoulder_y = base_y - height * 0.68
        # Left bright facet
        self.poly([
            (cx - hw, base_y),
            (cx - hw + lean * 0.5, shoulder_y),
            (tip_x, tip_y),
            (cx + lean * 0.15, base_y),
        ], hi)
        # Right shaded facet
        self.poly([
            (cx + lean * 0.15, base_y),
            (tip_x, tip_y),
            (cx + hw + lean * 0.5, shoulder_y),
            (cx + hw, base_y),
        ], mid)
        # Far-right deep shadow edge
        self.poly([
            (cx + hw * 0.55, base_y),
            (cx + hw * 0.5 + lean * 0.5, shoulder_y + 1),
            (cx + hw + lean * 0.5, shoulder_y),
            (cx + hw, base_y),
        ], dark)
        # Crisp specular ridge line
        self.line(tip_x, tip_y + 1, cx - hw * 0.35 + lean * 0.3, shoulder_y + 2, spec)

    def draw_flask(self, cx, cy, liquid_dark, liquid_mid, liquid_hi, vapor_color=None, fill_ratio=0.55, cork='#a86f32'):
        """Classic unmistakable round-bottom Erlenmeyer/Florence glass lab flask."""
        # Cork stopper
        if cork:
            self.poly([(cx - 4, cy - 22), (cx + 4, cy - 22), (cx + 3, cy - 16), (cx - 3, cy - 16)], cork)
            self.line(cx - 3, cy - 21, cx + 1, cy - 21, shade(cork, 1.35))
        # Glass rim & neck
        self.rect(cx - 5, cy - 17, 10, 3, '#d8eef8')
        self.rect(cx - 4, cy - 14, 8, 10, '#a8cee0')
        self.rect(cx - 2, cy - 14, 2, 10, '#f2fbff')
        # Round glass bulb
        self.circle(cx, cy + 7, 16, '#8fb8cc')
        self.circle(cx, cy + 7, 14, '#243445')
        # Vapor tint inside upper bulb (clipped cleanly to radius 14)
        if vapor_color:
            vc = rgba(vapor_color)
            for py in range(cy - 8, cy + 22):
                row = BAYER_4[py & 3]
                for px in range(cx - 15, cx + 16):
                    if math.hypot(px - cx, py - (cy + 7)) <= 13.8 and row[px & 3] < 7:
                        self.px(px, py, vc)
        # Liquid fill inside lower bulb (clipped cleanly to radius 14)
        liq_top = int(cy + 7 + 14 - 28 * fill_ratio)
        for py in range(liq_top, cy + 22):
            for px in range(cx - 15, cx + 16):
                d = math.hypot(px - cx, py - (cy + 7))
                if d <= 14.0:
                    if py <= liq_top + 1:
                        self.px(px, py, liquid_hi)
                    elif d > 11.2 or px > cx + 5:
                        self.px(px, py, liquid_dark)
                    else:
                        self.px(px, py, liquid_mid)
        # Re-draw crisp glass wall ring & bright curved specular reflection
        self.ring(cx, cy + 7, 16.0, 16.0, 14.0, 14.0, '#b8d9e8')
        self.arc(cx, cy + 7, 11.5, 11.5, 195, 250, 2, '#ffffff', steps=24)
        self.px(cx - 10, cy + 12, '#ffffff')

    def outlined(self, outline_color=OUTLINE_DARK):
        """Return a new PixelCanvas with crisp 1px 4-connected outline around all opaque pixels."""
        oc = rgba(outline_color)
        out = PixelCanvas(self.w, self.h)
        src = self.img.load()
        dst = out.img.load()
        for y in range(self.h):
            for x in range(self.w):
                if src[x, y][3] > 0:
                    dst[x, y] = src[x, y]
                else:
                    if (
                        (x > 0 and src[x - 1, y][3] > 0)
                        or (x < self.w - 1 and src[x + 1, y][3] > 0)
                        or (y > 0 and src[x, y - 1][3] > 0)
                        or (y < self.h - 1 and src[x, y + 1][3] > 0)
                    ):
                        dst[x, y] = oc
        return out

    def paste_over(self, other, dx=0, dy=0):
        """Composite `other` (PixelCanvas) onto `self`."""
        self.img.alpha_composite(other.img, (dx, dy))
        return self


def compose_scene(bg_canvas, fg_canvas, outline_color=OUTLINE_DARK, add_shadow=False):
    """Composite outlined foreground onto background with crisp pixel art readability."""
    out = PixelCanvas(bg_canvas.w, bg_canvas.h)
    out.img.alpha_composite(bg_canvas.img)
    if add_shadow:
        sh = PixelCanvas(bg_canvas.w, bg_canvas.h)
        src = fg_canvas.img.load()
        dst = sh.img.load()
        for y in range(bg_canvas.h):
            for x in range(bg_canvas.w):
                if src[x, y][3] > 0 and x + 1 < bg_canvas.w and y + 2 < bg_canvas.h:
                    dst[x + 1, y + 2] = (10, 14, 22, 110)
        out.img.alpha_composite(sh.img)
    out.img.alpha_composite(fg_canvas.outlined(outline_color).img)
    return out
