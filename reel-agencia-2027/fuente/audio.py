import numpy as np, subprocess
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
SR=44100;D=65.6;N=int(SR*D);rng=np.random.default_rng(7)
bp=lambda x,lo,hi,o=2:sosfilt(butter(o,[lo,hi],'band',fs=SR,output='sos'),x)
lp=lambda x,f,o=2:sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
hp=lambda x,f,o=2:sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
tt=lambda d:np.arange(int(SR*d))/SR
def add(b,s,t,g=1,pan=0):
    i=int(t*SR);
    if i<0 or i>=N:return
    n=min(len(s),N-i);b[i:i+n,0]+=s[:n]*g*(1-max(0,pan));b[i:i+n,1]+=s[:n]*g*(1+min(0,pan))

B=60/123;Q=B/4;mus=np.zeros((N,2));drm=np.zeros((N,2));bas=np.zeros((N,2));T0=3.7
f=lambda m:440*2**((m-69)/12)
def sq(m,d,cut=2600,det=.006):
    t=tt(d);x=sum(np.sin(2*np.pi*f(m)*(1+s)*k*t)/k for s in(-det,det) for k in range(1,12));return lp(x,cut)*np.minimum(1,t/.004)*np.exp(-t*5)*np.minimum(1,(d-t)/.02)*.3
def bell(m,d=.22):
    t=tt(d);return bp(np.sign(np.sin(2*np.pi*f(m)*t))+np.sign(np.sin(2*np.pi*f(m)*1.48*t)),500,5000)*np.exp(-t*16)*.4
def bass(m,d):
    t=tt(d);return np.tanh(2.2*np.sin(2*np.pi*f(m)*t)+.5*np.sin(4*np.pi*f(m)*t))*np.minimum(1,t/.005)*np.minimum(1,(d-t)/.03)*np.exp(-t*2.5)
t=tt(.34);kick=np.sin(2*np.pi*(47*t+(170-47)*(1-np.exp(-t*34))/34))*np.exp(-t*8.5)+.22*rng.normal(size=len(t))*np.exp(-t*260)
t=tt(.17);sn=(bp(rng.normal(size=len(t)),1100,6500)*np.exp(-t*30)+.6*np.sin(2*np.pi*210*t)*np.exp(-t*34))
t=tt(.12);tom=np.sin(2*np.pi*(120*t+60*(1-np.exp(-t*30))/30))*np.exp(-t*22)
t=tt(.05);hat=hp(rng.normal(size=len(t)),7500)*np.exp(-t*80)
RT=[45,45,41,43];CH=[[57,60,64],[57,60,64],[57,60,65],[55,59,62]]
RIFF=[(0,76),(3,76),(6,74),(8,72),(11,74),(14,69)],[(0,76),(3,76),(6,79),(8,76),(11,74),(14,72)],[(0,77),(3,77),(6,76),(8,72),(11,69),(14,72)],[(0,74),(3,74),(6,71),(8,74),(11,79),(14,74)]
def sec(x): # 0 nada,1 groove suave,2 full,3 quiebre
    for a,b,s in [(3.65,7.0,2),(7.0,17.05,1),(17.05,19.25,3),(19.25,42.7,2),(42.7,43.85,3),(43.85,52.6,2),(52.6,56.35,3),(56.35,64.3,2)]:
        if a<=x<b:return s
    return 0
bar=0;t0=T0
while t0<D:
    i=bar%4
    for k in range(16):
        x=t0+k*Q;s=sec(x)
        if s in(1,2):
            if k%4==0:add(drm,kick,x,.55)
            if k in(3,6,11,14):add(drm,sn,x,.26 if s==2 else .15,.08)
            if s==2 and k in(7,10,15):add(drm,tom,x,.2,-.3)
            add(drm,hat,x,(.05,.025,.075,.025)[k%4]*(1 if s==2 else .6),.25)
            if k in(0,3,6,8,11,14):add(bas,bass(RT[i]-12,.24),x,.34 if s==2 else .26)
        if s and k in(0,3,6,10,12):
            for j,m in enumerate(CH[i]):add(mus,sq(m,.3 if s!=3 else .5,2600 if s==2 else 900),x,.1,(-.4,.4,0)[j])
        if s==2 and k in(2,5,9,13):add(mus,bell(69 if k%2 else 76),x,.07,.45)
    for k,m in RIFF[i]:
        x=t0+k*Q
        if sec(x)==2 and (bar//4)%2==0:add(mus,sq(m,.26,4200,.004),x,.13,-.12);add(mus,sq(m,.2,3000),x+3*Q,.04,.5)
    bar+=1;t0+=16*Q
def riser(a,b,g):
    t=tt(b-a);p=t/(b-a);n=rng.normal(size=len(t));add(mus,(bp(n,400,1600)*(1-p)+bp(n,2500,9000)*p)*p**2.2,a,g)
riser(17.6,19.3,.3);riser(42.7,43.9,.22);riser(54.8,56.45,.3)
for m in(33,45,57,60,64,69):add(mus,sq(m,1.1,2200),64.3,.12)
add(drm,kick,64.3,.6);add(drm,sn,64.3,.3)
ir=rng.normal(size=(int(SR*1.1),2))*np.exp(-tt(1.1)*6)[:,None];ir/=np.sqrt((ir**2).sum(0))
mus+=.22*hp(np.stack([fftconvolve(mus[:,c],ir[:,c])[:N] for c in(0,1)],1).T,300).T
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

for x,d,g in [(1.42,.5,.3),(3.55,.55,.3),(6.75,.5,.3),(7.4,.5,.16),(12.95,.5,.26),(17.05,.4,.2),(18.75,.65,.4),(20.4,1.0,.34),(21.55,.4,.18),(25.4,.8,.36),(28.7,.45,.2),(29.2,.5,.24),(33.75,.5,.2),(35.35,.6,.36),(37.6,.7,.38),(39.5,.6,.32),(42.95,.4,.24),(43.85,.7,.34),(49.85,.6,.34),(52.5,.6,.34),(54.55,.4,.2),(56.35,.5,.3)]:add(fx,whoosh(d),x,g,rng.uniform(-.3,.3))
for i in range(12):add(fx,click(),2.14+i*.8/12,.26+.08*rng.random())
for i in range(72):add(fx,click(),7.8+i*4.75/72+rng.uniform(-.01,.01),.17+.09*rng.random(),rng.uniform(-.2,.2))
for x in [1.36,1.98,3.5,6.75,7.62,12.9,18.68,34.98,62.08]:add(fx,click(),x,.6);add(fx,click(),x+.07,.3)
add(fx,ding(),17.12,.2);add(fx,pop(420),13.0,.3)
for i in range(3):add(fx,pop(500+i*60),4.3+i*.4,.12)
for x in [20.75,20.95,21.12,26.35,36.05,56.5]:add(fx,thump(),x,.6)
for x in [23.5,24.2,24.72]:add(fx,pop(620,.11),x,.34)
for x in [29.5,30.6,31.1,31.82,32.38]:add(fx,pop(480+40*(x-29.5)),x-.04,.3)
for i in range(24):add(fx,click(),35.98+.8*(i/24)**1.6,.1)
for x in [39.94,40.76,41.12,41.86,42.4]:add(fx,pop(560),x,.34);add(fx,click(),x,.3)
add(fx,ding(1319,1760),43.15,.14)
for x in [44.72,47.2,49.85]:add(fx,click(),x-.05,.5);add(fx,pop(380,.13),x,.4)
for x in [45.45,45.95,46.42]:add(fx,whoosh(.25,400,4000,.5),x,.2)
for i in range(6):add(fx,ding(988+i*55,1319+i*70),47.75+i*.27,.13,(-.3,.3)[i%2])
for x in [59.75,61.25]:add(fx,pop(560),x,.36)
add(fx,ding(1319,1760),62.13,.2);[add(fx,ding(1319,1760),50.78+i*.32,.13) for i in range(3)]
# ---- voz
subprocess.run('ffmpeg -v error -y -i vo.mp3 -af "highpass=f=75,equalizer=f=220:t=q:w=1:g=-1.5,equalizer=f=3400:t=q:w=1.1:g=2.5,acompressor=threshold=-20dB:ratio=3:attack=6:release=120:makeup=2" -ar 44100 -ac 1 -c:a pcm_f32le vo.wav',shell=True,check=True)
_,v=wavfile.read('vo.wav');v=v/np.abs(v).max();g=lambda y:np.sqrt((y[np.abs(y)>.02]**2).mean())
subprocess.run('ffmpeg -v error -y -i vo2.mp3 -af "highpass=f=75,equalizer=f=220:t=q:w=1:g=-1.5,equalizer=f=3400:t=q:w=1.1:g=2.5,acompressor=threshold=-20dB:ratio=3:attack=6:release=120:makeup=2" -ar 44100 -ac 1 -c:a pcm_f32le vo2.wav',shell=True,check=True)
_,v2=wavfile.read('vo2.wav');v2=v2/np.abs(v2).max();v2=v2*g(v)/g(v2)
seg=[(.1,3.0,.35),(3.70,6.75,3.7),(7.2,9.62,7.55),(9.95,12.3,10.3),(12.63,14.2,13.43),(14.35,16.0,15.15),(16.33,18.4,19.43),(18.55,20.1,21.65),(20.33,22.6,23.43),(22.85,25.95,26.2),(.03,3.86,29.41,2),(31.05,35.15,34.05),(26.2,30.8,39.89),(39.53,40.95,44.97),(41.1,42.55,47.47),(6.26,8.5,50.17,2),(44.58,47.95,52.87),(8.59,16.32,56.46,2)]
vo=np.zeros((N,2));fd=int(.02*SR)
for a,b,x,*o in seg:
    s=(v2 if o else v)[int(a*SR):int(b*SR)].copy()
    if len(s)>2*fd:s[:fd]*=np.linspace(0,1,fd);s[-fd:]*=np.linspace(1,0,fd)
    add(vo,s,x,.8)
env=lp(np.abs(vo[:,0]),5,1);env=np.clip(env/.09,0,1);duck=(1-.58*env)[:,None]
def rms(x):y=x[np.abs(x[:,0])>1e-3];return np.sqrt((y**2).mean())
music*=.1/rms(music)
mix=vo+music*duck+fx*.75*(1-.25*env)[:,None]
end=np.ones(N);k=int(1.2*SR);end[-k:]=np.linspace(1,0,k);mix*=end[:,None]
mix=np.tanh(mix*1.05)
wavfile.write('mix.wav',SR,(mix/np.abs(mix).max()*.95*32767).astype('int16'))
print('rms voz %.3f musica %.3f fx %.3f'%(rms(vo),rms(music),rms(fx)))
