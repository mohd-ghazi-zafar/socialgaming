import urllib.request
import json
import ssl
import time
import uuid

ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE
BASE_URL = "https://72-61-235-208.sslip.io"

results = []

def req_json(name, method, path, payload=None, token=None):
    headers = {"Content-Type": "application/json", "Accept": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    req = urllib.request.Request(f"{BASE_URL}{path}", data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, context=ctx, timeout=12) as r:
            body = json.loads(r.read().decode("utf-8"))
            results.append((name, method, path, r.status, True))
            print(f"✅ [{r.status}] {method} {path} - {name}")
            return r.status, body
    except urllib.error.HTTPError as e:
        raw = e.read().decode("utf-8")
        try:
            body = json.loads(raw)
        except:
            body = raw
        results.append((name, method, path, e.code, False))
        print(f"⚠️ [{e.code}] {method} {path} - {name} -> {body}")
        return e.code, body

def signup_user(name, phone, password="Password123!"):
    _, otp_res = req_json(f"Send OTP ({name})", "POST", "/api/signuproute/auth/phone/send-otp", {"phone_number": phone})
    otp = otp_res["otp"]
    boundary = "----Boundary" + uuid.uuid4().hex
    fields = {
        "phone_number": phone,
        "otp": otp,
        "password": password,
        "confirm_password": password,
        "name": name,
        "gender": "male",
        "age": "30",
        "role": "user"
    }
    body = "".join(
        [f'--{boundary}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n' for k, v in fields.items()]
    ) + f"--{boundary}--\r\n"

    req = urllib.request.Request(
        f"{BASE_URL}/api/signuproute/auth/phone/signup",
        data=body.encode("utf-8"),
        headers={"Content-Type": f"multipart/form-data; boundary={boundary}", "Accept": "application/json"},
        method="POST"
    )
    with urllib.request.urlopen(req, context=ctx, timeout=12) as r:
        res = json.loads(r.read().decode("utf-8"))
        uid = res.get("unique_id") or res.get("user", {}).get("user_uid")
        results.append((f"Signup ({name})", "POST", "/api/signuproute/auth/phone/signup", r.status, True))
        print(f"✅ [{r.status}] POST /api/signuproute/auth/phone/signup - {name} ({uid})")
        return {"name": name, "user_id": res["user"]["id"], "uada_id": uid, "phone": phone, "password": password}

steve = {"name": "Steve Rogers", "user_id": 11, "uada_id": "G-708092-2026", "password": "Password123!"}
robert = {"name": "Robert Downey", "user_id": 12, "uada_id": "G-230100-2026", "password": "Password123!"}

# 1. Login both
_, steve_login = req_json("Login Steve", "POST", "/api/signuproute/auth/login", {"unique_id": steve["uada_id"], "password": steve["password"]})
steve_token = steve_login["token"]

_, robert_login = req_json("Login Robert", "POST", "/api/signuproute/auth/login", {"unique_id": robert["uada_id"], "password": robert["password"]})
robert_token = robert_login["token"]

# 2. Follow / Friends
req_json("Steve -> Robert Follow Request", "POST", f"/api/follow/request/{robert['user_id']}", {}, steve_token)
_, pend = req_json("Robert Pending Requests", "GET", "/api/follow/requests", None, robert_token)
for r in pend.get("requests", []):
    rid = r.get("request_id") or r.get("id")
    if rid:
        req_json("Robert Accept Request", "PUT", f"/api/follow/accept/{rid}", None, robert_token)
req_json("Steve Following", "GET", "/api/follow/following/my", None, steve_token)
req_json("Robert Followers", "GET", "/api/follow/followers/my", None, robert_token)

# 3. 1-on-1 Chat
_, chat_res = req_json("Start Chat", "POST", f"/api/chatroute/start/{robert['user_id']}", {}, steve_token)
chat_id = chat_res.get("chat", {}).get("id") if isinstance(chat_res, dict) else None
if chat_id:
    _, msg_res = req_json("Send Direct Msg", "POST", f"/api/chatroute/{chat_id}/send", {"message_type": "text", "content": "Hey Robert, ready to test?"}, steve_token)
    mid = msg_res.get("data", {}).get("id")
    req_json("View Chat History", "GET", f"/api/chatroute/{chat_id}/messages", None, robert_token)
    if mid:
        req_json("React Direct Msg", "PUT", f"/api/chatroute/message/{mid}/react", {"emoji": "🔥"}, robert_token)
        req_json("Pin Direct Msg", "PUT", f"/api/chatroute/message/{mid}/pin", None, steve_token)
req_json("View Inbox", "GET", "/api/chatroute/inbox", None, steve_token)

# 4. Group Chat
_, grp_res = req_json("Create Group", "POST", "/api/groupchat/create", {"name": "Avengers Squad", "member_ids": [robert["user_id"]]}, steve_token)
gid = grp_res.get("group", {}).get("id")
req_json("View My Groups", "GET", "/api/groupchat/my-groups", None, robert_token)
if gid:
    req_json("View Group Info", "GET", f"/api/groupchat/{gid}", None, steve_token)
    _, gmsg = req_json("Send Group Msg", "POST", f"/api/groupchat/{gid}/send", {"message_type": "text", "content": "Welcome to Avengers Squad!"}, steve_token)
    gmid = gmsg.get("data", {}).get("id")
    req_json("View Group History", "GET", f"/api/groupchat/{gid}/messages", None, robert_token)
    if gmid:
        req_json("React Group Msg", "PUT", f"/api/groupchat/message/{gmid}/react", {"emoji": "🛡️"}, robert_token)
        req_json("Pin Group Msg", "PUT", f"/api/groupchat/message/{gmid}/pin", None, steve_token)

# 5. Rooms
_, room_res = req_json("Create Room", "POST", "/api/rooms/create", {"room_name": "Stark Tower Lounge", "category": "Game"}, steve_token)
ruid = room_res.get("room", {}).get("room_uid")
req_json("View My Rooms", "GET", "/api/rooms/my-rooms", None, steve_token)
if ruid:
    req_json("Add Robert to Room", "POST", f"/api/rooms/{ruid}/members", {"user_id": robert["user_id"]}, steve_token)
    req_json("View Available Seats", "GET", f"/api/rooms/{ruid}/seats/available", None, steve_token)
    req_json("Mute Robert in Room", "PATCH", f"/api/rooms/{ruid}/mute-member", {"target_user_id": robert["user_id"]}, steve_token)
    req_json("Remove Robert from Room", "DELETE", f"/api/rooms/{ruid}/members/{robert['user_id']}", None, steve_token)
    req_json("Delete Room", "DELETE", f"/api/rooms/delete/{ruid}", None, steve_token)

passed = sum(1 for r in results if r[4])
print(f"\nSUMMARY: {passed}/{len(results)} passed")
print("CREDENTIALS:")
print(json.dumps([steve, robert], indent=2))
