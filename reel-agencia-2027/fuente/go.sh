set -e
N=2016; S=84; rm -f part*.mp4 l.txt
seq 0 $((N/S-1)) | xargs -P4 -I{} sh -c 'i={}; node render.js $((i*84)) $((i*84+84)) $(printf %02d $i)'
for f in part??.mp4; do echo "file $f"; done > l.txt
[ $(wc -l < l.txt) = 24 ]
ffmpeg -v error -y -f concat -i l.txt -i mixn.wav -c:v copy -c:a aac -b:a 256k -t 67.2 -movflags +faststart final.mp4
ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets,width,height,r_frame_rate:format=duration -of default=nw=1 final.mp4
ffmpeg -i final.mp4 -af ebur128=peak=true -vn -f null - 2>&1 | tail -12
ffmpeg -v error -y -i final.mp4 -vf "fps=1,scale=384:-1,tile=7x10" -frames:v 1 pv/final3.jpg
