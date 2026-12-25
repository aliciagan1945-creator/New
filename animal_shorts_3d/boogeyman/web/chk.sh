cd "$(dirname "${BASH_SOURCE[0]}")/../web" || exit 1; node -e "require('./join.cjs')()"; cp src/film.gen.js ../work/x.mjs; node --check ../work/x.mjs 2>&1 | cut -c1-300 | head -8
