"""Recreate the portable JSON packs from built-in templates after package.sh."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import hashlib, json, os, re, zipfile

version = re.search(r'android:versionName="([0-9.]+)"', Path("AndroidManifest.xml").read_text())[1]
root = Path("dist")
name = "LabelForge-" + version
files = [root/(name+ext) for ext in (".apk", ".deb", "-source.zip", "-packs.zip")]
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv("CHROME"))
    page = browser.new_page()
    page.route("**/*", lambda r: r.fulfill(path=Path("assets")/r.request.url.split("/")[-1])
               if r.request.url.startswith("https://forge.invalid/") else r.abort())
    page.goto("https://forge.invalid/index.html")
    page.wait_for_function("fontsReady")
    with zipfile.ZipFile(files[-1], "w", zipfile.ZIP_DEFLATED) as archive:
        for group in page.evaluate("groups().slice(1)"):
            assert re.fullmatch("[a-zA-Z0-9 &-]+", group)
            data = page.evaluate("g=>validateDesigns(packDesigns(g))", group)
            archive.writestr(group+".json", json.dumps(data, ensure_ascii=False))
    browser.close()
(root/"SHA256SUMS").write_text("".join(hashlib.sha256(f.read_bytes()).hexdigest()+"  "+f.name+"\n" for f in files))
