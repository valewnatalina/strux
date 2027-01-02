#!/usr/bin/env python3
"""Reproduce the 02/01 integration candidate without changing the repository."""
import argparse
import hashlib
import pathlib
import subprocess
import sys
import tarfile
import tempfile

BASE = "045ca8ee1a688cdd1ca921edddb334554e51eb68"
EXPECTED = "05144a0aedf6eab31bdf924f5b4ab9df36ebb43cdc883dee09438ab09f067b22"
INPUTS = [
 ("6efb6c8834e5638d048006e2cd59c36bfb31f8e6", ["tests/auth-regression.cjs"]),
 ("984f55ce57b5dbbf09dfb2ae00d0dde6f6c1ef78", ["patches/expansion-resume-v340-v23.patch", "tests/expansion-resume-v340.cjs"]),
 ("eade163c810c428c5cc1ffd5949d0c8f11989a03", ["patches/hero-feedback-v23.patch", "scripts/test-hero-feedback-contract.cjs"]),
 ("2f4b6e2e7362e6cb9243d4b7f27986c97f0e6d81", ["patches/cover-navigation-v23.patch", "tests/cover-navigation-layout.cjs"]),
 ("56fdc667c5e9b05c437c73abba7e7ab690526a6f", ["tools/apply-guardioes-narrativa.py", "tools/guardioes-narrativa-patch.json", "tests/guardioes-contract.cjs"]),
 ("186cddf129aba6a1cf2638069c5a7546babe862c", ["scripts/patch-lab-qa.cjs", "scripts/test-lab-qa.cjs", "scripts/test-lab-precision-contract.cjs"]),
 ("8c2ed1441c817e3bed75b921a6ff4bcd336839af", ["design/integrate_ux.py", "design/strux-ux-foundation.css", "design/test_integrate_ux.py"]),
]
TESTS = ["tests/expansion-resume-v340.cjs", "tests/auth-regression.cjs", "tests/cover-navigation-layout.cjs", "tests/guardioes-contract.cjs", "scripts/test-hero-feedback-contract.cjs", "scripts/test-hero-av.cjs", "scripts/test-hero-onboarding.cjs", "scripts/test-hero-powers.cjs", "scripts/test-player-narrative.cjs"]
def main():
 parser=argparse.ArgumentParser(description=__doc__)
 parser.add_argument("--repository", type=pathlib.Path, required=True, help="Local repository or mirror with all pinned commits available")
 args=parser.parse_args()
 repo=args.repository.resolve()
 git=["git","-C",str(repo)]
 scripts=pathlib.Path(__file__).resolve().parent
 with tempfile.TemporaryDirectory(prefix="strux-set-") as temp:
  root=pathlib.Path(temp)
  with subprocess.Popen(git+["archive",BASE],stdout=subprocess.PIPE) as proc:
   with tarfile.open(fileobj=proc.stdout,mode="r|") as archive:
    archive.extractall(root,filter="data")
   if proc.wait(): raise RuntimeError("Could not read baseline")
  for sha,paths in INPUTS:
   for path in paths:
    content=subprocess.check_output(git+["show",sha+":"+path])
    target=root/path
    target.parent.mkdir(parents=True,exist_ok=True)
    target.write_bytes(content)
  def run(*cmd): subprocess.run(cmd,cwd=root,check=True,timeout=300)
  for path in ("patches/expansion-resume-v340-v23.patch","patches/hero-feedback-v23.patch","patches/cover-navigation-v23.patch"):
   run("git","apply","--check",path); run("git","apply",path)
  run(sys.executable,"tools/apply-guardioes-narrativa.py","--check")
  run(sys.executable,"tools/apply-guardioes-narrativa.py")
  run("node","scripts/patch-lab-qa.cjs","index.html","--check")
  run("node","scripts/patch-lab-qa.cjs","index.html")
  run(sys.executable,"design/integrate_ux.py")
  digest=hashlib.sha256((root/"index.html").read_bytes()).hexdigest()
  if digest!=EXPECTED: raise RuntimeError("Candidate digest differs: "+digest)
  print("Candidate SHA-256:",digest,flush=True)
  run("node","--test",*TESTS)
  run("node","scripts/test-lab-qa.cjs","index.html")
  run("node","scripts/test-lab-precision-contract.cjs","index.html")
  run(sys.executable,"-m","unittest","discover","-s","design","-p","test_integrate_ux.py","-v")
  run(sys.executable,str(scripts/"verify_release.py"),"--root",str(root))
  run(sys.executable,str(scripts/"verify_transformed.py"),"--root",str(root))
if __name__=="__main__":main()
