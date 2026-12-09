#!/bin/bash
# Generate the Claude Code dashboard cohorts: static plain, static + frontend-design skill, React + Tailwind plain.
cd "$HOME/slopcheck/gen"
jobs_file=$(mktemp)
while IFS=$'\t' read -r slug ind brief; do
  echo "./run-dash.sh plain $slug \"$brief\"" >> $jobs_file
  echo "./run-dash.sh guided $slug \"$brief\"" >> $jobs_file
  echo "./run-dash-react.sh plain $slug \"$brief\"" >> $jobs_file
done < dash-briefs.tsv
cat $jobs_file | xargs -P 4 -I{} bash -c '{}'
