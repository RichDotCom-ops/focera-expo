#!/usr/bin/env python3
"""Upload Focera's IPA to App Store Connect via the Build Uploads API.

Resumable: progress is saved to upload-state.json next to this script;
an existing buildUpload for the same version is reused instead of duplicated.
No secrets are embedded; the ASC .p8 key is read from disk at runtime.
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
IPA_PATH = os.path.expanduser("~/workspace/focera-expo/build-d714bcdd.ipa")
SHORT_VERSION = "1.0.0"
BUNDLE_VERSION = "7"
STATE_PATH = os.path.expanduser("~/workspace/focera-expo/upload-state.json")


def make_token():
    with open(KEY_PATH) as f:
        key = f.read()
    now = int(time.time())
    payload = {
        "iss": ISSUER_ID,
        "iat": now,
        "exp": now + 19 * 60,
        "aud": "appstoreconnect-v1",
    }
    return jwt.encode(payload, key, algorithm="ES256", headers={"kid": KEY_ID, "typ": "JWT"})


class ASC:
    def __init__(self):
        self.token = make_token()
        self.token_at = time.time()

    def headers(self):
        if time.time() - self.token_at > 15 * 60:
            self.token = make_token()
            self.token_at = time.time()
        return {"Authorization": f"Bearer {self.token}", "Content-Type": "application/json"}

    def call(self, method, path, body=None, params=None):
        url = path if path.startswith("http") else BASE + path
        r = None
        for attempt in range(5):
            try:
                r = requests.request(method, url, headers=self.headers(),
                                     json=body if body is not None else None,
                                     params=params, timeout=120)
                break
            except (requests.exceptions.Timeout, requests.exceptions.ConnectionError) as e:
                print(f"  transient error ({e.__class__.__name__}), retry {attempt + 1}/5")
                time.sleep(5 * (attempt + 1))
        if r is None:
            raise SystemExit("request failed after retries")
        if r.status_code >= 400:
            print(f"ERROR {method} {path} -> {r.status_code}")
            try:
                print(json.dumps(r.json(), indent=2)[:4000])
            except Exception:
                print(r.text[:2000])
            raise SystemExit(1)
        return r.json() if r.text else {}


def load_state():
    if os.path.exists(STATE_PATH):
        with open(STATE_PATH) as f:
            return json.load(f)
    return {}


def save_state(state):
    with open(STATE_PATH, "w") as f:
        json.dump(state, f, indent=2)


def find_existing_upload(asc):
    """Return an existing buildUpload dict for this app+version, or None."""
    data = asc.call("GET", f"/v1/apps/{APP_ID}/buildUploads",
                    params={"limit": 50})
    for item in data.get("data", []):
        a = item.get("attributes", {})
        if (a.get("cfBundleShortVersionString") == SHORT_VERSION
                and a.get("cfBundleVersion") == BUNDLE_VERSION
                and a.get("platform") == "IOS"):
            return item
    return None


def main():
    asc = ASC()
    state = load_state()
    file_size = os.path.getsize(IPA_PATH)
    file_name = os.path.basename(IPA_PATH)
    print(f"IPA: {file_name} ({file_size} bytes)")

    # --- buildUpload -----------------------------------------------------
    upload_id = state.get("buildUploadId")
    if not upload_id:
        existing = find_existing_upload(asc)
        if existing:
            upload_id = existing["id"]
            print(f"Reusing existing buildUpload {upload_id} "
                  f"(state={existing['attributes'].get('state')})")
        else:
            body = {"data": {
                "type": "buildUploads",
                "attributes": {
                    "cfBundleShortVersionString": SHORT_VERSION,
                    "cfBundleVersion": BUNDLE_VERSION,
                    "platform": "IOS",
                },
                "relationships": {"app": {"data": {"type": "apps", "id": APP_ID}}},
            }}
            resp = asc.call("POST", "/v1/buildUploads", body)
            upload_id = resp["data"]["id"]
            print(f"Created buildUpload {upload_id} "
                  f"(state={resp['data']['attributes'].get('state')})")
        state["buildUploadId"] = upload_id
        save_state(state)

    # --- buildUploadFile -------------------------------------------------
    file_id = state.get("buildUploadFileId")
    upload_ops = state.get("uploadOperations")
    if not file_id:
        # check whether the upload already has files (resume case)
        files = asc.call("GET", f"/v1/buildUploads/{upload_id}/buildUploadFiles",
                         params={"limit": 10})
        existing_file = None
        for f in files.get("data", []):
            if f["attributes"].get("fileName") == file_name:
                existing_file = f
                break
        if existing_file:
            file_id = existing_file["id"]
            upload_ops = existing_file["attributes"].get("uploadOperations") or []
            print(f"Reusing existing buildUploadFile {file_id}")
        else:
            body = {"data": {
                "type": "buildUploadFiles",
                "attributes": {"fileName": file_name, "fileSize": file_size,
                               "assetType": "ASSET", "uti": "com.apple.ipa"},
                "relationships": {
                    "buildUpload": {"data": {"type": "buildUploads", "id": upload_id}}
                },
            }}
            resp = asc.call("POST", "/v1/buildUploadFiles", body)
            file_id = resp["data"]["id"]
            upload_ops = resp["data"]["attributes"].get("uploadOperations") or []
            print(f"Created buildUploadFile {file_id} with {len(upload_ops)} upload operations")
        state["buildUploadFileId"] = file_id
        state["uploadOperations"] = upload_ops
        save_state(state)

    # --- chunk uploads ---------------------------------------------------
    if not state.get("chunksDone"):
        with open(IPA_PATH, "rb") as fh:
            for i, op in enumerate(upload_ops):
                offset = op["offset"]
                length = op["length"]
                fh.seek(offset)
                chunk = fh.read(length)
                hdrs = {h["name"]: h["value"] for h in op.get("requestHeaders", [])}
                r = requests.put(op["url"], data=chunk, headers=hdrs, timeout=600)
                if r.status_code >= 400:
                    print(f"Chunk {i} (offset {offset}, len {length}) FAILED: {r.status_code}")
                    print(r.text[:1000])
                    raise SystemExit(1)
                print(f"Chunk {i + 1}/{len(upload_ops)} uploaded "
                      f"(offset {offset}, {length} bytes) -> {r.status_code}")
        state["chunksDone"] = True
        save_state(state)
    else:
        print("Chunks already uploaded per state file; skipping PUTs.")

    # --- mark uploaded ---------------------------------------------------
    if not state.get("markedUploaded"):
        body = {"data": {
            "type": "buildUploadFiles",
            "id": file_id,
            "attributes": {"uploaded": True},
        }}
        asc.call("PATCH", f"/v1/buildUploadFiles/{file_id}", body)
        state["markedUploaded"] = True
        save_state(state)
        print("buildUploadFile marked uploaded=true")
    else:
        print("File already marked uploaded per state file.")

    # --- poll ------------------------------------------------------------
    for attempt in range(10):
        up = asc.call("GET", f"/v1/buildUploads/{upload_id}")
        st = up["data"]["attributes"].get("state")
        print(f"[poll {attempt}] buildUpload state: {st}")
        if st in ("COMPLETE", "FAILED"):
            print(json.dumps(up["data"]["attributes"], indent=2)[:2000])
            break
        time.sleep(20)

    builds = asc.call("GET", f"/v1/apps/{APP_ID}/builds",
                      params={"limit": 5, "sort": "-uploadedDate"})
    print("Recent app builds:")
    for b in builds.get("data", []):
        a = b["attributes"]
        print(f"  build {a.get('version')} processingState={a.get('processingState')} "
              f"uploaded={a.get('uploadedDate')} id={b['id']}")

    print(f"RESULT buildUploadId={upload_id} fileId={file_id}")


if __name__ == "__main__":
    main()
