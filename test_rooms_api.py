import urllib.request
import json
import ssl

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
    try:
        with urllib.request.urlopen(req, context=ctx, timeout=12) as r:
            return r.status, json.loads(r.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8")
        try:
            return e.code, json.loads(body)
        except:
            return e.code, body

# 1. Login Captain Sam Wilson & Steve Rogers
_, sam_login = req_json("POST", "/api/signuproute/auth/login", {"unique_id": "G-176007-2026", "password": "Password123!"})
sam_token = sam_login["token"]
sam_id = sam_login["user"]["id"]

_, steve_login = req_json("POST", "/api/signuproute/auth/login", {"unique_id": "G-297936-2026", "password": "Password123!"})
steve_token = steve_login["token"]
steve_id = steve_login["user"]["id"]

print(f"Logged in Sam (id={sam_id}) & Steve (id={steve_id})")

# 2. Create Room
s_create, r_create = req_json("POST", "/api/rooms/create", {"room_name": "Avengers Voice Lounge", "category": "Game"}, sam_token)
print(f"1. POST /api/rooms/create -> {s_create} | {r_create}")
room_uid = r_create.get("room", {}).get("room_uid") or r_create.get("data", {}).get("room_uid") or r_create.get("room_uid")

# 3. View My Rooms
s_my, r_my = req_json("GET", "/api/rooms/my-rooms", None, sam_token)
print(f"2. GET /api/rooms/my-rooms -> {s_my} | total={r_my.get('total') if isinstance(r_my, dict) else r_my}")

if not room_uid:
    print("No room_uid created; skipping room-specific endpoints.")
else:
    # 4. Add Member
    s_add, r_add = req_json("POST", f"/api/rooms/{room_uid}/members", {"user_id": steve_id}, sam_token)
    print(f"3. POST /api/rooms/{room_uid}/members -> {s_add} | {r_add}")

    # 5. View Available Seats
    s_seats, r_seats = req_json("GET", f"/api/rooms/{room_uid}/seats/available", None, sam_token)
    print(f"4. GET /api/rooms/{room_uid}/seats/available -> {s_seats} | {r_seats}")

    # 6. Add Room Seats
    s_add_seats, r_add_seats = req_json("POST", f"/api/rooms/{room_uid}/seats", {"seats_to_add": 2}, sam_token)
    print(f"5. POST /api/rooms/{room_uid}/seats -> {s_add_seats} | {r_add_seats}")

    # 7. Lock Seat
    s_lock, r_lock = req_json("PATCH", f"/api/rooms/{room_uid}/seats/lock", {"seat_no": 2}, sam_token)
    print(f"6. PATCH /api/rooms/{room_uid}/seats/lock -> {s_lock} | {r_lock}")

    # 8. Mute Seat
    s_mute_seat, r_mute_seat = req_json("PATCH", f"/api/rooms/{room_uid}/seats/mute", {"seat_no": 2}, sam_token)
    print(f"7. PATCH /api/rooms/{room_uid}/seats/mute -> {s_mute_seat} | {r_mute_seat}")

    # 9. Mute Member
    s_mute_mem, r_mute_mem = req_json("PATCH", f"/api/rooms/{room_uid}/mute-member", {"target_user_id": steve_id}, sam_token)
    print(f"8. PATCH /api/rooms/{room_uid}/mute-member -> {s_mute_mem} | {r_mute_mem}")

    # 10. Assign Group Leader
    s_leader, r_leader = req_json("PATCH", f"/api/rooms/{room_uid}/group-leader", {"target_user_id": steve_id}, sam_token)
    print(f"9. PATCH /api/rooms/{room_uid}/group-leader -> {s_leader} | {r_leader}")

    # 11. Kick Member from Seat
    s_kick, r_kick = req_json("PATCH", f"/api/rooms/{room_uid}/seats/kick", {"target_user_id": steve_id}, sam_token)
    print(f"10. PATCH /api/rooms/{room_uid}/seats/kick -> {s_kick} | {r_kick}")

    # 12. Remove Member
    s_rem, r_rem = req_json("DELETE", f"/api/rooms/{room_uid}/members/{steve_id}", None, sam_token)
    print(f"11. DELETE /api/rooms/{room_uid}/members/{steve_id} -> {s_rem} | {r_rem}")

    # 13. Delete Room
    s_del, r_del = req_json("DELETE", f"/api/rooms/delete/{room_uid}", None, sam_token)
    print(f"12. DELETE /api/rooms/delete/{room_uid} -> {s_del} | {r_del}")
