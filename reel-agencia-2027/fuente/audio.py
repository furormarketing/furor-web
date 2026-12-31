import numpy as np, subprocess
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
SR=44100;D=60.4;N=int(SR*D);rng=np.random.default_rng(7)
bp=lambda x,lo,hi,o=2:sosfilt(butter(o,[lo,hi],'band',fs=SR,output='sos'),x)
lp=lambda x,f,o=2:sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
hp=lambda x,f,o=2:sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
tt=lambda d:np.arange(int(SR*d))/SR
def add(b,s,t,g=1,pan=0):
    i=int(t*SR);
    if i<0 or i>=N:return
    n=min(len(s),N-i);b[i:i+n,0]+=s[:n]*g*(1-max(0,pan));b[i:i+n,1]+=s[:n]*g*(1+min(0,pan))

from warp import *
import mido,os
Q=B/4;SM='samp/'
def smp(n,g=1,sp=1,mx=None):
    r=subprocess.run(['ffmpeg','-v','error','-i',SM+n+'.flac','-af','asetrate=%d*%f,aresample=%d'%(int(subprocess.run(['ffprobe','-v','error','-show_entries','stream=sample_rate','-of','csv=p=0',SM+n+'.flac'],capture_output=True,text=True).stdout.split()[0]),sp,SR),'-ac','1','-f','f32le','-'],capture_output=True).stdout
    x=np.frombuffer(r,'<f4').astype(float);x=x/np.abs(x).max()*g
    if mx:x=x[:int(mx*SR)].copy();k=min(len(x),int(.02*SR));x[-k:]*=np.linspace(1,0,k)
    return x
kick=smp('bd_haus');kk=smp('bd_klub');sn=smp('sn_dolf');clap=smp('perc_snap2');hatc=smp('hat_gem');hat2=smp('hat_snap');opn=smp('drum_cymbal_open',mx=.2);crash=smp('drum_splash_hard');boom=smp('misc_cineboom',mx=3.5);rew=smp('vinyl_scratch')
tt_=tt(.3);sub=np.sin(2*np.pi*(46*tt_+90*(1-np.exp(-tt_*30))/30))*np.exp(-tt_*9)
drm=np.zeros((N,2));mus=np.zeros((N,2))
P=lambda n:T0+n*B
END=114
# secciones por pulso: g groove, f lleno, b quiebre, l liviano
def sec(n):
    for a,b,s in [(-8,0,'m'),(0,6,'f'),(6,20,'l'),(20,28,'g'),(28,32,'b'),(32,46,'f'),(46,48,'b'),(48,55,'g'),(55,63,'f'),(63,64,'b'),(64,72,'f'),(72,88,'f'),(88,97,'q'),(97,98,'b'),(98,END,'f')]:
        if a<=n<b:return s
    return '-'
kicks=[]
for n in range(-8,END):
    s=sec(n);x=P(n)
    if x<0:continue
    if s in 'fgl' :
        add(drm,kick,x,.75 if s!='l' else .6);add(drm,kk,x,.25);add(drm,sub,x,.5 if s!='l' else .35);kicks.append(x)
        if n%2 and s!='l':add(drm,clap,x,.42);add(drm,clap,x+.012,.25,.5);add(drm,sn,x,.3)
        elif n%2:add(drm,clap,x,.25)
        add(drm,opn,x+2*Q,.2 if s=='f' else .11,.2)
    if s in 'fgl':
        for k in range(4):add(drm,hatc if k%2==0 else hat2,x+k*Q+(.012 if k%2 else 0),(.17,.12,.22,.13)[k]*(1 if s!='l' else .6),(-.3,.35)[k%2])
for n in (0,32,48,64,72,98):add(drm,crash,P(n),.34)
for n in (0,32,64,98,END):add(drm,boom,P(n),.36)
# redobles
for a,b in((28,32),(94,98)):
    m=int((b-a)*4)
    for k in range(m):
        p=k/m
        if k%2==0 or p>.5:add(drm,sn,P(a)+k*Q,.06+.26*p*p)
        if p>.75:add(drm,sn,P(a)+k*Q+Q/2,.05+.22*p*p)
for a in(5,46,63,71):
    for k in range(4):add(drm,sn,P(a)+k*Q,.12+.07*k,(-.4,-.1,.2,.4)[k])
add(drm,rew,P(-1)+.1,.35);add(drm,rew,P(63.5),.3)
# instrumentos con FluidSynth
def stem(name,prog,notes,ch=0,vol=100):
    mf=mido.MidiFile(ticks_per_beat=480);t=mido.MidiTrack();mf.tracks.append(t);t.append(mido.MetaMessage('set_tempo',tempo=mido.bpm2tempo(120)));t.append(mido.Message('program_change',program=prog,channel=ch));ev=[]
    for x,m,d,v in notes:
        if x<0:continue
        ev.append((x,1,m,v));ev.append((x+d,0,m,0))
    ev.sort(key=lambda e:(e[0],e[1]));last=0
    for x,o,m,v in ev:
        k=int(round(x*960));t.append(mido.Message('note_on' if o else 'note_off',note=m,velocity=int(min(127,v)),channel=ch,time=k-last));last=k
    mf.save(name+'.mid');subprocess.run(['fluidsynth','-ni','-q','-R','0','-C','0','-g','.7','-r',str(SR),'-F',name+'.wav','/usr/share/sounds/sf2/FluidR3_GM.sf2',name+'.mid'],check=True,capture_output=True)
    _,y=wavfile.read(name+'.wav');y=y/32768.;o=np.zeros((N,2));k=min(N,len(y));o[:k]=y[:k];return o/np.sqrt((o[np.abs(o[:,0])>1e-3]**2).mean())
RT=[45,45,41,43];CH=[[57,60,64,67],[57,60,64,69],[57,60,65,69],[59,62,67,71]]
hu=lambda:rng.uniform(-.004,.004)
bas,pia,bra,tru,cla,per,pad=[],[],[],[],[],[],[]
BP=[(0,0,.9),(3,12,.5),(4,0,.7),(6,0,.6),(7,12,.4),(10,0,.9),(11,7,.5),(13,10,.5),(14,12,.7)]
HK=[[(0,69),(3,72),(6,74),(8,76),(11,74),(14,72)],[(0,76),(3,79),(6,76),(10,74),(12,72),(14,69)],[(0,81),(3,81),(6,79),(8,76),(11,74),(14,72)],[(2,74),(4,76),(7,79),(10,76),(12,74),(15,71)]]
for n in range(-8,END):
    s=sec(n);b0=n if n<48 else n;bar=((n)//4);r=RT[bar%4];c=CH[bar%4];q0=(n%4)*4
    for k in range(4):
        st=q0+k;x=P(n)+k*Q
        if s in 'mfgl':
            for (kk_,o,v) in BP:
                if kk_==st:bas.append((x+hu(),r-12+o+(12 if r-12+o<33 else 0),Q*(1.7 if v>.6 else .8),70+45*v))
        if s in 'mfg' and st in(0,3,6,10,13):
            for m in c:pia.append((x+hu(),m+12,Q*1.3,88+12*(st in(0,6))))
        if s in 'fgl' and st in(2,5,7,9,12,15):cla.append((x+hu(),c[st%3]+12,Q*.6,70+20*(st%2)))
        if s in 'fg':
            for g,pt,v in((63,(3,6,11,14),92),(64,(7,15),85),(62,(2,10),75),(70,range(16),45),(56,(0,6,12),52),(65,(13,),70)):
                if st in pt:per.append((x+hu(),g,Q,v+rng.integers(-8,8)))
        if s=='f':
            for kk_,m in HK[bar%4]:
                if kk_==st:
                    bra.append((x,m,Q*1.8,112));bra.append((x,m-12,Q*1.8,100));tru.append((x,m,Q*1.6,108))
        if s=='l' and n%4==0 and k==0:
            for m in c:pia.append((x,m+12,Q*2,70))
        if s=='q' and st==0 or s=='b' and n in(28,30,94):
            if k==0 :
                for m in c:pia.append((x,m+12,B*3.6,84));pad.append((x,m,B*3.9,80));
                pad.append((x,r,B*3.9,80))
for i,o in enumerate([29.5,30.6,31.1,31.82,32.38]):
    for m in(69,72,76,81):bra.append((I(o),m,.16,118))
for m in(45,57,60,64,69,72,76):pia.append((P(END),m,1.6,115));bra.append((P(END),m+12 if m<60 else m,.3,118))
bas.append((P(END),45,1.2,115))
J=[('bas',36,bas,0,.105),('pia',1,pia,0,.05),('bra',61,bra,0,.055),('tru',56,tru,0,.02),('cla',7,cla,0,.022),('per',0,per,9,.045),('pad',48,pad,0,.035)]
from concurrent.futures import ThreadPoolExecutor
with ThreadPoolExecutor(4) as ex:ST=dict(zip([j[0] for j in J],ex.map(lambda j:stem('st_'+j[0],j[1],j[2],j[3])*j[4],J)))
B_=ST['bas'];B_=np.tanh(B_*4)/4*1.15
pump=np.ones(N)
for x in kicks:
    i=int(x*SR);k=int(.26*SR);u=np.linspace(0,1,k);e=.35+.65*u**.8;m=min(k,N-i);pump[i:i+m]=np.minimum(pump[i:i+m],e[:m])
wet=ST['pia']+ST['bra']+ST['tru']*1+ST['cla']+ST['per']*.4+ST['pad']
ir=rng.normal(size=(int(SR*1.3),2))*np.exp(-tt(1.3)*4.5)[:,None];ir/=np.sqrt((ir**2).sum(0))
rev=hp(np.stack([fftconvolve(wet[:,c],ir[:,c])[:N] for c in(0,1)],1).T,350).T
dl=np.zeros((N,2));d=int(3*Q*SR);dl[d:]=(ST['bra']+ST['tru'])[:-d,::-1]*.28
mus=(hp((ST['pia']+ST['bra']+ST['tru']+ST['cla']+ST['pad']).T,150).T+dl+.3*rev)*(.45+.55*pump)[:,None]+ST['per']
def riser(a,b,g):
    t=tt(b-a);p=t/(b-a);n=rng.normal(size=len(t));add(mus,(bp(n,400,1600)*(1-p)+bp(n,2500,9000)*p)*p**2.2,a,g)
riser(P(-5),P(0),.12);riser(P(28),P(32),.2);riser(P(45),P(48),.1);riser(P(61),P(64),.12);riser(P(92),P(98),.2)
music=mus*1.0+drm*.36+B_*pump[:,None]
music=music+.55*hp(music.T,4500).T
# arranque apagado, como si sonara en otra pieza, y se abre en el golpe
k=int(P(0)*SR);pre=lp(music[:k].T,480).T*1.5;music[:k]=pre
q=int(.09*SR);music[k-q:k]*=np.linspace(1,0,q)[:,None]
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

_add=add
def add(o,s,x,g=1,p=0):
    x=I(x)
    if x is not None:_add(o,s,x,g,p)
for x,d,g in [(1.42,.5,.3),(3.55,.55,.3),(6.75,.5,.3),(7.4,.5,.16),(12.95,.5,.26),(17.05,.4,.2),(18.75,.65,.4),(20.4,1.0,.34),(21.55,.4,.18),(25.4,.8,.36),(28.7,.45,.2),(29.2,.5,.24),(33.2,.28,.3),(37.7,.6,.4),(39.3,.4,.4),(49.85,.6,.34),(52.5,.6,.34),(54.55,.4,.2),(56.35,.5,.3)]:add(fx,whoosh(d),x,g,rng.uniform(-.3,.3))
for i in range(12):add(fx,click(),2.14+i*.8/12,.26+.08*rng.random())
for i in range(72):add(fx,click(),7.8+i*4.75/72+rng.uniform(-.01,.01),.17+.09*rng.random(),rng.uniform(-.2,.2))
for x in [1.36,1.98,3.5,6.75,7.62,12.9,18.68,62.08]:add(fx,click(),x,.6);add(fx,click(),x+.07,.3)
add(fx,ding(),17.12,.2);add(fx,pop(420),13.0,.3)
for i in range(3):add(fx,pop(500+i*60),4.3+i*.4,.12)
for x in [20.75,20.95,21.12,26.35,36.05,56.5]:add(fx,thump(),x,.6)
for x in [23.5,24.2,24.72]:add(fx,pop(620,.11),x,.34)
for x in [29.5,30.6,31.1,31.82,32.38]:add(fx,pop(480+40*(x-29.5)),x-.04,.3)
for x in [44.72,47.2,49.85]:add(fx,click(),x-.05,.5);add(fx,pop(380,.13),x,.4)
for x in [45.45,45.95,46.42]:add(fx,whoosh(.25,400,4000,.5),x,.2)
for i in range(6):add(fx,ding(988+i*55,1319+i*70),47.75+i*.27,.13,(-.3,.3)[i%2])
for x in [59.75,61.25]:add(fx,pop(560),x,.36)
add(fx,ding(1319,1760),62.13,.2);[add(fx,ding(1319,1760),50.78+i*.32,.13) for i in range(3)]

add=_add
for n in (0,32,64,72,98):add(fx,thump(),P(n),.5)
for x in(.25,.6,.95):add(fx,thump(),x,.3)
# ---- voz
subprocess.run('ffmpeg -v error -y -i vo.mp3 -af "highpass=f=75,equalizer=f=220:t=q:w=1:g=-1.5,equalizer=f=3400:t=q:w=1.1:g=2.5,acompressor=threshold=-20dB:ratio=3:attack=6:release=120:makeup=2" -ar 44100 -ac 1 -c:a pcm_f32le vo.wav',shell=True,check=True)
_,v=wavfile.read('vo.wav');v=v/np.abs(v).max();g=lambda y:np.sqrt((y[np.abs(y)>.02]**2).mean())
subprocess.run('ffmpeg -v error -y -i vo2.mp3 -af "highpass=f=75,equalizer=f=220:t=q:w=1:g=-1.5,equalizer=f=3400:t=q:w=1.1:g=2.5,acompressor=threshold=-20dB:ratio=3:attack=6:release=120:makeup=2" -ar 44100 -ac 1 -c:a pcm_f32le vo2.wav',shell=True,check=True)
_,v2=wavfile.read('vo2.wav');v2=v2/np.abs(v2).max();v2=v2*g(v)/g(v2)
seg=[(.1,3.0,.35),(3.70,6.75,3.72),(7.2,9.62,I(7.55)),(9.95,12.3,I(10.3)),(12.63,14.2,I(13.43)),(14.35,16.0,I(15.15)),(16.33,18.4,I(19.43)),(18.55,20.1,I(21.65)),(20.33,22.6,I(23.43)),(22.85,25.95,I(26.2)),(.03,3.86,I(29.41),2),(3.88,6.24,P(64)-.03,2),(39.53,40.95,I(44.97)),(41.1,42.55,I(47.47)),(6.26,8.5,I(50.17),2),(44.58,47.95,I(52.87)),(8.59,16.32,I(56.46),2)]
print([(round(o[2],2),round(o[2]+o[1]-o[0],2)) for o in seg])
vo=np.zeros((N,2));fd=int(.02*SR)
for a,b,x,*o in seg:
    s=(v2 if o else v)[int(a*SR):int(b*SR)].copy()
    if len(s)>2*fd:s[:fd]*=np.linspace(0,1,fd);s[-fd:]*=np.linspace(1,0,fd)
    add(vo,s,x,.8)
env=lp(np.abs(vo[:,0]),5,1);env=np.clip(env/.09,0,1);duck=(1-.58*env)[:,None]
def rms(x):y=x[np.abs(x[:,0])>1e-3];return np.sqrt((y**2).mean())
music*=.118/rms(music)
mix=vo+music*(1-.58*env)[:,None]+fx*.75*(1-.25*env)[:,None]
end=np.ones(N);k=int(1.2*SR);end[-k:]=np.linspace(1,0,k);mix*=end[:,None]
mix=np.tanh(mix*1.05)
wavfile.write('mix.wav',SR,(mix/np.abs(mix).max()*.95*32767).astype('int16'))
print('rms voz %.3f musica %.3f fx %.3f'%(rms(vo),rms(music),rms(fx)))
for nm,x in [('drm',drm*.36),('bas',B_),('mus',mus)]:print(nm,round(float(rms(x)),3))
for n0,n1 in [(0,6),(6,20),(20,28),(28,32),(32,46),(48,55),(55,63),(64,72),(72,88),(88,97),(98,114)]:
    y=music[int(P(n0)*SR):int(P(n1)*SR),0];F=np.abs(np.fft.rfft(y))**2;f_=np.fft.rfftfreq(len(y),1/SR);T=F.sum();print(n0,n1,'rms %.3f pico %.2f'%(np.sqrt((y**2).mean()),np.abs(y).max()),[round(100*F[(f_>=a)&(f_<b)].sum()/T) for a,b in((0,120),(120,400),(400,2000),(2000,6000),(6000,20000))])
