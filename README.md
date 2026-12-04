# InstaPoint project page

Project page for *Different Instances, Different Supervision: Instance-Adaptive Point-Supervised Oriented Object Detection* (under double-blind review).

Plain static HTML/CSS/JS with no build step.

## Status: private and anonymous

The paper is under double-blind review, and the page names no author or affiliation. This repository is private, GitHub Pages is off, and no site links or redirects to the page. Keep it that way until the review ends: do not make the repository public, turn Pages on, or list the page on a personal or lab site. To preview it, serve this folder locally:

```sh
python3 -m http.server 4178
```

Before publishing (each place is marked `TODO before release` in `index.html`):

- replace "Under review" with the venue, and the anonymous placeholders with the author list, notes and affiliations;
- add the Paper and Code buttons;
- fill in the BibTeX entry;
- remove `<meta name="robots" content="noindex">`, and add the canonical address and the `og:url` / `og:image` tags once the page has a public address.

## Layout

- `index.html`: the page.
- `assets/css`, `assets/js`: styles and scripts. `assets/js/assign-scenes.js` holds the data of the "Why Instance-Wise Assignment?" demo (objects, masks and boxes of the two scenes); it is generated, so do not edit it by hand.
- `assets/fig`: figures and tables from the paper.
- `assets/img`: images for the interactive parts: the two sides of the teaser slider, and the demo scenes in `scenes/`.
- `assets/logo`: favicon.
