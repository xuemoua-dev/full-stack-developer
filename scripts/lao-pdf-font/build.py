"""Step 2 of 2. Builds the Lao font for the PDF.

react-pdf does not place Lao vowels and tone marks above and below a letter.
This font holds each letter with its marks as one glyph, so there is nothing
left to place. The outlines are Noto Sans Lao, unchanged (SIL Open Font License).

    node scripts/lao-pdf-font/clusters.mjs NotoSansLao-Regular.ttf > clusters.json
    python3 scripts/lao-pdf-font/build.py NotoSansLao-Regular.ttf clusters.json \
        public/fonts/NotoSansLao-CV-Regular.ttf

Needs fontTools (pip install fonttools). Repeat with the Bold file.
"""

import json
import sys

from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables._g_l_y_f import Glyph, GlyphComponent

source, clusters_file, target = sys.argv[1:4]
with open(clusters_file, encoding="utf-8") as file:
    clusters = json.load(file)

font = TTFont(source)
for table in ("GSUB", "GPOS", "GDEF"):
    del font[table]

options = Options(hinting=False, glyph_names=True, notdef_outline=True, name_IDs=["*"])
subsetter = Subsetter(options)
subsetter.populate(
    unicodes=[*range(0x20, 0x7F), 0xA0, *range(0x0E80, 0x0F00), 0x2013, 0x2018, 0x2019, 0x201C, 0x201D],
    glyphs={part["name"] for cluster in clusters for part in cluster["parts"]},
)
subsetter.subset(font)

cmap = font.getBestCmap()
glyf, metrics = font["glyf"], font["hmtx"]
order = font.getGlyphOrder()
rules = []

for index, cluster in enumerate(clusters):
    name = f"cluster{index}"
    glyph = Glyph()
    glyph.numberOfContours = -1
    glyph.components = []
    for part in cluster["parts"]:
        component = GlyphComponent()
        component.glyphName, component.x, component.y = part["name"], part["x"], part["y"]
        component.flags = 0x0004  # ROUND_XY_TO_GRID
        glyph.components.append(component)
    order.append(name)
    glyf.glyphs[name] = glyph
    glyph.recalcBounds(glyf)
    metrics[name] = (cluster["advance"], glyph.xMin)
    for spelling in cluster["spellings"]:
        rules.append(f"    sub {' '.join(cmap[code] for code in spelling)} by {name};")

font.setGlyphOrder(order)
systems = "".join(f"languagesystem {script} dflt;\n" for script in ("DFLT", "lao", "latn"))
addOpenTypeFeaturesFromString(font, systems + "feature liga {\n" + "\n".join(rules) + "\n} liga;")

for record in font["name"].names:
    if record.nameID in (1, 3, 4, 6, 16):
        separator = "" if record.nameID == 6 else " "
        record.string = f"{record.toUnicode()}{separator}CV"
font["post"].formatType = 3.0
font.save(target)
print(f"{target}: {len(order)} glyphs, {len(rules)} rules")
