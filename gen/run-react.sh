#!/bin/bash
# usage: run-react.sh <arm> <slug> <brief>   (Vite + React + Tailwind starter)
arm=$1; slug=$2; brief=$3
dir="$HOME/slopcheck/gen/out/react-$arm/$slug"
[ -f "$dir/dist/index.html" ] && exit 0
rm -rf "$dir" && mkdir -p "$(dirname "$dir")" && cp -Rc "$HOME/slopcheck/gen/template/app" "$dir" && cd "$dir" || exit 1
spec="This folder is a Vite + React + TypeScript project with Tailwind CSS set up; build the site in it. You may install npm packages. Do not ask questions; just build it."
tools=(Write Edit Read "Bash(npm install:*)" "Bash(npm i:*)")
if [ "$arm" = plain ]; then
  perl -e 'alarm shift; exec @ARGV' 1200 claude -p "$brief $spec" --disable-slash-commands --strict-mcp-config \
    --allowedTools "${tools[@]}" --permission-mode acceptEdits > run.log 2>&1
else
  perl -e 'alarm shift; exec @ARGV' 1200 claude -p "$brief Use the frontend-design skill. $spec" --strict-mcp-config \
    --allowedTools "${tools[@]}" Skill --permission-mode acceptEdits > run.log 2>&1
fi
grep -q ">Hello<" src/App.tsx && { echo "$arm $slug EMPTY"; exit 1; }
npx vite build > build.log 2>&1
echo "$arm $slug $([ -f dist/index.html ] && echo ok || echo MISSING)"
