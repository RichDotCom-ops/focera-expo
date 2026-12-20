#!/usr/bin/env python3
"""Assign Focera build 8 to the TestFlight 'Internal Testers' group and verify.

Run AFTER upload_ipa.py has completed and Apple's build processing is VALID.
Finds the build (version 1.0.0, build number 8) via the ASC API, POSTs it to
the beta group's builds relationship, then lists the group's builds to verify.
No secrets embedded; the ASC .p8 key is read from disk at runtime.
"""
import json
import os
import sys
import time

import jwt
import requests

BASE = "https://api.appstoreconnect.apple.com"
KEY_ID = "35F5X9BR7F"
ISSUER_ID = "371cb86e-f700-4728-aa98-3545c34cf6cc"
KEY_PATH = os.path.expanduser("~/workspace/focera-expo/cert/AuthKey_35F5X9BR7F.p8")
APP_ID = "6849356708"
GROUP_ID = "79ffcb3a-5e54-4041-8c75-7a24df627beb"
SHORT_VERSION = "1.0.0"
BUNDLE_VERSION = "8"


def make_token():
    with open(KEY_PATH) as f:
        key = f.read()
    now = int(time.time())
    payload = {"iss": ISSUER_ID, "iat": now, "exp": now + 19 * 60,
               "aud": "appstoreconnect-v1"}
    return jwt.encode(payload, key, algorithm="ES256",
                      headers={"kid": KEY_ID, "typ": "JWT"})


def call(method, path, body=None, params=None, ok=(200, 201, 204)):
    url = path if path.startswith("http") else BASE + path
    headers = {"Authorization": f"Bearer {make_token()}",
               "Content-Type": "application/json"}
    r = requests.request(method, url, headers=headers,
                         json=body if body is not None else None,
                         params=params, timeout=120)
    if r.status_code not in ok:
        print(f"ERROR {method} {path} -> {r.status_code}")
        print(r.text[:3000])
        raise SystemExit(1)
    return r.json() if r.text else {}


def main():
    builds = call("GET", f"/v1/apps/{APP_ID}/builds", params={"limit": 50})
    target = None
    for b in builds.get("data", []):
        a = b.get("attributes", {})
        if a.get("version") == BUNDLE_VERSION:
            target = b
            break
    if not target:
        print(f"Build {BUNDLE_VERSION} not found among app builds yet.")
        raise SystemExit(2)
    a = target["attributes"]
    print(f"Found build id={target['id']} version={a.get('version')} "
          f"processingState={a.get('processingState')} "
          f"uploaded={a.get('uploadedDate')}")
    if a.get("processingState") != "VALID":
        print("Build is not VALID yet; assign after processing completes.")
        raise SystemExit(3)

    body = {"data": [{"type": "builds", "id": target["id"]}]}
    call("POST", f"/v1/betaGroups/{GROUP_ID}/relationships/builds", body)
    print(f"POSTed build {BUNDLE_VERSION} to beta group {GROUP_ID}")

    group_builds = call("GET", f"/v1/betaGroups/{GROUP_ID}/builds",
                        params={"limit": 50})
    versions = []
    found = False
    for b in group_builds.get("data", []):
        ba = b.get("attributes", {})
        versions.append(ba.get("version"))
        if b["id"] == target["id"]:
            found = True
    print(f"Group builds now: {sorted(v for v in versions if v)}")
    print(f"RESULT build {BUNDLE_VERSION} assigned to Internal Testers: {found}")
    if not found:
        raise SystemExit(4)


if __name__ == "__main__":
    main()
