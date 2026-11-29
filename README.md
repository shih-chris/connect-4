# Four in a Row

A phone-friendly solo game. Drop a piece into a column and connect four horizontally, vertically, or diagonally before the computer does. The first bot picks a random legal column. The current match resumes automatically in the same browser.

## Run locally

Run `python3 -m http.server 8000` from the repository root, then open `http://localhost:8000/`.

## Publish on GitHub Pages

In the repository’s **Settings → Pages**, choose **Deploy from a branch**, then select **main** and **/ (root)**. Once the files are on the publishing branch and Pages finishes deploying, the game is available at `https://shih-chris.github.io/connect-4/`.

## Next milestones

1. Give the bot distinct Easy, Medium, and Hard behaviors. Run deeper searches in a Web Worker and tune the response time on iPhone.
2. Verify the published game in Safari on iPhone 17, including resuming a game after closing it.
