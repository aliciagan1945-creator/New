cd "$(dirname "${BASH_SOURCE[0]}")/web" || exit 1; node -e "require('./join.cjs')()"; for k in 0 1 2; do node render.cjs $k 3 1080 1 ../frames > ../work/r$k.log 2>&1 & done; wait
