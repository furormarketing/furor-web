set -e
N=1812
# cortes desparejos: el tramo 3D es mas pesado
node render.js 0 560 0 & node render.js 560 850 1 & node render.js 850 1310 2 & node render.js 1310 $N 3 & wait
printf "file part%s.mp4\n" 0 1 2 3 > l.txt
ffmpeg -v error -y -f concat -i l.txt -i mixn.wav -c:v copy -c:a aac -b:a 256k -t 60.4 -movflags +faststart final.mp4
