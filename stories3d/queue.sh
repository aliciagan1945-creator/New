#!/bin/bash
# renders every film that has an out/<film>/ready file, oldest first; the file may hold a list of parts; stops when out/stop exists
cd "$(dirname "$0")"; while [ ! -f out/stop ]; do F=$(ls -tr out/*/ready 2>/dev/null | head -1); if [ -n "$F" ]; then D=$(basename $(dirname $F)); mv $F out/$D/started; rm -f out/$D/rendered; ./render.sh $D 16 "$(cat out/$D/started)" > out/$D/log.txt 2>&1 && touch out/$D/rendered; else sleep 4; fi; done
