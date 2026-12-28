#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
root=$(mktemp -d)
pkg="$root/pkg"
app="$pkg/usr/share/labelforge"
mkdir -p dist "$pkg/DEBIAN" "$app/linux" "$pkg/usr/bin"
chmod 755 "$pkg"
cp -R assets LabelForge "$app/"
cp linux/*.py "$app/linux/"
ln -s ../share/labelforge/LabelForge "$pkg/usr/bin/labelforge"
install -Dm644 linux/labelforge.desktop "$pkg/usr/share/applications/labelforge.desktop"
install -Dm644 linux/labelforge.svg "$pkg/usr/share/icons/hicolor/scalable/apps/labelforge.svg"
cat > "$pkg/DEBIAN/control" <<'EOF'
Package: labelforge
Version: 1.5.1
Architecture: all
Maintainer: LabelForge maintainers <labelforge@localhost>
Depends: python3 (>= 3.9), python3-gi, python3-gi-cairo, gir1.2-gtk-3.0, gir1.2-webkit2-4.1 (>= 2.42), python3-dbus, bluez
Suggests: tesseract-ocr, python3-pil, libzbar0, ffmpeg, openssl
Description: Offline tape designer for Phomemo P12
 GTK desktop label editor with optional local Ollama drafting.
EOF
dpkg-deb --root-owner-group --build "$pkg" dist/LabelForge-1.5.1.deb
cp out/LabelForge.apk dist/LabelForge-1.5.1.apk
zip -X -q -r "$root/LabelForge-1.5.1-source.zip" assets res linux tests LabelForge Preview.sh Main.java P12Wire.java AndroidManifest.xml README.md sample.csv build.sh package.sh test.py .gitignore -x '*__pycache__*'
cp "$root/LabelForge-1.5.1-source.zip" dist/
(cd dist; sha256sum LabelForge-1.5.1.apk LabelForge-1.5.1.deb LabelForge-1.5.1-source.zip > SHA256SUMS)
