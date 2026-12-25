#!/bin/bash
# sheet.sh name width cols times : stills then one labelled sheet
cd "$(dirname "${BASH_SOURCE[0]}")" || exit 1; rm -rf check/$1; ./mbatch.sh $1 $2 $4; for f in check/$1/*.jpg; do printf -- "-label %s %s " $(basename $f .jpg) $f; done | xargs -I{} sh -c "montage {} -tile $3x -geometry +3+3 -quality 88 check/$1.jpg"
