"""Keep small public text files locally for source review. Do not publish upstream prose."""

from urllib.parse import quote

from enrich import P, base64, cache, concurrent, get, json


def review(item):
    key, s = item
    dest = cache / (key + ".review")
    if dest.exists() and json.loads(dest.read_text()).get("_platformio") == s[
        "files"
    ].get("PlatformIO"):
        return
    out = {"_platformio": s["files"].get("PlatformIO")}
    for label in [
        "Setup guide",
        "License",
        "PlatformIO",
        "Python package",
        "Node package",
    ]:
        path = s["files"].get(label)
        if not path or path.endswith(".pdf"):
            continue
        obj = get(
            "repos/" + s["repo"] + "/contents/" + quote(path) + "?ref=" + s["sha"]
        )
        if obj.get("content"):
            out[label] = base64.b64decode(obj["content"]).decode(errors="replace")
    dest.write_text(json.dumps(out))


if get("user")["login"] != "sontakey":
    raise SystemExit("Select the sontakey account first.")
with concurrent.futures.ThreadPoolExecutor(5) as pool:
    list(pool.map(review, json.loads(P("data/sources.json").read_text()).items()))
