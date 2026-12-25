"""Build a portable HTML file and a deployable directory with Python 3."""
import base64
import json
import re
import shutil
from pathlib import Path

HERE = Path(__file__).resolve().parent
SRC = HERE / "src"
DIST = HERE / "dist"
PORTABLE = HERE / "萤火虫·AI 学习支持中心 4.0 · 丁香紫.html"
SUBPAGES = ["student", "classroom", "board", "simulation", "practice", "teacher"]

def read(name):
    return (SRC / name).read_text(encoding="utf-8")

def web_films():
    return json.loads(read("motion/catalog.json"))

def film_title(name):
    # The original catalog names also identify files on disk. Only format the displayed title.
    return re.sub(r"AI +(?=[\u4e00-\u9fff])", "AI", name)

def resolve(match, portable):
    kind, name = match.groups()
    if kind == "films":
        items = {}
        for item in web_films():
            key = item["id"]
            info = {"title": film_title(item["title"]), "duration": item["duration"], "alt": item["alt"]}
            info["poster"] = expand("{{asset:movies/" + key + ".webp}}", portable)
            if not portable:
                target = DIST / "assets" / "movies" / (key + ".mp4")
                target.parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(SRC / "assets" / "movies" / target.name, target)
                info["url"] = "./assets/movies/" + target.name
            items[key] = info
        return json.dumps(items, ensure_ascii=False)
    if kind == "icon":
        # Only bundled Remix Icon SVGs are embedded in the portal and srcdoc pages.
        if not re.fullmatch(r"[a-z0-9-]+", name):
            raise ValueError(f"Invalid Remix Icon name: {name}")
        svg = read(f"assets/remixicon/{name}.svg").strip()
        attrs = f'class="ri ri-{name}" width="1em" height="1em" aria-hidden="true" focusable="false"'
        return svg.replace("<svg ", f"<svg {attrs} ", 1)
    if kind == "style":
        return read(f"styles/{name}.css")
    if kind == "part":
        return expand(read(name + ".html"), portable)
    if kind == "demo":
        # The two frames receive the same stack. Only the top document carries font bytes.
        demo = read(f"demos/{name}.html")
        stack = read("styles/fonts.css").split(":root", 1)[1]
        demo = demo.replace("<style>", "<style>:root" + stack, 1)
        return json.dumps(expand(demo, True), ensure_ascii=False).replace("<", r"\u003c")
    asset = SRC / "assets" / name
    if kind == "raw":
        return base64.b64encode(asset.read_bytes()).decode("ascii")
    webp = asset.with_suffix(".webp")
    if asset.suffix != ".mp4" and webp.is_file():
        asset = webp
    if not portable:
        target = DIST / asset.relative_to(SRC)
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(asset, target)
        return "./" + target.relative_to(DIST).as_posix()
    ext = asset.suffix[1:]
    mime = {"woff2": "font/woff2", "mp4": "video/mp4"}.get(ext, "image/" + ext)
    return "data:" + mime + ";base64," + base64.b64encode(asset.read_bytes()).decode("ascii")

def expand(source, portable):
    return re.sub(r"\{\{(part|style|asset|demo|raw|films|icon):([\w./-]+)\}\}",
                  lambda match: resolve(match, portable), source)

def packages(portable):
    # The application payloads originate from the 4.0 prototype. Keep them
    # independent of the portal, including when hosted in a subdirectory.
    parts = []
    for key in SUBPAGES:
        identity = "teacher-app-data" if key == "teacher" else "app-" + key
        tag = f'<script type="application/octet-stream" id="{identity}"'
        if portable:
            parts.append(tag + '>{{raw:embedded/' + key + '.html.gz}}</script>')
        else:
            target = DIST / "assets" / "embedded" / (key + ".js")
            target.parent.mkdir(parents=True, exist_ok=True)
            content = (SRC / "assets" / "embedded" / (key + ".html.gz")).read_bytes()
            payload = base64.b64encode(content).decode("ascii")
            target.write_text(f'document.getElementById("{identity}").textContent="{payload}";', encoding="ascii")
            parts.append(tag + f' data-src="./assets/embedded/{key}.js"></script>')
    if portable:
        for item in web_films():
            key = item["id"]
            tag = f'<script type="application/octet-stream" id="motion-{key}">'
            parts.append(tag + '{{raw:movies/' + key + '.mp4}}</script>')
    return "\n".join(parts)

def build_screen():
    """Offline looping player for the full-size local movies."""
    preview = HERE / '预览'
    preview.mkdir(exist_ok=True)
    # Share a single file://-safe stylesheet among the five offline players.
    (preview / 'fonts.css').write_text(expand(read('styles/fonts.css'), True), encoding='utf-8')
    movies = [{'name': '全部演示', 'src': '萤火虫-14段演示合集.mp4'}]
    for i, clip in enumerate(web_films(), 1):
        name = clip['title']
        movies.append({'name': film_title(name), 'id': clip['id'], 'home': clip['height'] == 960,
                       'src': f"高清原片/{i:02d}-{name.replace(' · ', '-')}.mp4"})
    movies.append({'name': 'AI教研 · 完整短片', 'id': 'research', 'src': 'AI教研-火烧云.mp4'})
    logo = expand("{{asset:brand/firefly.webp}}", True)
    page = expand(read("motion/screen.html"), True).replace("{{logo}}", logo)
    page = page.replace("{{playlist}}", json.dumps(movies, ensure_ascii=False))
    for filename, initial in (('循环放映.html', ''), ('AI教研·放映.html', 'research'),
                              ('AI应用创作·放映.html', 'create'), ('AI课堂·放映.html', 'classroom'),
                              ('学习有方向·放映.html', 'study')):
        (preview / filename).write_text(page.replace('{{initial}}', initial), encoding='utf-8')

def main():
    build_screen()
    DIST.mkdir(exist_ok=True)
    components = ["chat", "research", "login", "upload"]
    sheets = ["portal", "stories", "gallery", "sections", "panels", "films", "text-actions", "tooltip"]
    css = "@layer defaults, base, components;\n"
    css += "@layer defaults {html,body,h1,h2,h3,h4,p,figure,blockquote{margin:0} button,input,select,textarea{font:inherit} button{cursor:pointer} }\n"
    css += "@layer base {\n" + read("styles/palette.css") + "\n" + read("styles/theme.css") + "\n}\n"
    css += "@layer components {\n" + "\n".join(read("styles/" + f + ".css") for f in components) + "\n}\n"
    css += "\n".join(read("styles/" + f + ".css") for f in sheets)
    scripts = ["chat", "chat-tools", "chat-view", "spaces", "task-engine", "routes", "login",
               "upload", "catalog", "square-examples", "gallery", "portal", "films", "tooltip"]
    # Classic scripts retain the original cross-component callbacks under file://.
    javascript = "\n".join(
        '<script data-source="'+name+'">\nif(!window.__teacherPageLoading && !document.documentElement.hasAttribute("data-share-app-loading")){\n'
        + read(f"scripts/{name}.js").replace("</script",r"<\/script") + "\n}\n</script>"
        for name in scripts
    )
    bundles = (read("scripts/fonts.js") + "\n" + read("scripts/bundles.js")).replace("</script",r"<\/script")
    # Decompress the independent subpages only when navigating to them.
    body = read("page.html").replace("<!--STYLE-->",css).replace("<!--BOOT-->",read("scripts/boot.js"))
    body = body.replace("<!--FONTS-->", read("styles/fonts.css"))
    body = body.replace("<!--BUNDLES-->",bundles).replace("<!--PORTAL-->",javascript)
    for portable, path in [(True, PORTABLE), (False, DIST / "index.html")]:
        output = expand(body.replace("<!--PACKAGES-->", packages(portable)), portable)
        if re.search(r"\{\{(?:part|style|demo|raw|asset|films|icon):",output):
            raise ValueError("Unresolved asset reference")
        path.write_text(output, encoding="utf-8")
        print(f"{path.relative_to(HERE)}   {path.stat().st_size/1024**2:.2f} MiB")

if __name__ == "__main__":
    main()
