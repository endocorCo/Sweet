import sys, json
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
src, text, wdth, wght, track = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5])
f = TTFont(src)
inst = instantiateVariableFont(f, {"wdth": wdth, "wght": wght})
gs = inst.getGlyphSet(); cmap = inst.getBestCmap(); hmtx = inst['hmtx']
upm = inst['head'].unitsPerEm
cap = inst['OS/2'].sCapHeight
x = 0; paths=[]
for ch in text:
    g = cmap[ord(ch)]
    adv = hmtx[g][0]
    if ch != ' ':
        pen = SVGPathPen(gs)
        tp = TransformPen(pen, (1,0,0,-1,x,cap))
        gs[g].draw(tp)
        paths.append(pen.getCommands())
        x += adv + track
    else:
        x += adv*0.55
print(json.dumps({"d":" ".join(paths),"width":round(x-track),"height":cap,"upm":upm}))
