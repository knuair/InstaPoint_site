# InstaPoint project page

Project page for *Different Instances, Different Supervision: Instance-Adaptive Point-Supervised Oriented Object Detection*, accepted at **ICLR 2027**.

Plain static HTML/CSS/JS with no build step.

## Private preview

The repository is private and GitHub Pages is off. Run this command from the repository root to preview the page locally.

```sh
python3 -m http.server 4178
```

Before publishing, update the following items in `index.html`.

- Add the author list, notes and affiliations.
- Keep the Code button disabled until the repository is public, then link it to GitHub.
- Replace the anonymous author in the BibTeX entry and add the paper URL.
- Remove `<meta name="robots" content="noindex">` and add the canonical address and the `og:url` / `og:image` tags once the page has a public address.

## Layout

- `index.html`: the page.
- `assets/css`, `assets/js`: styles and scripts. `assets/js/assign-scenes.js` holds the data of the "Why Instance-Wise Assignment?" demo (objects, masks and boxes of the two scenes); it is generated, so do not edit it by hand.
- `assets/fig`: figures and tables from the paper.
- `assets/img`: images for the interactive parts: the two sides of the teaser slider, and the demo scenes in `scenes/`.
- `assets/logo`: favicon and GitHub mark from [Octicons](https://github.com/primer/octicons).
