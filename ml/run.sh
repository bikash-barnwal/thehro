#!/bin/sh
# Usage: ml/run.sh <folder with set.jsonl> <val|test>
rm -f "$1/$2.txt" "$1/$2-wrong.txt"
SET="$1/set.jsonl" PART="$2" OLD="$PWD/ml/baseline/check-message.ts" REPORT="$1/$2.txt" WRONG="$1/$2-wrong.txt" npx vitest run --config ml/vitest.config.ts 2>&1 | grep -E 'Error|failed'
cat "$1/$2.txt"
