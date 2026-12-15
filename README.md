# Musiksymbol-Quiz

A quiz app for learning musical notation symbols (e.g. *Ganze Note*, *Akkolade*).

## Play online

https://alaskaa.github.io/first-claude-app/ (GitHub Pages, published from `main`)

## Run the quiz locally

```
python3 -m http.server 8000
```

Then open http://localhost:8000. (Opening `index.html` directly from disk does not work,
because browsers block loading `data/symbols.json` from `file://`.)

How it works: a term is shown and read aloud (German speech via the browser), and you pick
the matching symbol out of five. A correct answer plays a short jingle, rains confetti emoji
and adds one to the counter. A wrong answer is greyed out so you can try again.

## Data

- `data/symbols.json` – 81 quiz items. Each has a `term` (the answer), optional `aliases`,
  `categories`, a `description` and one or more `images` with full license/author info.
  Note/rest pairs from the source table are split into separate items (e.g. *Ganze Note* and *Ganze Pause*).
- Images are not stored in the repo: the quiz loads each one directly from Wikimedia Commons
  using `images[].url`, so it needs an internet connection.
- `CREDITS.md` – attribution for every image (required by the CC BY / CC BY-SA licenses).

Source: German Wikipedia, [Liste musikalischer Symbole](https://de.wikipedia.org/wiki/Liste_musikalischer_Symbole).
Images are from Wikimedia Commons: Public domain, CC0, CC BY 4.0 or CC BY-SA 2.5/3.0/4.0.
