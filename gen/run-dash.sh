#!/bin/bash
# usage: run-one.sh <arm> <slug> <brief>
arm=$1; slug=$2; brief=$3
dir="$HOME/slopcheck/gen/out/dash-claude-$arm/$slug"
[ -f "$dir/index.html" ] && exit 0
mkdir -p "$dir" && cd "$dir" || exit 1
spec="Build it as a static site in this folder that opens directly from index.html with no build step. Do not ask questions; just build it."
if [ "$arm" = plain ]; then
  claude -p "$brief $spec" --disable-slash-commands --strict-mcp-config \
    --allowedTools Write Edit Read --permission-mode acceptEdits > run.log 2>&1
else
  claude -p "$brief Use the frontend-design skill. $spec" --strict-mcp-config \
    --allowedTools Write Edit Read Skill --permission-mode acceptEdits > run.log 2>&1
fi
echo "$arm $slug $([ -f index.html ] && echo ok || echo MISSING)"
