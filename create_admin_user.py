import urllib.request
import json
import ssl
import time
import uuid

ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE
BASE = "https://72-61-235-208.sslip.io"

phone = f"+919899{str(int(time.time()))[-4:]}99"
otp_req = urllib.request.Request(
    f"{BASE}/api/signuproute/auth/phone/send-otp",
    data=json.dumps({"phone_number": phone}).encode("utf-8"),
    headers={"Content-Type": "application/json"}
)
otp = json.loads(urllib.request.urlopen(otp_req, context=ctx).read())["otp"]

b = "----B" + uuid.uuid4().hex
fields = {
    "phone_number": phone,
    "otp": otp,
    "password": "AdminPassword123!",
    "confirm_password": "AdminPassword123!",
    "name": "Admin User",
    "gender": "male",
    "age": "30",
    "role": "admin"
}
body = "".join(
    [f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n' for k, v in fields.items()]
) + f"--{b}--\r\n"

signup_req = urllib.request.Request(
    f"{BASE}/api/signuproute/auth/phone/signup",
    data=body.encode("utf-8"),
    headers={"Content-Type": f"multipart/form-data; boundary={b}"}
)
res = json.loads(urllib.request.urlopen(signup_req, context=ctx).read())
print(json.dumps({
    "user_id": res["user"]["id"],
    "uada_id": res.get("unique_id") or res["user"].get("user_uid"),
    "role": res["user"].get("role"),
    "phone": phone,
    "password": "AdminPassword123!"
}, indent=2))
