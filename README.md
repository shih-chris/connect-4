# Four in a Row

A phone-friendly solo game. Drop a piece into a column and connect four horizontally, vertically, or diagonally before the computer does. The current match and difficulty resume automatically in the same browser. Changing difficulty applies to the next computer move.

- **Easy** takes an immediate win when available and otherwise picks randomly.
- **Medium** blocks immediate threats when possible and searches up to four moves ahead.
- **Hard** searches deeper with a 300 ms search budget.

## Run locally

Run `python3 -m http.server 8000` from the repository root, then open `http://localhost:8000/`.

## Publish on GitHub Pages

In the repository’s **Settings → Pages**, choose **Deploy from a branch**, then select **main** and **/ (root)**. Once the files are on the publishing branch and Pages finishes deploying, the game is available at `https://shih-chris.github.io/connect-4/`.

Verify the published game in Safari on iPhone 17, including Hard-mode response time and resuming a game after closing it.
