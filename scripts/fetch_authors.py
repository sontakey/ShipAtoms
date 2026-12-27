"""Fetch only public account fields. Use --refresh to replace the local cache."""

import sys
from concurrent.futures import ThreadPoolExecutor

from enrich import cache, get, json, projects

keys = [
    "login",
    "name",
    "type",
    "avatar_url",
    "bio",
    "blog",
    "location",
    "company",
    "twitter_username",
    "followers",
    "public_repos",
    "html_url",
]
directory = cache / "authors"
directory.mkdir(exist_ok=True)


def fetch(owner):
    path = directory / (owner + ".json")
    if path.exists() and "--refresh" not in sys.argv:
        return
    obj = get("users/" + owner)
    if obj.get("login", "").lower() != owner:
        raise ValueError(owner)
    path.write_text(json.dumps({key: obj.get(key) for key in keys}))


if __name__ == "__main__":
    if get("user")["login"] != "sontakey":
        raise SystemExit("Select sontakey first")
    with ThreadPoolExecutor(4) as pool:
        list(
            pool.map(fetch, sorted({p["repo"].split("/")[0].lower() for p in projects}))
        )
