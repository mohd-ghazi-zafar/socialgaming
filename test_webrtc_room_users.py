import urllib.request
import json
import ssl
import time
import uuid

ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE
BASE_URL = "https://72-61-235-208.sslip.io"

def req_json(method, path, payload=None, token=None):
    headers = {"Content-Type": "application/json", "Accept": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    req = urllib.request.Request(f"{BASE_URL}{path}", data=data, headers=headers, method=method)
    with urllib.request.urlopen(req, context=ctx, timeout=12) as r:
        return r.status, json.loads(r.read().decode("utf-8"))

def signup_user(name, phone, password="Password123!"):
    _, otp_res = req_json("POST", "/api/signuproute/auth/phone/send-otp", {"phone_number": phone})
    otp = otp_res["otp"]
    b = "----B" + uuid.uuid4().hex
    fields = {
        "phone_number": phone,
        "otp": otp,
        "password": password,
        "confirm_password": password,
        "name": name,
        "gender": "male",
        "age": "26",
        "role": "user"
    }
    body = "".join([f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n' for k, v in fields.items()]) + f"--{b}--\r\n"
    req = urllib.request.Request(
        f"{BASE_URL}/api/signuproute/auth/phone/signup",
        data=body.encode("utf-8"),
        headers={"Content-Type": f"multipart/form-data; boundary={b}", "Accept": "application/json"},
        method="POST"
    )
    with urllib.request.urlopen(req, context=ctx, timeout=12) as r:
        res = json.loads(r.read().decode("utf-8"))
        uid = res.get("unique_id") or res.get("user", {}).get("user_uid")
        return {"name": name, "user_id": res["user"]["id"], "uada_id": uid, "password": password, "token": res["token"]}

ts = str(int(time.time()))[-4:]
u1 = signup_user("Tony Stark", f"+919844{ts}01")
u2 = signup_user("Bruce Banner", f"+919844{ts}02")
u3 = signup_user("Thor Odinson", f"+919844{ts}03")

# Create room as Tony Stark
_, room_res = req_json("POST", "/api/rooms/create", {"room_name": "WebRTC Audio Test Room"}, u1["token"])
room_uid = room_res["room"]["room_uid"]

# Add Bruce Banner and Thor Odinson
req_json("POST", f"/api/rooms/{room_uid}/members", {"user_id": u2["user_id"]}, u1["token"])
req_json("POST", f"/api/rooms/{room_uid}/members", {"user_id": u3["user_id"]}, u1["token"])

# Verify room live stage & chat
_, stage_res = req_json("GET", f"/api/roomlive/{room_uid}/stage", None, u1["token"])
_, msg_res = req_json("POST", f"/api/roomlive/{room_uid}/send", {"message_type": "text", "content": "WebRTC audio room is live!"}, u1["token"])

print("ROOM CREATED:", room_uid)
print("STAGE OK:", "data" in stage_res or "room_uid" in str(stage_res))
print("CHAT OK:", msg_res.get("data", {}).get("id") is not None)
print("CREDENTIALS:")
print(json.dumps([
    {"name": u["name"], "user_id": u["user_id"], "uada_id": u["uada_id"], "password": u["password"]}
    for u in (u1, u2, u3)
], indent=2))
