# Multi-V-VM website

Source for the [Multi-V-VM project website](https://Multi-V-VM.github.io/), built with MkDocs Material. The landing page introduces the runtime, explains the migration workflow, and links to the quickstart, architecture, and research documentation.

## Local development

Use Python 3.11 or later. Create an isolated environment and install the pinned website dependencies:

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
mkdocs serve
```

Open `http://127.0.0.1:8000/`. MkDocs reloads the page when source files change.

## Build and check

```bash
mkdocs build --strict
python scripts/check_site.py
```

The generated website is in `site/`. The checker validates local asset paths, page links, and anchor targets in the generated HTML. The site does not need a Node build or externally hosted fonts or diagram assets.

## Source layout

- `material/overrides/home.html`: landing page template.
- `material/overrides/partials/mv-icons.html`: local SVG icon set.
- `docs/assets/stylesheets/`: landing page and documentation styles.
- `docs/assets/javascripts/home.js`: mobile menu, architecture walkthrough, command tabs, and copy control.
- `docs/getting-started/`, `docs/architecture/`, `docs/research/`: Markdown documentation.
- `mkdocs.yaml`: navigation, theme, search, and site metadata.

The architecture illustration comes from `doc/img_4.png` in the MVVM runtime repository. Landing page diagrams are illustrative; they do not connect to a running VM. Command examples require the native runtime and toolchain described in the quickstart.

## Deployment

The existing GitHub Actions workflow publishes pushes, manual runs, and repository dispatches to the `docs` branch through `mkdocs gh-deploy`. Run the strict build and link checks above before publishing; the current workflow does not run these checks on pull requests. GitHub Pages should serve the `docs` branch. `docs/CNAME` retains the existing hostname.
