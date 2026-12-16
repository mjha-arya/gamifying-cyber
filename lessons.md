# Lessons

Rules for the next game, rewritten after each round of feedback. Raw feedback is in each game's `feedback.md`.

- All text uses the Calibri stack in `engine.css`. No pixel fonts, no downloaded fonts: players found the pixel font unreadable.
- Text drawn on the canvas is bold and at least 13px.
- A game is a data object passed to `CyberGame()`. Never copy engine code into a game; a change every game needs goes in `engine.js`.
- A new game should not reuse the last game's way of playing. The engine has lanes (match a defence to each enemy) and judge (fine or off on real situations); pick the one the previous game did not use, or add a third.
- In judge games every call ends in a card that says why, and reading it is never timed. Mix slips with fine cases, or "something's off" always wins.
- Each defence or habit is something a beginner can actually do.
- Every button works by click or tap as well as by key, and shows its key.
- Each game brings its own boss, enemy and base sprites and its own sky and ground colours (`art` and `theme`); two games must not look the same.
- Legend cards show the enemy's pixel sprite, drawn by the same code as the scene, next to its emoji and name.
- When a sprite changes, reread the text that describes it ("the purple robot").
