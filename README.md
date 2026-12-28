# YoYo Research Group website

A static academic site: Home (about, research themes, news, selected papers), Publications (search + topic filters), Datasets & Models, People, and Timeline. No build step.

## Editing

All content lives in `assets/js/data.js`: publications, news, timeline, people, collaborators, datasets and models. Edit that file and every page updates. Timeline figures live in `assets/img/fig-*.webp`.

- Group members' names (the `short` field under `people`) are underlined automatically in author lists.
- Add `*` after an author name to mark equal contribution.
- Set `contact` to an email address to show a Contact link in the footer and on the People page.
- All-time download counts on the Datasets & Models page are fetched live from the Hugging Face API. The numbers in `data.js` are only shown if that request fails.

## Publishing changes

After editing, run:

```bash
./publish.sh "Describe your change"
```

It stamps the CSS and JavaScript links with a version tag, so visitors' browsers load the new files instead of cached ones. Then it commits and pushes. The live site updates about a minute later.

## Preview locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Deploy on GitHub Pages

1. Push this folder to a repository (for example `yoyo-research-group.github.io`).
2. In the repository, open Settings → Pages and choose "Deploy from a branch", branch `main`, folder `/ (root)`.
