# Gamifying Cyber

Small browser games that explain cybersecurity and AI topics to beginners. No build step and nothing to install: open a game and play.

## Games

| Folder | Game | What it teaches |
|---|---|---|
| [`artex/`](artex/) | Planner Panic | How the ARTEX agentic attack framework works, and the everyday defences that stop it |
| [`ai-basics/`](ai-basics/) | Model Mayhem | How an AI model works, through its four most common slip-ups |
| [`cyber-basics/`](cyber-basics/) | Cyber Dash | The four most common cyber attacks and the habit that stops each one |

## Play

- Planner Panic: https://mjha-arya.github.io/gamifying-cyber/artex/
- Model Mayhem: https://mjha-arya.github.io/gamifying-cyber/ai-basics/
- Cyber Dash: https://mjha-arya.github.io/gamifying-cyber/cyber-basics/

To play from a copy of this repo, open the game's `index.html` in any modern browser. Click or tap the buttons, or use keys 1 to 4.

## How a game is made

`engine.js` and `engine.css` hold everything the games share: the scene, the sprites, lives, levels and the text style. A game is one folder with an `index.html` that passes a data object to `CyberGame()`: four things to stop, the defence for each, and the lesson text.

## Adding a game

Copy a game folder, rename it (lower-case, hyphens), change the data in `index.html`, write a short `README.md`, and add a row to the table above. `lessons.md` lists what earlier games taught us about making them; read it first.
