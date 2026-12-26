# GYMY Exercises (Multilingual: EN / FR / AR)

A multilingual fork of the [GymBells exercises](https://github.com/gellyfish-ai/gymbells-exercises) catalogue (631 exercises with start/end illustrations + 38 training programs), extended with complete **French (`fr`)** and **Arabic (`ar`)** translations and a web catalogue with **RTL** support — built as the exercise source for the **GYMY** fitness app.

## What was added

- **`text/fr.json`** — Complete French translation of all **631 exercises** (names, aliases, step-by-step instructions) and all UI labels (muscles, equipment, levels, mechanics, patterns, categories).
- **`text/ar.json`** — Complete Modern Standard Arabic translation of all **631 exercises** and all labels.
- **Language switcher (`EN | FR | AR`)** in `index.html` and `programs.html`, persisted via `localStorage` and `?lang=` query parameter.
- **Full RTL support** (`dir="rtl"`) for Arabic with Arabic-friendly typography (`Tajawal`) and logical CSS properties.
- **Multilingual search** — search by English, French, or Arabic name (with Arabic diacritic normalization).

## File structure

```
images/<pose>/start.png, end.png   512 px illustrations on white
exercises.json                     Exercise metadata (pose, equipment, muscles, level, swaps, easier, harder)
text/en.json                       English names, aliases, steps, and labels
text/fr.json                       French names, aliases, steps, and labels (added)
text/ar.json                       Arabic names, aliases, steps, and labels (added)
programs/index.json                38 training programs index
programs/<id>.json                 Individual training programs
```

## Using in the GYMY app

```js
const lang = "ar"; // "en" | "fr" | "ar"
const [data, text] = await Promise.all([
  fetch("exercises.json").then((r) => r.json()),
  fetch(`text/${lang}.json`).then((r) => r.json()),
]);

const id = "Barbell_Squat";
const exercise = data.exercises[id];
const { name, steps } = text.exercises[id];
const startImg = `images/${exercise.pose}/start.png`;
const endImg = `images/${exercise.pose}/end.png`;
```

## Run locally

Serve the folder with any static HTTP server (e.g. `npx serve` or `python3 -m http.server`) and open `http://localhost:8000` (`?lang=fr` or `?lang=ar`).

## Attribution & Licence

- Exercise illustrations (`images/`), `exercises.json`, and original `text/en.json` are by [GymBells](https://gymbells.gellyfish.dev), licensed under **[CC BY-NC 4.0](LICENSE)** (non-commercial use with attribution).
  > Exercise illustrations by [GymBells](https://gymbells.gellyfish.dev), CC BY-NC 4.0. Changes made: added French (`text/fr.json`) and Arabic (`text/ar.json`) translations and multilingual/RTL catalogue support.
- Some exercise fields derive from the public-domain [free-exercise-db](https://github.com/yuhonas/free-exercise-db).
- The website source code (`.html`, `.js`, `.css`) is licensed under the **MIT License** (see [LICENSE](LICENSE)).
- **Commercial use** of GymBells illustrations/data requires a separate commercial licence from [GymBells](https://gymbells.gellyfish.dev).
