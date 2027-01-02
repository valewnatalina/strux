#!/usr/bin/env python3
"""Reproduce the isolated authentication/progress candidate on the stage-05 main."""
import argparse
import hashlib
import io
import pathlib
import re
import subprocess
import tarfile
import tempfile

BASE = "42a0958d5321dc451af9a10cd95c23ac13c24e4c"
AUTH = "ea778b3ade69e6a3123a70d3bbb7f05a7cf9d265"
PROGRESS = "984f55ce57b5dbbf09dfb2ae00d0dde6f6c1ef78"
BASE_SHA = "fa73657cdea965c0e8963cfaf22024cf00496df2e5f6230a5acd313263710a21"
CANDIDATE_SHA = "c57072ad87153d7e7268a4493ca81587b5ef6fc66765b56816657a6407d39a1f"
AUTH_FILES = (
    "tests/auth-regression.cjs", "tests/auth-signedout-race.cjs",
    "patches/auth-signedout-race-v23.patch", "tests/test_verify_auth_browser.py",
    "scripts/verify-auth-browser.py", "scripts/auth-browser-harness.js",
    "scripts/auth-browser-scenarios.js",
)
PROGRESS_FILES = ("tests/expansion-resume-v340.cjs", "patches/expansion-resume-v340-v23.patch")
CONTRACTS = (
    ("tests/auth-regression.cjs", 8, 8),
    ("tests/auth-signedout-race.cjs", 2, 6),
    ("tests/expansion-resume-v340.cjs", 4, 10),
)
UPSTREAM = (
    "test-academic-flex-bank", "test-classic-banks-05", "test-hero-av",
    "test-hero-cinematics", "test-hero-onboarding", "test-hero-powers",
    "test-lab-precision-contract", "test-lab-qa", "test-player-narrative",
    "test-realm-ambience",
)


def git(repo, *args):
    return subprocess.check_output(["git", "-C", str(repo), *args], timeout=120)


def assert_digest(root, expected):
    digest = hashlib.sha256((root / "index.html").read_bytes()).hexdigest()
    if digest != expected:
        raise RuntimeError(f"Unexpected HTML SHA-256: {digest}")


def materialize(repo, root):
    root.mkdir()
    with tarfile.open(fileobj=io.BytesIO(git(repo, "archive", BASE))) as archive:
        archive.extractall(root, filter="data")
    for commit, files in ((AUTH, AUTH_FILES), (PROGRESS, PROGRESS_FILES)):
        for rel in files:
            dest = root / rel
            dest.parent.mkdir(parents=True, exist_ok=True)
            if dest.exists():
                raise RuntimeError(f"Fixture collision: {rel}")
            dest.write_bytes(git(repo, "show", f"{commit}:{rel}"))
    assert_digest(root, BASE_SHA)


def run(args, root, **kwargs):
    return subprocess.run(args, cwd=root, timeout=120, check=True, **kwargs)


def contracts(root, candidate):
    for path, before, after in CONTRACTS:
        expected = after if candidate else before
        proc = subprocess.run(
            ["node", "--test", "--test-reporter=tap", path], cwd=root,
            stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, timeout=60,
        )
        print(proc.stdout, end="", flush=True)
        observed = {}
        for key in ("tests", "pass", "fail"):
            found = re.findall(rf"^# {key} (\d+)$", proc.stdout, re.M)
            if len(found) != 1:
                raise RuntimeError(f"Incomplete test report: {path}, {key}")
            observed[key] = int(found[0])
        if observed != {"tests": after, "pass": expected, "fail": after - expected}:
            raise RuntimeError(f"Unexpected result: {path}: {observed}")
        if proc.returncode != (0 if expected == after else 1):
            raise RuntimeError(f"Unexpected test exit code: {path}: {proc.returncode}")


def browser(root, sha):
    run(["python3", "scripts/verify-auth-browser.py", "--root", str(root),
         "--expected-sha256", sha], root)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--repository", type=pathlib.Path, required=True)
    parser.add_argument("--browser", action="store_true")
    args = parser.parse_args()
    repo = args.repository.resolve()
    with tempfile.TemporaryDirectory(prefix="strux-auth-progress-") as folder:
        root = pathlib.Path(folder) / "tree"
        materialize(repo, root)
        contracts(root, False)
        if args.browser:
            browser(root, BASE_SHA)
        for rel in (AUTH_FILES[2], PROGRESS_FILES[1]):
            run(["git", "apply", "--check", rel], root)
            run(["git", "apply", rel], root)
        assert_digest(root, CANDIDATE_SHA)
        contracts(root, True)
        run(["python3", "-m", "unittest", "discover", "-s", "tests",
             "-p", "test_verify_auth_browser.py", "-v"], root)
        for name in UPSTREAM:
            run(["node", f"scripts/{name}.cjs"], root, stdout=subprocess.DEVNULL)
            print(f"Upstream PASS: {name}", flush=True)
        if args.browser:
            browser(root, CANDIDATE_SHA)
        print("PASS: main 14/24, candidate 24/24, 7/7 extractor, 10/10 upstream."
              + (" Browser 20/20 for each snapshot." if args.browser
                 else " Browser not run."), flush=True)


if __name__ == "__main__":
    main()
