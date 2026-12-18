# Flowers for You — Interactive Botanical Bouquet

A soft botanical letter experience built with **Python (Flask)**, watercolor-inspired SVG tulips & roses, choreographed bloom animations, interactive petal bursts, and gentle synthesized piano audio. Designed for both PC and smartphones, and ready for free deployment on **Vercel**.

## Features
- **Sealed Envelope Opening:** Soft cream & blush envelope with a berry wax seal, satin ribbon tails, and pulsing `"Tap to open"` prompt.
- **Smooth Transition & Audio:** Tapping opens the envelope, parts the veil, and gently fades in a soft felt-piano melody (mobile-safe Web Audio with a corner mute/unmute toggle).
- **Pink Tulips & Roses Bouquet:** Layered swirling roses, curving tulips at natural heights, sage eucalyptus leaves, baby's breath (*gypsophila*), and boutique floral wrapping paper tied with a satin bow.
- **Choreographed Bloom & Interactivity:** Stems grow upward, leaves unfurl, and flowers bloom in staggered waves. Tap any flower for a gentle petal flutter, or replay the bloom anytime.

## Run Locally
```bash
pip install -r requirements.txt
python app.py
```
Then open `http://localhost:5000` in your browser.

## Deploy for Free on Vercel
1. Push this folder to a GitHub repository (or install the [Vercel CLI](https://vercel.com/cli)).
2. Go to [vercel.com](https://vercel.com), click **Add New → Project**, and import your repository.
3. Click **Deploy** — `vercel.json` and `requirements.txt` are already configured for Python/Flask.
4. Share your live `.vercel.app` link on PC or mobile!

## Customize
Edit `BOUQUET_CONFIG` in `app.py` to change the caption (`"Flowers for you"`), tap prompt (`"Tap to open"`), or page title.
