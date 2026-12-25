#!/bin/bash
# batch.sh prefix width t1,t2,...  : three workers, then a sheet
cd "$(dirname "${BASH_SOURCE[0]}")/web" || exit 1; mkdir -p ../check/$1; IFS=, read -ra T <<< "$3"; node -e "require('./join.cjs')()"
export NOJOIN=1; for k in 0 1 2; do L=""; for((i=k;i<${#T[@]};i+=3)); do L+="${T[$i]},"; done; [ -n "$L" ] && node stills.cjs ../check/$1/ $2 ${L%,} 2>&1 | grep -v 'foot miss' & done; wait
