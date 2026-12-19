#!/usr/bin/env bash
# Chaine complete Linux : modele -> Sollumz (XML CodeWalker) -> binaires GTA V dans stream/ (CodeWalker.Core, sans PyMateria)
#   BLENDER : commande Blender ou python avec le module bpy (defaut : blender)
#   CODEWALKER_DIR : clone de https://github.com/dexyfex/CodeWalker (defaut : ../../../../CodeWalker)
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
BLENDER="${BLENDER:-blender}"
CW="${CODEWALKER_DIR:-$ROOT/../../../CodeWalker}"
XML="$ROOT/codewalker_xml"
run_py() { if [[ "$BLENDER" == *python* ]]; then "$BLENDER" "$@"; else "$BLENDER" -b -P "$1" -- "${@:2}"; fi; }

cd "$ROOT"
python3 tools/blender/make_atlas.py
run_py tools/blender/build_atm_ncr.py ${RENDER:+--render}
rm -rf "$XML.tmp"; run_py tools/blender/sollumz_export.py "$XML.tmp"
rm -rf "$XML"; mkdir -p "$XML"
cp -r "$XML.tmp"/gen8/* "$XML"/; cp tools/blender/out/prop_atm_ncr.ytyp.xml "$XML"/; rm -rf "$XML.tmp"

dotnet build tools/cwconv -c Release -p:CodeWalkerDir="$CW" -v q -nologo
CONV="dotnet tools/cwconv/bin/Release/net8.0/cwconv.dll"
for t in ydr ytd ytyp; do $CONV "$XML/prop_atm_ncr.$t.xml" "stream/prop_atm_ncr.$t" "$XML/prop_atm_ncr"; done
ls -la stream/

# --- appareils (coffre, digicode, distributeur, armoire, touches) ---
node tools/screenshot_devices.js
run_py tools/blender/build_devices.py ${RENDER:+--render}
rm -rf "$XML.dev"; run_py tools/blender/sollumz_devices.py "$XML.dev"
rm -rf "${XML}_dev"; mkdir -p "${XML}_dev"
cp -r "$XML.dev"/gen8/* "${XML}_dev"/; cp tools/blender/out/cfx_devices.ytyp.xml "${XML}_dev"/; rm -rf "$XML.dev"
for f in "${XML}_dev"/*.xml; do $CONV "$f" "stream/$(basename "$f" .xml)" "${XML}_dev/cfx_devices"; done
ls -la stream/
