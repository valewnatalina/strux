#!/usr/bin/env python3
"""Reproduce the 02/01 08h integration candidate without changing the repository."""
import argparse
import hashlib
import pathlib
import shutil
import subprocess
import sys
import tarfile
import tempfile

BASE = "045ca8ee1a688cdd1ca921edddb334554e51eb68"
EXPECTED = "89ee0efa9d6173bcdfebad7e748439118d9c55c17b9d797a4dc52d02e78f8072"
INPUTS = [
 ("6efb6c8834e5638d048006e2cd59c36bfb31f8e6", ["tests/auth-regression.cjs"]),
 ("984f55ce57b5dbbf09dfb2ae00d0dde6f6c1ef78", ["patches/expansion-resume-v340-v23.patch", "tests/expansion-resume-v340.cjs"]),
 ("20aaac495049b1dbe57d41bda766f3b0f3a25734", ["patches/hero-feedback-v23.patch", "scripts/test-hero-feedback-contract.cjs", "patches/common-skill-persistence-v23.patch", "scripts/test-common-skill-persistence.cjs"]),
 ("dbfedffcc26f944b6e20751e24303131ed18833e", ["patches/cover-navigation-v23.patch", "tests/cover-navigation-layout.cjs", "scripts/verify-cover-browser.py"]),
 ("2236df2df897d68d74c2acb2fc477c8e5091817a", ["tools/apply-guardioes-narrativa.py", "tools/guardioes-narrativa-patch.json", "tests/guardioes-contract.cjs","scripts/verify-guardioes-browser.py","tests/test_verify_guardioes_browser.py"]),
 ("186cddf129aba6a1cf2638069c5a7546babe862c", ["scripts/patch-lab-qa.cjs", "scripts/test-lab-qa.cjs", "scripts/test-lab-precision-contract.cjs"]),
 ("4083a00a7472e67628203bfa731cb25a10e82355", ["design/integrate_ux.py", "design/strux-ux-foundation.css", "design/test_integrate_ux.py","patches/region-rewards-v23.patch","tests/test-region-rewards.cjs","scripts/verify-region-rewards-browser.py","patches/art-zoom-accessibility-v23.patch","tests/test-art-zoom-accessibility.cjs","scripts/verify-art-zoom-browser.py"]),
 ("af6518a209272b8e6e4110e3d4774aeda09d48eb", ["patches/release-labels-v340-v23.patch", "scripts/verify_portal_release.py", "tests/test_verify_portal_release.py"]),
 ("b296f5e3348e2c4290d6a24eb9d15cecd35da145", ["patches/flexao-map-v23.patch", "patches/flexao-parity-v23.patch", "tests/flexao-map-navigation.cjs", "tests/flexao-classic-layout.cjs", "tests/flexao-map-v23-hooks.cjs", "scripts/verify-flexao-browser.py"]),
 ("82e362e820e86cdf8f238d90fef83dba0d4d4bb8", ["patches/flexao-focused-figures-v23.patch", "tests/flexao-focused-figures-v23.cjs"]),
 ("0dfe17af5ea60bab121c9d1ec57839e8b88191db", ["patches/classic-focused-guidance-v23.patch","tests/classic-focused-guidance-v23.cjs"]),
 ("6fe55135e15d12f7e0b5edec59d83d7a6b0693ac", ["patches/supreme-idempotent-reopen-v23.patch","scripts/test-supreme-idempotent-reopen.cjs","patches/supreme-collection-confirmation-v23.patch","scripts/test-supreme-collection-confirmation.cjs"]),
 ("58aca4daf834b6a121491ade91adcc97853afebc", ["tests/flexao-contract.cjs"]),
 ("089fe9122da4e7ff05fbaa21660b2f392d7aede7", ["scripts/verify-composed-cover.py","tests/test_verify_composed_cover.py"]),
 ("118312baeb381fa649e970aa08af390fd216c302", ["patches/boj-lab-feedback-composed-v23.patch","tests/boj-lab-composed-v23.cjs","scripts/verify-lab-browser.py","scripts/lab-browser-harness.js","scripts/lab-browser-scenarios.js","tests/test_verify_lab_browser.py"]),
 ("72ebf61a658cc8237c222bbf7da742c911c29c46", ["scripts/inventory_portal.py","tests/test_inventory_portal.py","docs/inventario-portal-v340-v23.json"]),
 ("ea778b3ade69e6a3123a70d3bbb7f05a7cf9d265", ["scripts/verify-auth-browser.py","scripts/auth-browser-harness.js","scripts/auth-browser-scenarios.js","tests/test_verify_auth_browser.py","patches/auth-signedout-race-v23.patch","tests/auth-signedout-race.cjs"]),
 ("33e9022b594f63949ec45595fa692b55e6a13ff7", ["patches/profile-identity-confirmation-v23.patch","scripts/test-profile-identity-confirmation.cjs"]),
]
TESTS = ["tests/expansion-resume-v340.cjs", "tests/auth-regression.cjs", "tests/cover-navigation-layout.cjs", "tests/guardioes-contract.cjs", "scripts/test-hero-feedback-contract.cjs", "scripts/test-hero-av.cjs", "scripts/test-hero-onboarding.cjs", "scripts/test-hero-powers.cjs", "scripts/test-player-narrative.cjs", "scripts/test-common-skill-persistence.cjs", "tests/flexao-map-navigation.cjs", "tests/flexao-classic-layout.cjs", "tests/flexao-map-v23-hooks.cjs", "tests/flexao-focused-figures-v23.cjs","tests/classic-focused-guidance-v23.cjs","scripts/test-supreme-idempotent-reopen.cjs","tests/flexao-contract.cjs","tests/boj-lab-composed-v23.cjs","scripts/test-supreme-collection-confirmation.cjs","tests/test-region-rewards.cjs","scripts/test-profile-identity-confirmation.cjs","tests/test-art-zoom-accessibility.cjs","tests/auth-signedout-race.cjs"]
def main():
 parser=argparse.ArgumentParser(description=__doc__)
 parser.add_argument("--repository", type=pathlib.Path, required=True, help="Local repository or mirror with all pinned commits available")
 parser.add_argument("--browser", action="store_true", help="Run the isolated cover/UX and Flexao Chromium fixtures instead of only preparing them")
 parser.add_argument("--export", type=pathlib.Path, help="Write only pinned inputs and exact candidate to an existing checkout after verification")
 parser.add_argument("--compose-only", action="store_true", help="Rebuild exact SHA after the independent validate job; requires --export")
 args=parser.parse_args()
 if args.compose_only and not args.export: parser.error("--compose-only requires --export")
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
  for path in ("patches/release-labels-v340-v23.patch","patches/expansion-resume-v340-v23.patch","patches/hero-feedback-v23.patch","patches/cover-navigation-v23.patch","patches/supreme-idempotent-reopen-v23.patch"):
   run("git","apply","--check",path); run("git","apply",path)
  # The single-line common-skill patch has no context. Require exact matching
  # old line and use patch with fuzz disabled to accommodate preceding offsets.
  skill=root/"patches/common-skill-persistence-v23.patch"
  old=[line[1:] for line in skill.read_text().splitlines() if line.startswith("-") and not line.startswith("---")]
  if len(old)!=1 or (root/"index.html").read_text().count(old[0])!=1:
   raise RuntimeError("Common skill patch context differs")
  run("patch","--dry-run","--fuzz=0","-p1","-i",str(skill))
  run("patch","--fuzz=0","-p1","-i",str(skill))
  for path in ("patches/flexao-map-v23.patch","patches/flexao-parity-v23.patch","patches/flexao-focused-figures-v23.patch","patches/classic-focused-guidance-v23.patch"):
   run("git","apply","--check",path); run("git","apply",path)
  run(sys.executable,"tools/apply-guardioes-narrativa.py","--check")
  run(sys.executable,"tools/apply-guardioes-narrativa.py")
  run("node","scripts/patch-lab-qa.cjs","index.html","--check")
  run("node","scripts/patch-lab-qa.cjs","index.html")
  run(sys.executable,"design/integrate_ux.py")
  for path in ("patches/boj-lab-feedback-composed-v23.patch","patches/region-rewards-v23.patch","patches/supreme-collection-confirmation-v23.patch","patches/auth-signedout-race-v23.patch","patches/art-zoom-accessibility-v23.patch","patches/profile-identity-confirmation-v23.patch"):
   run("git","apply","--check",path); run("git","apply",path)
  digest=hashlib.sha256((root/"index.html").read_bytes()).hexdigest()
  if digest!=EXPECTED: raise RuntimeError("Candidate digest differs: "+digest)
  print("Candidate SHA-256:",digest,flush=True)
  def export():
   target=args.export.resolve()
   if target!=repo or not (target/".git").exists(): raise RuntimeError("Export target must be the checked-out repository")
   paths=["index.html"]+[p for _,items in INPUTS for p in items]
   for name in dict.fromkeys(paths):
    src=root/name
    dst=target/name
    if src.is_symlink() or dst.is_symlink() or not src.is_file(): raise RuntimeError("Unexpected export path: "+name)
    dst.parent.mkdir(parents=True,exist_ok=True)
    shutil.copyfile(src,dst)
   if hashlib.sha256((target/"index.html").read_bytes()).hexdigest()!=EXPECTED: raise RuntimeError("Export hash differs")
   print("Exported exact candidate and",len(set(paths))-1,"pinned source/test files.",flush=True)
  if args.compose_only:
   export()
   return
  run(sys.executable,"scripts/verify_portal_release.py")
  run(sys.executable,"-m","unittest","discover","-s","tests","-p","test_verify_portal_release.py","-v")
  run("node","--test",*TESTS)
  run(sys.executable,"-m","unittest","discover","-s","tests","-p","test_verify_composed_cover.py","-v")
  run(sys.executable,"-m","unittest","discover","-s","tests","-p","test_inventory_portal.py","-v")
  run(sys.executable,"-m","unittest","discover","-s","tests","-p","test_verify_guardioes_browser.py","-v")
  run(sys.executable,"-m","unittest","discover","-s","tests","-p","test_verify_auth_browser.py","-v")
  run(sys.executable,"-m","unittest","discover","-s","tests","-p","test_verify_lab_browser.py","-v")
  browser_failures=[]
  for script,folder in (("scripts/verify-composed-cover.py","cover-fixtures"),("scripts/verify-flexao-browser.py","flexao-fixtures"),("scripts/verify-guardioes-browser.py","guardioes-fixtures"),("scripts/verify-auth-browser.py","auth-fixtures"),("scripts/verify-region-rewards-browser.py","region-fixtures"),("scripts/verify-art-zoom-browser.py","zoom-fixtures"),("scripts/verify-lab-browser.py","lab-fixtures")):
   cmd=[sys.executable,script,"--root",str(root),"--expected-sha256",EXPECTED]
   if not args.browser: cmd.extend(["--prepare-only",str(root/folder)])
   try: run(*cmd)
   except subprocess.CalledProcessError:
    browser_failures.append(script)
  run("node","scripts/test-lab-qa.cjs","index.html")
  run("node","scripts/test-lab-precision-contract.cjs","index.html")
  run(sys.executable,"-m","unittest","discover","-s","design","-p","test_integrate_ux.py","-v")
  run(sys.executable,str(scripts/"verify_release.py"),"--root",str(root))
  run(sys.executable,str(scripts/"verify_transformed.py"),"--root",str(root))
  if browser_failures: raise RuntimeError("Failed fixture runners: "+", ".join(browser_failures))
  if args.export: export()
if __name__=="__main__":main()
