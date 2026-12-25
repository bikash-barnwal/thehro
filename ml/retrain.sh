#!/bin/sh
# Usage: ml/retrain.sh <datasets folder> <output folder> <python>
set -e
cd ml; "$3" build.py "$1" "$2/set.jsonl" | sed -n 2p; "$3" train.py "$2/set.jsonl" "$2" | grep -E 'picked|t= *(0|2) '; cd ..
cp "$2/parity.json" tests/parity.json
node -e 'const fs=require("fs");const m=fs.readFileSync(process.argv[1]+"/model.json","utf8");fs.writeFileSync("src/core/model-data.ts","// Made by ml/train.py. Do not edit.\nexport const MODEL = "+m+" as const;\n")' "$2"
