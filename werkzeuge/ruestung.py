# Schneidet die Ruestungsboegen der Maus zu (je zwei Bilder mit drei Posen). Aufruf: python3 ruestung.py ROHORDNER ZIEL
import sys,json
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as N
R,Z=sys.argv[1:3];K=.46
FUSS=[None,None,None,(395,836),(1020,851),(1573,850)]
ALT=[[0,0,279,270,151.1,268.6],[283,0,413,251,151.1,249.8],[700,0,256,264,123.3,262.7],[960,0,327,225,169.7,223.6],[1291,0,241,312,135.2,310.0],[1536,0,361,226,150.0,225.4]]
KL=[(214,139,281,61),(596,111,700,103),(879,127,960,73),(1070,127,958,203),(1385,70,1290,-4),(1810,162,1901,231)]
aus={}
for n in('eiche','kaefer'):
    T=[]
    for b in'ab':
        im=Image.open(f'{R}/{n}_{b}.png').convert('RGBA');a=np.array(im);v=a[...,3].astype(float);a[...,3]=np.clip((v-70)*255/185,0,255)
        l,c=N.label(a[...,3]>120,np.ones((3,3)));g=N.sum(np.ones_like(l),l,range(1,c+1));g3=sorted(np.argsort(-g)[:3]+1,key=lambda q:np.where(l==q)[1].mean())
        d=np.stack([N.distance_transform_edt(l!=q) for q in g3]);nah=d.argmin(0)
        for i,q in enumerate(g3):
            e=a.copy();e[...,3]=np.where((nah==i)&(d[i]<40),e[...,3],0);t=Image.fromarray(e);bb=t.getbbox();t=t.crop(bb)
            if b=='a':
                ys,xs=np.where(l==q);u=ys.max();fx=xs[ys>u-max(8,(u-ys.min())*.06)];f=(fx.min()+fx.max())/2,u
            else:f=FUSS[3+i]
            T.append((t.convert('RGBa').resize((round(t.width*K),round(t.height*K)),Image.LANCZOS).convert('RGBA'),(f[0]-bb[0])*K,(f[1]-bb[1])*K))
    W=sum(t[0].width+4 for t in T);H=max(t[0].height for t in T);S=Image.new('RGBA',(W,H));m=Image.new('L',(W,H));dr=ImageDraw.Draw(m);x=0;p=[]
    for i,(t,fx,fy) in enumerate(T):
        S.paste(t,(x,0));p.append([x,0,t.width,t.height,round(fx),round(fy)]);A=ALT[i];ox=x+fx-A[0]-A[4];oy=fy-A[5];q=KL[i];dr.line((q[0]+ox,q[1]+oy,q[2]+ox,q[3]+oy),fill=255,width=30);x+=t.width+4
    S.save(f'{Z}/{n}ruestung.webp',quality=88,method=4)
    a=np.asarray(S).astype(float);mx=a[...,:3].max(-1);s=(mx-a[...,:3].min(-1))/np.maximum(mx,1);k=N.binary_closing((np.asarray(m)>0)&(s<.42)&(a[...,3]>60),iterations=2);l,c=N.label(k);g=N.sum(k,l,range(1,c+1));k=np.isin(l,[i+1 for i in range(c) if g[i]>250])
    k=np.asarray(Image.fromarray((k*255).astype('uint8')).filter(ImageFilter.GaussianBlur(.9)));L=np.clip(mx*1.5,0,255);Image.fromarray(np.dstack([L,L,L,np.minimum(k,a[...,3])]).astype('uint8')).save(f'{Z}/klinge_{n}.webp',quality=86);aus[n]=p
print(json.dumps(aus))
