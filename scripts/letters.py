"""
Makes src/data/letters.json: the outlines of the project names in the open source pile.

Each letter is taken from Mona Sans (SIL Open Font License) and saved twice, solid for
merged pull requests and hollow for those in review.

    pip install fonttools brotli shapely
    python scripts/letters.py
"""

import json
import re
from pathlib import Path

from fontTools.pens.basePen import BasePen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from shapely.geometry import Polygon
from shapely.geometry.polygon import orient

ROOT = Path(__file__).resolve().parent.parent
FONT = ROOT / "node_modules/@fontsource-variable/mona-sans/files/mona-sans-latin-wdth-normal.woff2"
AXES = {"wght": 860, "wdth": 104}
EM = 1000
STROKE = 62  # thickness of a hollow letter's line
TRACKING = 6
STEPS = 7  # points per curve


class Flatten(BasePen):
    """Turns curves into short straight lines."""

    def __init__(self, glyphs):
        super().__init__(glyphs)
        self.contours = []

    def _moveTo(self, p):
        self.contours.append([p])

    def _lineTo(self, p):
        self.contours[-1].append(p)

    def _curveToOne(self, a, b, c):
        s = self.contours[-1][-1]
        for i in range(1, STEPS + 1):
            t, u = i / STEPS, 1 - i / STEPS
            self.contours[-1].append(
                tuple(u**3 * s[k] + 3 * u * u * t * a[k] + 3 * u * t * t * b[k] + t**3 * c[k] for k in (0, 1))
            )

    def _qCurveToOne(self, a, c):
        s = self.contours[-1][-1]
        for i in range(1, STEPS + 1):
            t, u = i / STEPS, 1 - i / STEPS
            self.contours[-1].append(tuple(u * u * s[k] + 2 * u * t * a[k] + t * t * c[k] for k in (0, 1)))


def shape_of(glyph, glyphs, scale):
    pen = Flatten(glyphs)
    glyph.draw(pen)
    # Outlines run clockwise in TrueType and holes the other way.
    solid, holes = Polygon(), Polygon()
    for contour in pen.contours:
        pts = [(x * scale, y * scale) for x, y in contour]
        if len(pts) < 3:
            continue
        turn = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(pts, pts[1:] + pts[:1]))
        poly = Polygon(pts).buffer(0)
        if turn < 0:
            solid = solid.union(poly)
        else:
            holes = holes.union(poly)
    return solid.difference(holes)


def rings(shape):
    """[[outline, hole, ...], ...], each one a flat list of whole numbers."""
    out = []
    for poly in getattr(shape, "geoms", [shape]):
        if poly.area < 200:
            continue
        poly = orient(poly.simplify(0.8), 1)
        out.append([[round(v) for p in list(r.coords)[:-1] for v in p] for r in (poly.exterior, *poly.interiors)])
    return out


def main():
    font = instantiateVariableFont(TTFont(FONT), AXES)
    glyphs, cmap = font.getGlyphSet(), font.getBestCmap()
    scale = EM / font["head"].unitsPerEm
    source = (ROOT / "src/data/opensource.ts").read_text(encoding="utf8")
    letters, words = {}, {}
    for name in re.findall(r'^    name: "(.+)"', source, re.M):
        x, spots = 0, []
        for ch in name:
            glyph = glyphs[cmap[ord(ch)]]
            if ch != " ":
                if ch not in letters:
                    shape = shape_of(glyph, glyphs, scale)
                    letters[ch] = {
                        "box": [round(v) for v in shape.bounds],
                        "solid": rings(shape),
                        "hollow": rings(shape.difference(shape.buffer(-STROKE, join_style="mitre"))),
                    }
                spots.append([ch, round(x)])
            x += glyph.width * scale + TRACKING
        words[name] = spots
    out = ROOT / "src/data/letters.json"
    out.write_text(json.dumps({"letters": letters, "words": words}, separators=(",", ":")) + "\n", encoding="utf8")
    print(f"{len(letters)} letters, {len(words)} names, {out.stat().st_size // 1024} KB")


main()
