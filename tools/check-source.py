"""Review a staged repo or source tree without printing matching values."""
import argparse
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument("--tracked", action="store_true")
args = parser.parse_args()
if args.tracked:
    paths = [ROOT / n.decode() for n in subprocess.check_output(
        ["git", "ls-files", "-z"], cwd=ROOT).split(b"\0") if n]
else:
    paths = list(ROOT.rglob("*"))
    paths = [p for p in paths if p.is_file() or p.is_symlink()]
allowed = {".github", "app", "docs", "licenses", "tests", "tools"}
root_files = {".gitignore", "README.md", "PRIVACY.md", "SECURITY.md",
              "CONTRIBUTING.md", "CHANGELOG.md", "build.sh", "LICENSE"}
suffixes = {".cjs",".xml",".java",".html",".js",".css",".ttf",".png",
            ".txt",".md",".sh",".py",".yml",".svg"}
suspicious = re.compile(
    rb"-----BEGIN (?:OPENSSH |RSA |EC |ENCRYPTED )?PRIVATE KEY-----"
    rb"|AKIA[A-Z0-9]{16}|gh[pousr]_[A-Za-z0-9]{28,}"
    rb"|sk-(?:proj-)?[A-Za-z0-9_-]{32,}"
    rb"|(?<![0-9])192\.168\.[0-9]{1,3}\.[0-9]{1,3}(?![0-9])"
)
failures = []
for path in paths:
    rel = path.relative_to(ROOT)
    if path.is_symlink() or (
        (len(rel.parts)==1 and rel.name not in root_files) or
        (len(rel.parts)>1 and
         (rel.parts[0] not in allowed or (rel.suffix not in suffixes and rel.as_posix()!="app/src/main/assets/zcta-centers.bin")))
    ):
        failures.append(f"Unexpected path: {rel}")
        continue
    if rel.as_posix() != "tools/check-source.py" and suspicious.search(path.read_bytes()):
        failures.append(f"Potential private value: {rel}")
if failures:
    raise SystemExit("\n".join(failures))
print(f"PASS: {len(paths)} source files checked; no unexpected paths or known secret patterns.")
