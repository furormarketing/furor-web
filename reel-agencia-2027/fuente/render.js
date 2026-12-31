const {chromium}=require('playwright');const {spawn}=require('child_process');const [,,a,b,id]=process.argv;const FPS=30,NS=8;
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await br.newPage({viewport:{width:1920,height:1200}});await p.goto('http://localhost:8124/index.html');await p.waitForFunction(()=>window.ready);await p.evaluate(()=>window.ready);await p.waitForTimeout(1500);
const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-r',String(FPS*NS),'-i','-','-vf',`tmix=frames=${NS},select='eq(mod(n\\,${NS})\\,${NS-1})',setpts=N/${FPS}/TB,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p`,'-r',String(FPS),'-c:v','libx264','-preset','veryfast','-crf','14','-threads','1','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',`part${id}.mp4`],{stdio:['pipe','inherit','inherit']});
const w=x=>ff.stdin.write(x)?0:new Promise(r=>ff.stdin.once('drain',r));const shot=()=>p.screenshot({type:'jpeg',quality:93});let s=0;
for(let f=+a;f<+b;f++){const t=f/FPS,sh=.55/FPS;const m=await p.evaluate(([t,s])=>motion(t,s),[t,sh]);const n=m<2.5?1:m<14?4:8;
 for(let i=0;i<n;i++){await p.evaluate(t=>seek(t),t+sh*i/n);const j=await shot();s++;for(let k=0;k<NS/n;k++)await w(j)}
 if((f-a)%100==0)console.log(id,f,s)}
ff.stdin.end();await new Promise(r=>ff.on('close',r));await br.close();console.log(id,'done',s)})()
