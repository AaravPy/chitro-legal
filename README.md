# Chitro legal site

This repository owns the public layout, styles and navigation. The four root HTML
files are the published pages. Each contains its own styles, logo and any required
script. The native reader uses its own typography.

## Update the site

For design changes, edit `styles.css` or the layout in `build.cjs`, then run
`node build.cjs` and `node build.cjs --check`. No package install is needed.
Commit the rebuilt pages with the source changes.

For policy changes, first generate the approved public HTML export using
`npm run build:legal-site` in the app checkout. From this repository run

```sh
node build.cjs --from ../app/output/chitro-legal-site
node build.cjs --check --from ../app/output/chitro-legal-site
```

Adjust the relative path to the export folder. The builder reads only the four
named public pages, replaces the export's CSS and rebuilds section links.
Review the diff before publishing. Copying the raw export over the root pages
would discard the site design. Keep private source files and user data out of
this repository.
