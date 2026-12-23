#!/bin/bash
# Genera guías y después las stories, en paralelo
cd "$(dirname "$0")"; node render.mjs guias
for g in 04,05,06,07,08 11,12,13,14,15 18,19,20,21,22 25,26,27,28,29; do node render.mjs $g & done; wait
