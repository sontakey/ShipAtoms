"""Run from repository root. Cache immutable source material for editorial review."""

import base64
import concurrent.futures
import json
import pathlib
import subprocess
import time

P = pathlib.Path
cache = P(".cache")
cache.mkdir(parents=True, exist_ok=True)
projects = json.loads(P("data/projects.json").read_text())


def get(path):
    for attempt in range(3):
        r = subprocess.run(["gh", "api", path], check=False, capture_output=True)
        if not r.returncode:
            return json.loads(r.stdout)
        if b"404" in r.stderr:
            return {}
        time.sleep(2**attempt)
    raise RuntimeError(path + str(r.stderr[:120]))


def fetch(p):
    key = p["slug"]
    file = cache / (key + ".json")
    if file.exists():
        return
    root = "repos/" + p["repo"]
    meta = get(root)
    if not meta or meta["private"]:
        print(key, "unavailable", flush=True)
        return
    tree = get(root + "/git/trees/HEAD?recursive=1")
    sha = tree["sha"]
    read = get(root + "/readme?ref=" + sha)
    text = base64.b64decode(read.get("content", "")).decode(errors="replace")
    file.write_text(
        json.dumps(
            {"meta": meta, "tree": tree, "readme": text, "path": read.get("path")}
        )
    )


if __name__ == "__main__":
    if get("user")["login"] != "sontakey":
        raise SystemExit("Select the sontakey account first.")
    with concurrent.futures.ThreadPoolExecutor(6) as pool:
        failed = False
        for f in concurrent.futures.as_completed(
            [pool.submit(fetch, p) for p in projects]
        ):
            if f.exception():
                print(f.exception(), flush=True)
                failed = True
        if failed:
            raise SystemExit(1)
