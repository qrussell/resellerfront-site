# ResellerFront website

The product website at https://resellerfront.cielocloud.org/. One page, `docs/index.html`, without a build step. GitHub Pages serves `docs` from `main`, so a merge is live at once.

- **Public.** Everything here can be read by anyone. Don't add code of ResellerFront Pro, a link to its repository, or names of clients and test sites.
- **Prices** are only in the pricing table. The calculator reads them from there. The lowest price is also named in the last section.
- **Download.** The page asks GitHub for the newest release of `qrussell/resellerfront-core` and shows the download once there is one. Nothing has to be changed for a release.
- **When Pro goes on sale,** change "not on sale yet" in two places, and the links of the two "Ask about Pro" buttons.
- **Pictures** are screenshots of the real plugin with made-up businesses on example.com.
- **Check:** `npm i playwright && node bin/check.mjs`. `node bin/shots.mjs` draws the icons and the sharing picture again.
