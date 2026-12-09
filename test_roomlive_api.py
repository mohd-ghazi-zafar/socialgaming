import urllib.request
import json
import ssl

ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE
BASE_URL = "https://72-61-235-208.sslip.io"

def req_json(name, method, path, payload=None, token=None):
    headers = {"Content-Type": "application/json", "Accept": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    req = urllib.request.Request(f"{BASE_URL}{path}", data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, context=ctx, timeout=12) as r:
            body = json.loads(r.read().decode("utf-8"))
            print(f"✅ [{r.status}] {method} {path} - {name}")
            return r.status, body
    except urllib.error.HTTPError as e:
        raw = e.read().decode("utf-8")
        try:
            body = json.loads(raw)
        except:
            body = raw
        print(f"❌ [{e.code}] {method} {path} - {name} -> {body}")
        return e.code, body

_, steve_login = req_json("Login Steve", "POST", "/api/signuproute/auth/login", {"unique_id": "G-708092-2026", "password": "Password123!"})
t = steve_login["token"]

_, r_create = req_json("Create Room", "POST", "/api/rooms/create", {"room_name": "LiveChat Test Room"}, t)
ruid = r_create.get("room", {}).get("room_uid")

if ruid:
    req_json("Get Stage", "GET", f"/api/roomlive/{ruid}/stage", None, t)
    req_json("Get Messages", "GET", f"/api/roomlive/{ruid}/messages", None, t)
    _, s_msg = req_json("Send Message", "POST", f"/api/roomlive/{ruid}/send", {"message_type": "text", "content": "Hello live room!"}, t)
    mid = s_msg.get("data", {}).get("id") if isinstance(s_msg, dict) else None
    if mid:
        req_json("React Message", "PUT", f"/api/roomlive/{ruid}/message/{mid}/react", {"emoji": "🔥"}, t)
        req_json("Pin Message", "PUT", f"/api/roomlive/{ruid}/message/{mid}/pin", None, t)
        req_json("Delete Message", "DELETE", f"/api/roomlive/{ruid}/message/{mid}", None, t)
    req_json("Delete Room", "DELETE", f"/api/rooms/delete/{ruid}", None, t)
