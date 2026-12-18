"""Cat Clock: a tiny Flask site that shows the time in Thailand and Barnstaple."""
from datetime import datetime
from zoneinfo import ZoneInfo

from flask import Flask, jsonify, render_template

app = Flask(__name__)

# ---- Change these to personalise it -------------------------------------
HER_NAME = "ruby"          # shown in the greeting: "Hi love"
YOUR_NAME = "josh"  # used in "your person is probably asleep"
HER_PLACE = {"label": "Thailand", "tz": "Asia/Bangkok"}
YOUR_PLACE = {"label": "Barnstaple", "tz": "Europe/London"}
# --------------------------------------------------------------------------


def snapshot():
    """Current times and the gap between the two places (DST aware)."""
    utc_now = datetime.now(ZoneInfo("UTC"))
    her = utc_now.astimezone(ZoneInfo(HER_PLACE["tz"]))
    him = utc_now.astimezone(ZoneInfo(YOUR_PLACE["tz"]))
    diff = (her.utcoffset() - him.utcoffset()).total_seconds() / 3600
    return {
        "her": {**HER_PLACE, "iso": her.isoformat()},
        "him": {**YOUR_PLACE, "iso": him.isoformat()},
        "diff_hours": diff,  # positive = she is ahead of the UK
    }


def pretty_hours(value):
    value = abs(value)
    return str(int(value)) if value == int(value) else f"{value:g}"


@app.get("/")
def index():
    snap = snapshot()
    cfg = {
        "her": HER_PLACE,
        "him": YOUR_PLACE,
        "herName": HER_NAME,
        "yourName": YOUR_NAME,
    }
    return render_template(
        "index.html",
        cfg=cfg,
        her_name=HER_NAME,
        your_name=YOUR_NAME,
        her_label=HER_PLACE["label"],
        your_label=YOUR_PLACE["label"],
        diff_text=pretty_hours(snap["diff_hours"]),
    )


@app.get("/api/time")
def api_time():
    return jsonify(snapshot())


if __name__ == "__main__":
    # host 0.0.0.0 lets a phone on the same Wi-Fi open it too
    app.run(host="0.0.0.0", port=5000, debug=True)