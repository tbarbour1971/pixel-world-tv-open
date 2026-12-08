"""Produce a compact lookup from the cited U.S. Census ZCTA Gazetteer ZIP."""
import argparse
import csv
import io
import struct
import zipfile
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path

p=argparse.ArgumentParser()
p.add_argument("census_zip", type=Path)
p.add_argument("output", type=Path)
a=p.parse_args()
with zipfile.ZipFile(a.census_zip) as z:
    [name]=[n for n in z.namelist() if n.endswith(".txt")]
    assert z.getinfo(name).file_size < 8_000_000
    with z.open(name) as raw:
        f=io.TextIOWrapper(raw,encoding="utf-8-sig")
        first=f.readline()
        sep="|" if "|" in first else "\t"
        header=[x.strip() for x in first.strip().split(sep)]
        rows=csv.DictReader(f,fieldnames=header,delimiter=sep)
        def coord(x):
            return int((Decimal(x.strip())*10000).quantize(Decimal("1"),rounding=ROUND_HALF_UP))
        points=sorted((int(r['GEOID']),coord(r['INTPTLAT']),coord(r['INTPTLONG'])) for r in rows)
assert 30_000<len(points)<38_000 and len({x[0] for x in points})==len(points)
assert all(-900000<=x[1]<=900000 and -1800000<=x[2]<=1800000 for x in points)
a.output.write_bytes(struct.pack(">I",len(points))+b"".join(struct.pack(">iii",*x) for x in points))
print(f"{len(points):,} ZIP tabulation area centers")
