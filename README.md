# InstaPoint project page

Project page for *Different Instances, Different Supervision: Instance-Adaptive Point-Supervised Oriented Object Detection*, accepted at **ICLR 2027**.

Plain static HTML/CSS/JS with no build step.

## Private preview

The repository is private and GitHub Pages is off. Run this command from the repository root to preview the page locally.

```sh
python3 -m http.server 4178
```

Before publishing, update the following items in `index.html`.

- Keep the Code button disabled until the repository is public, then link it to GitHub.
- Add the paper URL to the BibTeX entry.
- Remove `<meta name="robots" content="noindex">` and add the canonical address and the `og:url` / `og:image` tags once the page has a public address.

## Layout

- `index.html`: the page.
- `assets/css`, `assets/js`: styles and scripts.
- `assets/fig`: figures and tables from the paper.
- `assets/img`: images for the teaser comparison slider.
- `assets/logo`: favicon and GitHub mark from [Octicons](https://github.com/primer/octicons).
