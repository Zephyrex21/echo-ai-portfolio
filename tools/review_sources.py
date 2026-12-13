"""Compare approved project documentation to public GitHub blobs. Never import prose."""

import argparse
import base64
import difflib
import hashlib
import json
import os
import re
import sys
import urllib.request
from datetime import date
from pathlib import Path

knowledge = Path(__file__).resolve().parents[1] / "backend" / "knowledge"
registry = knowledge / "sources.json"


def fetch(path):
    request = urllib.request.Request(
        "https://api.github.com/repos/Zephyrex21/" + path,
        headers={"User-Agent": "echo-source-review"},
    )
    if os.getenv("ECHO_REVIEW_TOKEN"):
        request.add_header("Authorization", "Bearer " + os.environ["ECHO_REVIEW_TOKEN"])
    with urllib.request.urlopen(request, timeout=15) as response:
        return json.loads(response.read(1600000))


def decode(data, expected):
    raw = base64.b64decode(data["content"])
    if hashlib.sha1(b"blob %d\0" % len(raw) + raw).hexdigest() != expected:
        raise ValueError("Blob mismatch")
    return raw.decode().splitlines(keepends=True)


def check(source):
    found = re.fullmatch(
        r"https://github.com/Zephyrex21/([\w.-]+)/blob/(?:main|[a-f0-9]{40})/([\w.-]+\.md)",
        source["url"],
        re.I,
    )
    if not found:
        raise ValueError("Unsupported path")
    repo, path = found.groups()
    latest = fetch(repo + "/contents/" + path)
    sha = latest["sha"]
    if sha == source["blob"]:
        return None
    current = decode(latest, sha)
    old = source["blob"]
    previous = decode(fetch(repo + "/git/blobs/" + old), old)
    diff = "".join(difflib.unified_diff(previous, current, fromfile=old, tofile=sha))
    return sha, diff, latest["html_url"]


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--accept", nargs=2, metavar=("ID", "SHA"))
    args = parser.parse_args()
    sources = json.loads(registry.read_text())
    records = json.loads((knowledge / "projects.json").read_text())
    ids = {c["sources"][0] for c in records if c["status"] == "approved"}
    if args.accept:
        key, expected = args.accept
        if key not in ids:
            raise SystemExit("Unknown project")
        change = check(sources[key])
        if not change or change[0] != expected:
            raise SystemExit("Source changed or already reviewed. Check again.")
        sources[key].update(
            blob=expected, retrieved=date.today().isoformat(), url=change[2]
        )
        registry.write_text(json.dumps(sources, ensure_ascii=False, indent=2) + "\n")
        return
    out = Path("source-review")
    out.mkdir(exist_ok=True)
    failures = 0
    for key in sorted(ids):
        try:
            result = check(sources[key])
            if result:
                sha, diff, _ = result
                (out / (key + ".diff")).write_text(diff)
                print(key, "review required", sha)
            else:
                print(key, "unchanged")
        except Exception as error:
            failures += 1
            print(key, "verification failed", type(error).__name__, file=sys.stderr)
    if failures:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
