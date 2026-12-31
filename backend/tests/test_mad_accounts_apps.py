"""M.A.D. accounts + applications + isolation matrix tests."""
import os
import struct
import uuid
import zlib
import requests
import pytest

BASE = os.environ["REACT_APP_BACKEND_URL"].rstrip("/")
GH = f"{BASE}/api/github"
PASSCODE = "TreeshMAD-test-2026"


def _png_1x1():
    # Minimal valid PNG
    sig = b"\x89PNG\r\n\x1a\n"
    ihdr = b"IHDR" + struct.pack(">IIBBBBB", 1, 1, 8, 2, 0, 0, 0)
    ihdr = b"\x00\x00\x00\x0d" + ihdr + struct.pack(">I", zlib.crc32(ihdr))
    data = zlib.compress(b"\x00\xff\xff\xff")
    idat = b"IDAT" + data
    idat = struct.pack(">I", len(data)) + idat + struct.pack(">I", zlib.crc32(idat))
    iend = b"\x00\x00\x00\x00IEND" + struct.pack(">I", zlib.crc32(b"IEND"))
    return sig + ihdr + idat + iend


@pytest.fixture(scope="session", autouse=True)
def reset_mock():
    requests.post(f"{BASE}/api/mockgh/reset", timeout=10)
    yield


def new_session():
    return requests.Session()


# ---------- helpers ----------
def signup(sess, email, password="Testpass1!", name="Test User"):
    r = sess.post(f"{GH}/account/signup", json={"email": email, "password": password, "name": name})
    return r


def login(sess, email, password="Testpass1!"):
    return sess.post(f"{GH}/account/login", json={"email": email, "password": password})


def admin_signin(sess):
    r = sess.post(f"{GH}/session", json={"passcode": PASSCODE})
    assert r.status_code == 200, r.text
    return sess


# ---------- signed-out session shape ----------
def test_signed_out_session_body_minimal():
    r = requests.get(f"{GH}/session")
    assert r.status_code == 200
    assert r.json() == {"signedIn": False}


# ---------- signup / login flows ----------
def test_signup_creates_session_and_returns_applicant():
    s = new_session()
    r = signup(s, "TEST_a1@example.com")
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["signedIn"] is True
    assert body["role"] == "applicant"
    assert body["account"] == "test_a1@example.com"
    # Session cookie set
    assert "mad_session" in s.cookies.get_dict()


def test_signup_short_password_fails():
    r = signup(new_session(), "TEST_short@example.com", password="short")
    assert r.status_code == 400
    assert r.json().get("code") == "password"


def test_signup_invalid_email_fails():
    r = signup(new_session(), "notanemail")
    assert r.status_code == 400
    assert r.json().get("code") == "email"


def test_signup_missing_name_fails():
    r = new_session().post(f"{GH}/account/signup", json={"email": "TEST_x@example.com", "password": "Testpass1!", "name": ""})
    assert r.status_code == 400
    assert r.json().get("code") == "name"


def test_signup_email_with_confirm_requires_confirmation():
    s = new_session()
    suffix = uuid.uuid4().hex[:8]
    email = f"TEST_needsconfirm_{suffix}@example.com"
    r = signup(s, email)
    assert r.status_code == 200
    body = r.json()
    assert body.get("signedIn") is False
    assert body.get("confirm") is True
    # login should fail with "Confirm your email first."
    r2 = login(s, email)
    assert r2.status_code == 403
    assert r2.json().get("code") == "confirm"
    # confirm via the mock endpoint
    r3 = requests.post(f"{BASE}/api/mockgh/confirm", json={"email": email.lower()})
    assert r3.status_code == 200
    r4 = login(s, email)
    assert r4.status_code == 200
    assert r4.json()["signedIn"] is True


def test_login_wrong_password_fails():
    s = new_session()
    signup(s, "TEST_wpw@example.com")
    r = login(new_session(), "TEST_wpw@example.com", password="WrongPass1!")
    assert r.status_code == 401
    assert r.json().get("code") == "login"


def test_forgot_password_rate_limited_ok():
    r = requests.post(f"{GH}/account/forgot", json={"email": "TEST_forgot@example.com"})
    assert r.status_code == 200
    assert r.json() == {"ok": True}


def test_forgot_invalid_email_fails():
    r = requests.post(f"{GH}/account/forgot", json={"email": "bad"})
    assert r.status_code == 400


# ---------- applications ----------
@pytest.fixture
def applicant_a():
    s = new_session()
    email = f"TEST_appA_{uuid.uuid4().hex[:8]}@example.com"
    r = signup(s, email, name="TEST_ApplicantA")
    assert r.status_code == 200, r.text
    return s


@pytest.fixture
def applicant_b():
    s = new_session()
    email = f"TEST_appB_{uuid.uuid4().hex[:8]}@example.com"
    r = signup(s, email, name="TEST_ApplicantB")
    assert r.status_code == 200
    return s


def _artist_data(name="TEST_Artist"):
    return {
        "name": name, "role": "artist", "location": "NYC", "state": "NY",
        "birthday": "1995-01-01", "photo": "https://picsum.photos/seed/x/900/1200",
        "bg": "", "bgPos": "", "bgPosMobile": "", "bio": "hello", "cashapp": "tester"
    }


def _model_data(name="TEST_Model"):
    return {
        "name": name, "birthday": "1998-05-05", "state": "CA", "division": "women",
        "board": "main", "age": "25", "pronouns": "she/her", "location": "LA",
        "banner": "", "bg-pos": "", "bg-pos-mobile": "", "agency": "", "availability": "",
        "travel": "", "shoe": "", "dress": "", "suit": "", "shirt": "", "pants": "",
        "bra": "", "hair-color": "brown", "hair-length": "long", "hair-texture": "",
        "eye-color": "brown", "skin-tone": "", "ethnicity": "", "tattoos": "", "piercings": "",
        "experience": "", "categories": "", "skills": "", "languages": "", "credits": "",
        "instagram": "", "tiktok": "", "portfolio": "", "video": "", "email": "", "bio": "hi",
        "meas": {"height": 170.0, "bust": 80.0, "waist": 60.0, "hips": 90.0, "inseam": 80.0},
        "photos": [{"url": "https://picsum.photos/seed/p1/900/1200", "kind": "portfolio"}],
        "headshot": "https://picsum.photos/seed/p1/900/1200",
    }


def test_apply_new_artist_success(applicant_a):
    r = applicant_a.post(f"{GH}/apply", json={"type": "artist", "data": _artist_data()})
    assert r.status_code == 200, r.text
    apps = r.json()["apps"]
    assert len(apps) == 1
    assert apps[0]["type"] == "artist"
    assert apps[0]["status"] == "pending"
    assert apps[0]["data"]["name"] == "TEST_Artist"


def test_apply_artist_requires_photo(applicant_a):
    d = _artist_data()
    d["photo"] = ""
    r = applicant_a.post(f"{GH}/apply", json={"type": "artist", "data": d})
    assert r.status_code == 400
    assert r.json().get("code") == "form"


def test_apply_artist_requires_name(applicant_a):
    d = _artist_data()
    d["name"] = ""
    r = applicant_a.post(f"{GH}/apply", json={"type": "artist", "data": d})
    assert r.status_code == 400


def test_apply_model_requires_height():
    s = new_session()
    signup(s, "TEST_m1@example.com", name="TEST_M1")
    d = _model_data()
    d["meas"].pop("height")
    r = s.post(f"{GH}/apply", json={"type": "model", "data": d})
    assert r.status_code == 400


def test_apply_model_success():
    s = new_session()
    signup(s, "TEST_m2@example.com", name="TEST_M2")
    r = s.post(f"{GH}/apply", json={"type": "model", "data": _model_data()})
    assert r.status_code == 200
    apps = r.json()["apps"]
    assert len(apps) == 1
    assert apps[0]["type"] == "model"


def test_apply_edit_sends_alert_and_increments_rev(applicant_a):
    r = applicant_a.post(f"{GH}/apply", json={"type": "artist", "data": _artist_data()})
    app = r.json()["apps"][0]
    app_id, rev = app["id"], app["rev"]
    new_data = _artist_data()
    new_data["bio"] = "updated bio"
    r2 = applicant_a.put(f"{GH}/apply/{app_id}", json={"rev": rev, "data": new_data})
    assert r2.status_code == 200
    updated = r2.json()["apps"][0]
    assert updated["rev"] == rev + 1
    assert "bio" in updated["changed"]


def test_apply_withdraw_and_resend(applicant_a):
    r = applicant_a.post(f"{GH}/apply", json={"type": "artist", "data": _artist_data()})
    app_id = r.json()["apps"][0]["id"]
    r2 = applicant_a.post(f"{GH}/apply/{app_id}/withdraw")
    assert r2.status_code == 200
    assert r2.json()["apps"][0]["status"] == "withdrawn"
    # resend via edit
    r3 = applicant_a.put(f"{GH}/apply/{app_id}", json={"rev": r2.json()["apps"][0]["rev"], "data": _artist_data()})
    assert r3.status_code == 200
    assert r3.json()["apps"][0]["status"] == "pending"


def test_apply_delete(applicant_a):
    r = applicant_a.post(f"{GH}/apply", json={"type": "artist", "data": _artist_data()})
    app_id = r.json()["apps"][0]["id"]
    r2 = applicant_a.delete(f"{GH}/apply/{app_id}")
    assert r2.status_code == 200
    assert r2.json()["apps"] == []


def test_apply_upload_png(applicant_a):
    r = applicant_a.post(f"{GH}/apply-upload", data=_png_1x1(), headers={"Content-Type": "image/png"})
    assert r.status_code == 200
    assert r.json()["url"].startswith("https://")


def test_apply_upload_rejects_non_image(applicant_a):
    r = applicant_a.post(f"{GH}/apply-upload", data=b"not an image", headers={"Content-Type": "image/png"})
    assert r.status_code == 415


# ---------- ISOLATION MATRIX ----------
def test_applicant_cannot_access_other_applicant_form():
    sa = new_session(); signup(sa, "TEST_isoA@example.com", name="TEST_isoA")
    sb = new_session(); signup(sb, "TEST_isoB@example.com", name="TEST_isoB")
    ra = sa.post(f"{GH}/apply", json={"type": "artist", "data": _artist_data("A")})
    a_id = ra.json()["apps"][0]["id"]
    # B tries to PUT/DELETE/withdraw A's form
    r_put = sb.put(f"{GH}/apply/{a_id}", json={"rev": 1, "data": _artist_data("Hack")})
    assert r_put.status_code == 404
    r_wd = sb.post(f"{GH}/apply/{a_id}/withdraw")
    assert r_wd.status_code == 404
    r_del = sb.delete(f"{GH}/apply/{a_id}")
    assert r_del.status_code == 404


FORBIDDEN_FOR_APPLICANT = [
    ("GET", "/repo"),
    ("GET", "/activity"),
    ("GET", "/imagekit-auth"),
    ("POST", "/cloudinary-sign"),
    ("POST", "/alert-test"),
    ("POST", "/link-report"),
    ("GET", "/icon-admin"),
    ("GET", "/apply-admin"),
]


@pytest.mark.parametrize("method,path", FORBIDDEN_FOR_APPLICANT)
def test_applicant_gets_403_on_admin_routes(method, path):
    s = new_session()
    email = f"TEST_iso403_{uuid.uuid4().hex[:8]}@example.com"
    r0 = signup(s, email, name="TEST_iso403")
    assert r0.status_code == 200
    r = s.request(method, f"{GH}{path}", json={} if method == "POST" else None)
    assert r.status_code == 403, f"{method} {path} → {r.status_code} {r.text}"


@pytest.mark.parametrize("method,path", [
    ("GET", "/repo"),
    ("GET", "/activity"),
    ("GET", "/imagekit-auth"),
    ("POST", "/cloudinary-sign"),
    ("POST", "/alert-test"),
    ("POST", "/link-report"),
    ("GET", "/icon-admin"),
    ("GET", "/apply-admin"),
    ("GET", "/apply"),
])
def test_anonymous_gets_401(method, path):
    r = requests.request(method, f"{GH}{path}", json={} if method == "POST" else None)
    assert r.status_code == 401, f"{method} {path} → {r.status_code}"


# ---------- Admin flows ----------
def test_admin_apply_admin_lists_applications():
    # Make sure at least one app exists
    s = new_session()
    signup(s, "TEST_admlist@example.com", name="TEST_admlist")
    s.post(f"{GH}/apply", json={"type": "artist", "data": _artist_data("TEST_AdmArt")})
    adm = new_session()
    admin_signin(adm)
    r = adm.get(f"{GH}/apply-admin")
    assert r.status_code == 200
    data = r.json()
    assert "apps" in data and isinstance(data["apps"], list)
    assert any(a["data"]["name"] == "TEST_AdmArt" for a in data["apps"])


def test_admin_decline_sets_note_visible_to_applicant():
    s = new_session()
    signup(s, "TEST_decline@example.com", name="TEST_decline")
    r = s.post(f"{GH}/apply", json={"type": "artist", "data": _artist_data("TEST_Decline")})
    app = r.json()["apps"][0]
    adm = new_session()
    admin_signin(adm)
    r2 = adm.post(f"{GH}/apply-admin", json={"uid": app["uid"], "id": app["id"], "rev": app["rev"], "action": "decline", "note": "Try again later."})
    assert r2.status_code == 200
    # applicant now sees the note
    r3 = s.get(f"{GH}/apply")
    apps = r3.json()["apps"]
    assert apps[0]["status"] == "declined"
    assert apps[0]["note"] == "Try again later."


def test_admin_stale_review_rejects_edits_while_open():
    s = new_session()
    signup(s, "TEST_stale@example.com", name="TEST_stale")
    r = s.post(f"{GH}/apply", json={"type": "artist", "data": _artist_data("TEST_Stale")})
    app = r.json()["apps"][0]
    # applicant edits in a different tab (rev increments)
    s.put(f"{GH}/apply/{app['id']}", json={"rev": app["rev"], "data": _artist_data("TEST_Stale2")})
    adm = new_session()
    admin_signin(adm)
    # admin using the OLD rev → should get stale 409
    r2 = adm.post(f"{GH}/apply-admin", json={"uid": app["uid"], "id": app["id"], "rev": app["rev"], "action": "start"})
    assert r2.status_code == 409
    assert r2.json().get("code") == "stale"
