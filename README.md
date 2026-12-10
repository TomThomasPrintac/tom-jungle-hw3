# Tom's Jungle - Client Side Homework 3

A jungle website built with HTML, CSS and JavaScript (external CSS and external JS).
Click an animal, or press its key, and hear it call. Background music starts when the page loads.

**Live site:** https://tomthomasprintac.github.io/tom-jungle-hw3/

## How to open it

Open `index.html` in a browser. Most browsers block music until the visitor clicks once,
so if the music can't start by itself, a short "Enter the jungle" screen appears first.

## What's inside

- `index.html` - the page: hero, 9 animal cards, the "Who's calling?" game, a keyboard map and a footer with credits
- `styles.css` - all the styling: CSS grid, flexbox, animations and two media queries (900px and 600px)
- `script.js` - all the behaviour: variables, functions, loops, conditions and event listeners
- `images/` - animal photos, the background photo and a leaf drawing (SVG) made for this site
- `sounds/` - one sound per animal and the background music
- `תרגיל בית מספר 3 - הגשה.docx` - the submission document with the link to the live site

## The animals and their keys

| Key | Animal | Key | Animal | Key | Animal |
|-----|--------|-----|--------|-----|--------|
| L | Lion | M | Monkey | H | Hyena |
| T | Tiger | P | Parrot | K | Kookaburra |
| E | Elephant | F | Frog | O | Owl |

Space turns the music on and off. Esc stops the animals.

## How the requirements are covered

| Requirement | Where |
|---|---|
| At least 7 animals with pictures | 9 animal cards in `index.html` |
| Click on an animal plays its sound | click listeners on the cards, `script.js` section 5 |
| A keyboard key plays the sound | `keydown` listener, `script.js` section 5 |
| Background music when the page loads | `window` `load` event -> `startMusic()`, section 3 |
| Title "My Name + Jungle" | `<title>Tom Jungle</title>` |
| External CSS and JavaScript | `styles.css`, `script.js` |
| Responsive | CSS grid, flexbox and media queries at 900px and 600px |
| Something not learned in class, explained in a comment | marked with ★ NEW in `script.js`: `localStorage` (main one), the Promise of `play()`, `event.code` and `dataset` |

## Extras

- "Who's calling?" game: 5 rounds of mystery sounds, score, and a best score that stays saved
- Random call and a roll call of all the animals
- Counters per animal and a "jungle favourite"
- Keyboard map that lights up, and works with a Hebrew keyboard too
- The music gets quieter while an animal calls

## Credits

All photos and sounds are from Wikimedia Commons under free licenses (CC0, public domain, CC BY, CC BY-SA).
The full list, with authors and links, is in the footer of the site ("Photo and sound credits").
