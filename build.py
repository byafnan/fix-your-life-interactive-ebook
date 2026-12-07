"""Inline src/ into dist/index.html. Usage: python build.py"""
import pathlib, sys

ROOT = pathlib.Path(__file__).parent
SRC = ROOT / "src"
CSS = ["base", "ui", "levels"]
JS = ["core/store", "core/progress", "core/content", "core/gestures", "ui/shell", "ui/wallpaper"] \
    + [f"levels/l{i:02d}" for i in range(1, 15)] + ["main"]


def read(p):
    if not p.exists():
        sys.exit(f"error: missing {p.relative_to(ROOT)}")  # never ship a book with a stop missing
    return p.read_text(encoding="utf-8")


def main():
    tpl = read(SRC / "index.template.html")
    css = "\n".join(read(SRC / "css" / f"{n}.css") for n in CSS)
    js = "\n;\n".join(read(SRC / "js" / f"{n}.js") for n in JS)
    if "</script" in js.lower():
        sys.exit("error: JS contains '</script'")
    out = tpl.replace("/*__CSS__*/", css).replace("/*__JS__*/", js)
    if not out.startswith("<!DOCTYPE html>"):
        sys.exit("error: output must start with <!DOCTYPE html>")
    dist = ROOT / "dist"
    dist.mkdir(exist_ok=True)
    (dist / "index.html").write_text(out, encoding="utf-8")
    print(f"built dist/index.html ({len(out.encode('utf-8')) // 1024} KB)")


if __name__ == "__main__":
    main()
