import numpy as np, subprocess
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
SR=44100;D=71.5;N=int(SR*D);rng=np.random.default_rng(7)
bp=lambda x,lo,hi,o=2:sosfilt(butter(o,[lo,hi],'band',fs=SR,output='sos'),x)
lp=lambda x,f,o=2:sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
hp=lambda x,f,o=2:sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
tt=lambda d:np.arange(int(SR*d))/SR
def add(b,s,t,g=1,pan=0):
    i=int(t*SR);
    if i<0 or i>=N:return
    n=min(len(s),N-i);b[i:i+n,0]+=s[:n]*g*(1-max(0,pan));b[i:i+n,1]+=s[:n]*g*(1+min(0,pan))
# ---- musica
BPM=112;B=60/BPM;mus=np.zeros((N,2));drm=np.zeros((N,2));bas=np.zeros((N,2))
f=lambda m:440*2**((m-69)/12)
def pluck(m,d=.5,br=1.0):
    t=tt(d);x=sum(np.sin(2*np.pi*f(m)*k*t+k)*np.exp(-t*(5+k*3.2/br))/k**1.15 for k in range(1,8));return x*np.minimum(1,t/.004)*.3
def bass(m,d):
    t=tt(d);x=np.tanh(1.6*(np.sin(2*np.pi*f(m)*t)+.35*np.sin(4*np.pi*f(m)*t)+.12*np.sin(6*np.pi*f(m)*t)));return x*np.minimum(1,t/.006)*np.minimum(1,(d-t)/.03)*np.exp(-t*1.6)
t=tt(.32);kick=np.sin(2*np.pi*(48*t+ (150-48)*(1-np.exp(-t*32))/32))*np.exp(-t*9)+.25*rng.normal(size=len(t))*np.exp(-t*260)
t=tt(.2);clap=bp(rng.normal(size=len(t)),900,5200)*(np.exp(-t*26)+.6*(t>.012)*np.exp(-(t-.012)*50)*(t>.012))
t=tt(.06);hat=hp(rng.normal(size=len(t)),7500)*np.exp(-t*75)
t=tt(.18);oh=hp(rng.normal(size=len(t)),7000)*np.exp(-t*20)
t=tt(.05);snap=bp(rng.normal(size=len(t)),1500,3500)*np.exp(-t*90)
CH=[(45,[60,64,67,71]),(41,[60,64,65,69]),(48,[59,64,67,72]),(43,[59,62,67,69])] # Am9 Fmaj7 C G
RH=[0,.75,1.5,2.5,3.25];BR=[0,.75,1.5,2,2.75,3.5]
# secciones: 0 intro minima, 1 groove, 2 full, -1 corte
def sec(x):
    for a,b,s in [(0,2.7,0),(2.7,4.9,0),(4.9,7.05,0),(7.05,17.2,1),(17.2,22.7,1),(22.7,26.45,1),(26.45,48,2),(48,53.0,1),(53.0,56.3,0),(56.3,58.6,-1),(58.6,60.2,0),(60.2,69.0,2),(69,99,-2)]:
        if a<=x<b:return s
off=60.25-B*4*28 # el "TUYA" cae en compas
bar=0;t0=off
while t0<D:
    root,ch=CH[bar%4]
    for r in RH:
        x=t0+r*B;s=sec(x)
        if s in(0,1,2):
            for j,m in enumerate(ch):add(mus,pluck(m,.55,1.0 if s<2 else 1.7),x+j*.006,.17 if s else .13,(-.35,.3,-.15,.35)[j])
    for r in BR:
        x=t0+r*B
        if sec(x) in(1,2):add(bas,bass(root-(0 if root<46 else 12),.36),x,.27)
    for q in range(4):
        x=t0+q*B;s=sec(x)
        if s in(1,2):add(drm,kick,x,.5)
        if s in(1,2) and q%2:add(drm,clap,x,.16 if s==2 else .11,.1)
        if s==0 and q%2:add(drm,snap,x,.2)
    for e in range(8):
        x=t0+e*B/2+(.018 if e%2 else 0);s=sec(x)
        if s in(1,2):add(drm,hat,x,.05 if e%2==0 else .08,.25)
        if s==2 and e%2:add(drm,oh,x,.045,-.25)
    if True:
        for k in range(16):
            x=t0+k*B/4
            if sec(x)==2:add(mus,pluck(ch[(k*3)%4]+12,.25,1.5),x,.045,.5 if k%2 else -.5)
    bar+=1;t0+=4*B
for j,m in enumerate([33,45,52,60,64,67,71,76]):
    u=tt(2.4);y=sum(np.sin(2*np.pi*f(m)*k*u+k)*np.exp(-u*(1.1+.7*k))/k**1.3 for k in range(1,6))*np.minimum(1,u/.005)
    add(mus,y,68.95+j*.012,.085,(-.3,.3)[j%2])
add(drm,kick,68.95,.5)
ir=rng.normal(size=(int(SR*1.3),2))*np.exp(-tt(1.3)*5)[:,None];ir/=np.sqrt((ir**2).sum(0))
wet=np.stack([fftconvolve(mus[:,c],ir[:,c])[:N] for c in(0,1)],1);mus=mus+.28*hp(wet.T,250).T
music=mus+drm+bas
# ---- sfx
fx=np.zeros((N,2))
def whoosh(d=.5,lo=300,hi=5000,peak=.6):
    t=tt(d);n=rng.normal(size=len(t));p=t/d;e=np.where(p<peak,(p/peak)**2.2,((1-p)/(1-peak))**1.6)
    a=bp(n,lo,lo*3);b=bp(n,hi/3,hi);return (a*(1-e)+b*e)*e
def pop(fr=520,d=.09):
    t=tt(d);return np.sin(2*np.pi*(fr*t+fr*3*t*t))*np.exp(-t*42)
def click():
    t=tt(.03);return (hp(rng.normal(size=len(t)),2500)*np.exp(-t*330)+.5*np.sin(2*np.pi*1900*t)*np.exp(-t*240))
def ding(a=988,b=1319):
    t=tt(.6);x=np.sin(2*np.pi*a*t)*np.exp(-t*11);u=tt(.5);y=np.sin(2*np.pi*b*u)*np.exp(-u*9);x[int(.09*SR):int(.09*SR)+len(y)][:]+=y[:len(x)-int(.09*SR)];return x
def thump():
    t=tt(.5);return np.sin(2*np.pi*(42*t+70*(1-np.exp(-t*20))/20))*np.exp(-t*7)
def beep(fr,d=.12):
    t=tt(d);return np.sin(2*np.pi*fr*t)*np.minimum(1,t/.01)*np.minimum(1,(d-t)/.03)
for x,d,g in [(2.45,.55,.3),(4.62,.5,.2),(6.72,.5,.34),(11.95,.65,.3),(14.35,.4,.2),(16.3,.45,.22),(16.9,.4,.28),(18.95,.5,.24),(20.9,.45,.18),(22.45,.6,.32),(23.6,.35,.16),(25.85,.3,.16),(26.3,.65,.36),(29.2,.45,.2),(30.5,.35,.2),(31.4,.35,.2),(32.15,.6,.34),(33.45,.45,.26),(34.75,.6,.32),(35.5,.45,.24),(38.65,.65,.34),(39.55,.45,.2),(40.6,.45,.2),(42.7,.6,.32),(47.35,.5,.26),(47.75,.45,.34),(52.95,.5,.34),(55.35,.45,.22),(58.25,.5,.36),(60.6,.55,.3),(64.4,.55,.32)]:add(fx,whoosh(d),x,g,rng.uniform(-.3,.3))
for x in [2.86]:add(fx,pop(420),x,.3)
add(fx,ding(),3.4,.22);add(fx,ding(),54.07,.26)
for x in (4.95,55.6):add(fx,beep(880,.09),x,.14);add(fx,beep(1175,.09),x+.09,.14)
for x in (6.0,23.97,56.38):add(fx,pop(700,.1),x,.4);add(fx,whoosh(.22,600,7000,.4),x-.02,.14)
for i in range(15):add(fx,click(),17.7+i*1.25/15+rng.uniform(-.015,.015),.2+.08*rng.random(),rng.uniform(-.2,.2))
for x in [16.8,21.5,22.1,23.86,40.02,67.74]:add(fx,click(),x,.5);add(fx,click(),x+.07,.25)
t=tt(.28);add(fx,np.sin(2*np.pi*(420*t-480*t*t))*np.exp(-t*8),25.18,.22)
for i in range(12):add(fx,click(),26.03+i*.035,.07)
for x in [30.64,31.55]:add(fx,pop(560 if x<31 else 760,.12),x,.36)
for i in range(26):add(fx,beep(700+i*28,.025),35.72+1.1*(1-(1-i/26)**.6),.05)
for i in range(7):add(fx,pop(560+i*50),36.15+i*.22,.2,(-.4,.4)[i%2])
for x in [43.2,43.9,44.63,45.33,46.25]:add(fx,whoosh(.28,400,4000,.5),x-.08,.2);add(fx,pop(300,.1),x+.14,.25)
for x in [7.2,11.5,26.5,52.15,60.25,64.85]:add(fx,thump(),x,.5)
add(fx,pop(500,.12),53.34,.36);
t=tt(.5);n=bp(rng.normal(size=len(t)),2000,6000)*(np.sin(2*np.pi*7*t)**2)*.5;add(fx,n,40.95,.05);add(fx,n,41.85,.07)
for x in [60.92,61.68,62.2]:add(fx,pop(640,.1),x,.24)
for i,x in enumerate([62.75,63.25,63.85]):add(fx,ding(988+i*110,1319+i*150),x,.13)
add(fx,ding(1319,1760),67.86,.2)
for a,b in((4.95,5.98),(55.6,56.35)):
    u=tt(b-a);add(fx,bp(rng.normal(size=len(u)),500,2500)*(.4+.6*np.abs(np.sin(u*17)*np.sin(u*6.3)))*np.minimum(1,(b-a-u)/.05),a,.09)
# ---- voz
subprocess.run('ffmpeg -v error -y -i vo.mp3 -af "highpass=f=75,equalizer=f=220:t=q:w=1:g=-1.5,equalizer=f=3400:t=q:w=1.1:g=2.5,acompressor=threshold=-20dB:ratio=3:attack=6:release=120:makeup=2" -ar 44100 -ac 1 -c:a pcm_f32le vo.wav',shell=True,check=True)
_,v=wavfile.read('vo.wav');v=v/np.abs(v).max()
seg=[(0,1.9,.45),(2.2,7.3,4.833+2.2),(7.45,12.45,7.45+4.77),(12.7,17.45,12.7+4.726),(17.65,20.3,17.65+5.58),(20.5,26.3,20.5+6.108),(26.45,27.85,26.45+6.1),(28.05,31.8,28.05+6.9),(31.95,35.95,31.95+7.05),(36.12,40.95,36.12+7.05),(41.05,45.5,41.05+7.1),(45.67,47.3,45.67+10.98),(47.4,53.4,47.4+11.25),(53.55,57.05,53.55+11.3)]
vo=np.zeros((N,2));fd=int(.02*SR)
for a,b,x in seg:
    s=v[int(a*SR):int(b*SR)].copy()
    if len(s)>2*fd:s[:fd]*=np.linspace(0,1,fd);s[-fd:]*=np.linspace(1,0,fd)
    if a==45.67:s=np.tanh(bp(s,420,3000,3)*2.6)*.62 # audio de WhatsApp
    add(vo,s,x,.8)
env=lp(np.abs(vo[:,0]),5,1);env=np.clip(env/.09,0,1);duck=(1-.58*env)[:,None]
def rms(x):y=x[np.abs(x[:,0])>1e-3];return np.sqrt((y**2).mean())
music*=.088/rms(music)
mix=vo+music*duck+fx*.75*(1-.25*env)[:,None]
end=np.ones(N);k=int(1.2*SR);end[-k:]=np.linspace(1,0,k);mix*=end[:,None]
mix=np.tanh(mix*1.05)
wavfile.write('mix.wav',SR,(mix/np.abs(mix).max()*.95*32767).astype('int16'))
print('rms voz %.3f musica %.3f fx %.3f'%(rms(vo),rms(music),rms(fx)))
