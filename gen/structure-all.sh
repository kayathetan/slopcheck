#!/bin/bash
# Measure page structure for every landing-page cohort. Serves gen/out for the Claude builds.
cd "$HOME/slopcheck"
(cd gen/out && python3 -m http.server 8765 >/dev/null 2>&1) & SRV=$!
for c in vibe-claude-plain vibe-claude-guided vibe-react-plain vibe-react-guided vibe-v0 vibe-bolt vibe-lovable ref-saas ref-beauty-wellness ref-fintech ref-saas-gallery era-2021; do
  echo "=== $c $(date +%H:%M)"
  npx tsx bin/structure.ts $c data/cohorts/$c.txt 4 2>&1 | tail -1
done
kill $SRV
wc -l data/structure/*.jsonl
