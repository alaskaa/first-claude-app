# Musiksymbol-Quiz

A quiz app for learning musical notation symbols (e.g. *Ganze Note*, *Akkolade*).

## Data

- `data/symbols.json` – 81 quiz items. Each has a `term` (the answer), optional `aliases`,
  `categories`, a `description` and one or more `images` with full license/author info.
  Note/rest pairs from the source table are split into separate items (e.g. *Ganze Note* and *Ganze Pause*).
- `assets/symbols/` – the symbol images (SVG/PNG/JPG). Download them with
  `python3 scripts/fetch_images.py`.
- `CREDITS.md` – attribution for every image (required by the CC BY / CC BY-SA licenses).

Source: German Wikipedia, [Liste musikalischer Symbole](https://de.wikipedia.org/wiki/Liste_musikalischer_Symbole).
Images are from Wikimedia Commons: Public domain, CC0, CC BY 4.0 or CC BY-SA 2.5/3.0/4.0.
