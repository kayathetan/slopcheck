#!/bin/bash
# Re-collect every cohort with the current extractor. Serves gen/out for the React builds.
cd "$HOME/slopcheck"
(cd gen/out && python3 -m http.server 8765 >/dev/null 2>&1) & SRV=$!
for c in ref-saas ref-beauty-wellness ref-fintech ref-saas-gallery era-2021 vibe-claude-plain vibe-claude-guided vibe-react-plain vibe-react-guided vibe-v0 vibe-bolt vibe-lovable; do
  echo "=== $c $(date +%H:%M)"
  npm run collect -- $c data/cohorts/$c.txt 4 2>&1 | tail -2
done
# one retry pass for timeouts
for c in ref-saas ref-beauty-wellness ref-fintech ref-saas-gallery era-2021 vibe-v0 vibe-bolt vibe-lovable; do
  npm run collect -- $c data/cohorts/$c.txt 2 2>&1 | tail -1
done
kill $SRV
wc -l data/datasets/*.jsonl
