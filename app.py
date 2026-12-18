import os
from flask import Flask, render_template

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

app = Flask(
    __name__,
    template_folder=os.path.join(BASE_DIR, "templates"),
    static_folder=os.path.join(BASE_DIR, "public", "static"),
    static_url_path="/static",
)

# Easy customization settings
BOUQUET_CONFIG = {
    "page_title": "Flowers for you",
    "tap_prompt": "Tap to open",
    "bouquet_caption": "Flowers for you",
    "envelope_seal_monogram": "✿",
    "palette": {
        "bg_cream": "#FDF7F4",
        "bg_blush": "#F9E7E9",
        "baby_pink": "#FADADD",
        "dusty_rose": "#D9889B",
        "coral_pink": "#F0949E",
        "deep_berry": "#8E3552",
        "sage": "#7C9B7E",
    },
}


@app.route("/")
def index():
    return render_template("index.html", config=BOUQUET_CONFIG)


if __name__ == "__main__":
    app.run(debug=True, host="0.0.0.0", port=5000)
