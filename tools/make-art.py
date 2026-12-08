"""Generate the original Pixel World artwork from pixel geometry (stdlib only)."""
from pathlib import Path
import struct
import zlib

OUT = Path(__file__).resolve().parents[1] / "app/src/main/res/drawable-xhdpi"
COLORS = [(10,17,28), (21,39,58), (92,242,191), (110,202,255), (255,191,105)]
def emit(name,w,h,banner):
    p=bytearray(bytes(COLORS[0])*w*h)
    def rect(x,y,a,b,c):
        row=bytes(COLORS[c])*a
        for j in range(y,y+b):
            at=3*(j*w+x)
            p[at:at+len(row)]=row
    step=8 if banner else 6
    x0,y0=((112,42) if banner else (48,48))
    for y in range(2,h-2,6): rect(2,y,w-4,1,1)
    rect(x0-step,y0-step,14*step,14*step,0)
    for y,row in enumerate([
        "000222222000","002000000200","020333333020",
        "200330033002","203303303302","203300003302",
        "203330033302","200333333002","020000000020",
        "002200002200","000244442000","002222222200"]):
        for x,c in enumerate(row):
            if c!="0": rect(x0+x*step,y0+y*step,step,step,int(c))
    for x,y in ((x0-4*step,y0+step),(x0+14*step,y0+4*step),(x0-3*step,y0+9*step)):
        rect(x,y,step,step,4)
    def chunk(k,v):
        return struct.pack(">I",len(v))+k+v+struct.pack(">I",zlib.crc32(k+v))
    lines=b"".join(b"\x00"+p[j*w*3:(j+1)*w*3] for j in range(h))
    (OUT/name).write_bytes(b"\x89PNG\r\n\x1a\n"+chunk(b"IHDR",struct.pack(">IIBBBBB",w,h,8,2,0,0,0))+chunk(b"IDAT",zlib.compress(lines,9))+chunk(b"IEND",b""))
emit("icon.png",192,192,False)
emit("banner.png",320,180,True)
