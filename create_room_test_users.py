import urllib.request
import json
import ssl
import time
import uuid

ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE
BASE_URL = "https://72-61-235-208.sslip.io"

def post_json(path, payload):
    req = urllib.request.Request(
        f"{BASE_URL}{path}",
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json", "Accept": "application/json"},
        method="POST"
    )
    with urllib.request.urlopen(req, context=ctx, timeout=12) as r:
        return json.loads(r.read().decode("utf-8"))

def create_user(name, phone, password="Password123!"):
    otp = post_json("/api/signuproute/auth/phone/send-otp", {"phone_number": phone})["otp"]
    boundary = "----Boundary" + uuid.uuid4().hex
    fields = {
        "phone_number": phone,
        "otp": otp,
        "password": password,
        "confirm_password": password,
        "name": name,
        "gender": "male",
        "age": "28",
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
        login_res = post_json("/api/signuproute/auth/login", {"unique_id": uid, "password": password})
        return {
            "name": name,
            "user_id": res.get("user", {}).get("id"),
            "uada_id": uid,
            "phone": phone,
            "password": password,
            "login_ok": "token" in login_res
        }

ts = str(int(time.time()))[-4:]
u1 = create_user("Captain Sam Wilson", f"+919822{ts}01")
u2 = create_user("Steve Rogers", f"+919822{ts}02")
print(json.dumps([u1, u2], indent=2))
