#!/usr/bin/env python3
"""Reproduce the 02/01 05h integration candidate without changing the repository."""
import argparse
import hashlib
import pathlib
import subprocess
import sys
import tarfile
import tempfile

BASE = "045ca8ee1a688cdd1ca921edddb334554e51eb68"
EXPECTED = "0f6c8981497e853715aff092e197aa1f9e80e935b8756fed0c7db9af44ff4d6e"
INPUTS = [
 ("6efb6c8834e5638d048006e2cd59c36bfb31f8e6", ["tests/auth-regression.cjs"]),
 ("984f55ce57b5dbbf09dfb2ae00d0dde6f6c1ef78", ["patches/expansion-resume-v340-v23.patch", "tests/expansion-resume-v340.cjs"]),
 ("20aaac495049b1dbe57d41bda766f3b0f3a25734", ["patches/hero-feedback-v23.patch", "scripts/test-hero-feedback-contract.cjs", "patches/common-skill-persistence-v23.patch", "scripts/test-common-skill-persistence.cjs"]),
 ("dbfedffcc26f944b6e20751e24303131ed18833e", ["patches/cover-navigation-v23.patch", "tests/cover-navigation-layout.cjs", "scripts/verify-cover-browser.py"]),
 ("b00ed1c50db5b94d73e56b3db9b0d5926afe6916", ["tools/apply-guardioes-narrativa.py", "tools/guardioes-narrativa-patch.json", "tests/guardioes-contract.cjs"]),
 ("186cddf129aba6a1cf2638069c5a7546babe862c", ["scripts/patch-lab-qa.cjs", "scripts/test-lab-qa.cjs", "scripts/test-lab-precision-contract.cjs"]),
 ("8c2ed1441c817e3bed75b921a6ff4bcd336839af", ["design/integrate_ux.py", "design/strux-ux-foundation.css", "design/test_integrate_ux.py"]),
 ("af6518a209272b8e6e4110e3d4774aeda09d48eb", ["patches/release-labels-v340-v23.patch", "scripts/verify_portal_release.py", "tests/test_verify_portal_release.py"]),
 ("ed3c11209cea522194fd667958e7c09103c264c9", ["patches/flexao-map-v23.patch", "patches/flexao-parity-v23.patch", "tests/flexao-map-navigation.cjs", "tests/flexao-classic-layout.cjs", "tests/flexao-map-v23-hooks.cjs"]),
 ("82e362e820e86cdf8f238d90fef83dba0d4d4bb8", ["patches/flexao-focused-figures-v23.patch", "tests/flexao-focused-figures-v23.cjs"]),
]
TESTS = ["tests/expansion-resume-v340.cjs", "tests/auth-regression.cjs", "tests/cover-navigation-layout.cjs", "tests/guardioes-contract.cjs", "scripts/test-hero-feedback-contract.cjs", "scripts/test-hero-av.cjs", "scripts/test-hero-onboarding.cjs", "scripts/test-hero-powers.cjs", "scripts/test-player-narrative.cjs", "scripts/test-common-skill-persistence.cjs", "tests/flexao-map-navigation.cjs", "tests/flexao-classic-layout.cjs", "tests/flexao-map-v23-hooks.cjs", "tests/flexao-focused-figures-v23.cjs"]
def main():
 parser=argparse.ArgumentParser(description=__doc__)
 parser.add_argument("--repository", type=pathlib.Path, required=True, help="Local repository or mirror with all pinned commits available")
 parser.add_argument("--cover-browser", action="store_true", help="Execute composed cover and scoped UX fixture in Chromium")
 parser.add_argument("--prepare-browser-fixtures",type=pathlib.Path,help="Prepare the augmented fixture without running Chromium")
 args=parser.parse_args()
 if args.cover_browser and args.prepare_browser_fixtures: parser.error("Choose browser execution or fixture preparation")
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
  for path in ("patches/release-labels-v340-v23.patch","patches/expansion-resume-v340-v23.patch","patches/hero-feedback-v23.patch","patches/cover-navigation-v23.patch"):
   run("git","apply","--check",path); run("git","apply",path)
  # The single-line common-skill patch has no context. Require exact matching
  # old line and use patch with fuzz disabled to accommodate preceding offsets.
  skill=root/"patches/common-skill-persistence-v23.patch"
  old=[line[1:] for line in skill.read_text().splitlines() if line.startswith("-") and not line.startswith("---")]
  if len(old)!=1 or (root/"index.html").read_text().count(old[0])!=1:
   raise RuntimeError("Common skill patch context differs")
  run("patch","--dry-run","--fuzz=0","-p1","-i",str(skill))
  run("patch","--fuzz=0","-p1","-i",str(skill))
  for path in ("patches/flexao-map-v23.patch","patches/flexao-parity-v23.patch","patches/flexao-focused-figures-v23.patch"):
   run("git","apply","--check",path); run("git","apply",path)
  run(sys.executable,"tools/apply-guardioes-narrativa.py","--check")
  run(sys.executable,"tools/apply-guardioes-narrativa.py")
  run("node","scripts/patch-lab-qa.cjs","index.html","--check")
  run("node","scripts/patch-lab-qa.cjs","index.html")
  run(sys.executable,"design/integrate_ux.py")
  digest=hashlib.sha256((root/"index.html").read_bytes()).hexdigest()
  if digest!=EXPECTED: raise RuntimeError("Candidate digest differs: "+digest)
  print("Candidate SHA-256:",digest,flush=True)
  run(sys.executable,"scripts/verify_portal_release.py")
  run(sys.executable,"-m","unittest","discover","-s","tests","-p","test_verify_portal_release.py","-v")
  run("node","--test",*TESTS)
  if args.cover_browser or args.prepare_browser_fixtures:
   command=[sys.executable,str(scripts/"verify-composed-cover.py"),"--root",str(root),"--expected-sha256",EXPECTED]
   if args.prepare_browser_fixtures: command += ["--prepare-only",str(args.prepare_browser_fixtures.resolve())]
   run(*command)
  else:
   run(sys.executable,"scripts/verify-cover-browser.py","--root",str(root),"--expected-sha256",EXPECTED,"--prepare-only",str(root/"cover-fixtures"))
  run("node","scripts/test-lab-qa.cjs","index.html")
  run("node","scripts/test-lab-precision-contract.cjs","index.html")
  run(sys.executable,"-m","unittest","discover","-s","design","-p","test_integrate_ux.py","-v")
  run(sys.executable,str(scripts/"verify_release.py"),"--root",str(root))
  run(sys.executable,str(scripts/"verify_transformed.py"),"--root",str(root))
if __name__=="__main__":main()
