"""Check generated HTML for broken local links, assets, and anchor targets."""

from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
import sys


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__(convert_charrefs=True)
        self.ids = set()
        self.duplicates = set()
        self.links = []
        self.feed(path.read_text(encoding="utf-8"))

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if anchor := attrs.get("id"):
            if anchor in self.ids:
                self.duplicates.add(anchor)
            self.ids.add(anchor)
        for key in ("href", "src"):
            if value := attrs.get(key):
                self.links.append(value)


def main():
    root = (Path(__file__).resolve().parents[1] / "site").resolve()
    if not (root / "index.html").is_file():
        sys.exit("No site/index.html. Run mkdocs build --strict first.")
    pages = {path: Page(path) for path in root.rglob("*.html")}
    errors = []
    checked = 0
    for path, page in pages.items():
        label = path.relative_to(root)
        errors.extend(f"{label}: duplicate id {anchor!r}" for anchor in page.duplicates)
        for link in page.links:
            url = urlsplit(link)
            if url.scheme or url.netloc:
                continue
            checked += 1
            if url.path:
                decoded = unquote(url.path)
                target = ((root / decoded.lstrip("/")) if decoded.startswith("/") else (path.parent / decoded)).resolve()
                if target.is_dir():
                    target /= "index.html"
            else:
                target = path
            if not target.is_relative_to(root) or not target.is_file():
                errors.append(f"{label}: missing local target {link!r}")
            elif url.fragment and target in pages and unquote(url.fragment) not in pages[target].ids:
                errors.append(f"{label}: missing anchor {link!r}")
    if errors:
        sys.exit("\n".join(errors))
    print(f"Checked {len(pages)} pages and {checked} local references: all targets exist.")


if __name__ == "__main__":
    main()
