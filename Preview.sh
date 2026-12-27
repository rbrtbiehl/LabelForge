#!/bin/sh
set -eu
cd "$(dirname "$0")"
root="${XDG_DATA_HOME:-$HOME/.local/share}/labelforge-preview"
export XDG_CONFIG_HOME="$root/config" XDG_CACHE_HOME="$root/cache" XDG_DATA_HOME="$root/data"
mkdir -p "$XDG_DATA_HOME" "$XDG_CACHE_HOME" "$XDG_CONFIG_HOME"
exec /usr/bin/python3 -B -c 'import sys
sys.path.insert(0,"linux")
from studio import Studio,GLib
GLib.set_prgname("labelforge-preview")
app=Studio()
app.set_application_id("org.labelforge.studio.Preview")
app.run([])'
