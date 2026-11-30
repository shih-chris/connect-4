# Four in a Row

A phone-friendly game for one or two local players. Before starting, set each seat to Player, Easy Bot, Medium Bot, or Hard Bot. The first seat always opens. You can also start two bots and watch them play. The match and seat settings resume automatically in the same browser.

- **Easy** takes an immediate win when available and otherwise picks randomly.
- **Medium** blocks immediate threats when possible and searches up to four moves ahead.
- **Hard** searches deeper with a 300 ms search budget.

After a win or draw, choose **Review Game** to step through the match or jump to a move with the slider.

## Run locally

From the repository root, run `mise run dev` (or just `mise run`), then open [http://127.0.0.1:8000/](http://127.0.0.1:8000/). If mise asks you to trust the project config on first use, run `mise trust`.

## Publish on GitHub Pages

In the repository’s **Settings → Pages**, choose **Deploy from a branch**, then select **main** and **/ (root)**. Once the files are on the publishing branch and Pages finishes deploying, the game is available at `https://shih-chris.github.io/connect-4/`.

Verify the published game in Safari on iPhone 17, including Hard-mode response time and resuming a game after closing it.

## Theme

The game uses [Catppuccin Macchiato](https://catppuccin.com/palette/#macchiato) and self-hosted WOFF2 subsets of [Hack Nerd Font v3.5.1](https://github.com/ryanoasis/nerd-fonts/releases/tag/v3.5.1). The [font license](fonts/LICENSE.md) is included.

Open **Piece colors** below the board to choose a color for each seat. The selection is saved in the current browser.
