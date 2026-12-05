# FEBUS G2-R-8 interactive slide deck

An eight-slide presentation on distributed strain and temperature sensing (DSTS) for carbon capture and storage (CCS) well integrity. The deck includes a Brillouin laser-pulse demonstration, a selectable eight-channel interrogator diagram, a fiber deployment walkthrough, and a simulated Well B1 injection model.

## Run locally

Serve the published files with Python and open http://localhost:8765.

```sh
python3 -m http.server 8765 --directory docs
```

Use the footer buttons, arrow keys, or a horizontal swipe to navigate. The Well B1 scenarios display simulated values.

## Update the site

Edit `docs/index.html` for slide copy and markup or `docs/deck.js` for the interactive diagrams. After styling or markup changes, run `npm ci` followed by `npm run build` to regenerate `docs/styles.css`. Commit the resulting CSS with the source changes. GitHub Pages publishes `main` from `/docs`.
