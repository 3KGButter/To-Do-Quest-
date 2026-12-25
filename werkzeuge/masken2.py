# Trennt Kleidung und Waffe jeder Figur als graue Ebenen ab, die szene.js einfaerbt. Aufruf: python3 masken2.py QUELLE ZIEL
import sys
from PIL import Image,ImageFilter
import numpy as np
from scipy import ndimage as N
Q,Z=sys.argv[1:3]
P={'morlo':1,'hasel':1,'brom':1,'fenja':1,'lune':1,'mira':1}
def lade(n):
    im=Image.open(f'{Q}/{n}.webp').convert('RGBA');a=np.asarray(im).astype(float);h=np.asarray(im.convert('RGB').convert('HSV')).astype(float)
    return im,a,h[...,0]*360/255,h[...,1]/255,h[...,2]
def ebene(a,m,name,f,klein=120,gl=2):
    m=N.binary_closing(m,iterations=gl);l,n=N.label(m);z=N.sum(m,l,range(1,n+1));m=np.isin(l,[i+1 for i in range(n) if z[i]>klein])
    k=np.asarray(Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.GaussianBlur(.9)))
    lum=a[...,:3]@[.35,.5,.15];s=lum[m];L=np.clip(lum*f*150/np.percentile(s,70),0,255)
    Image.fromarray(np.dstack([L,L,L,np.minimum(k,a[...,3])]).astype('uint8')).save(f'{Z}/{name}.webp',quality=86)
def weich(im,r):
    b=im.convert('RGBa').filter(ImageFilter.GaussianBlur(r)).convert('RGBA').convert('RGB').convert('HSV');h=np.asarray(b).astype(float);return h[...,0]*360/255,h[...,1]/255,h[...,2]
def poly(im,ps):
    from PIL import ImageDraw
    p=Image.new('L',im.size);d=ImageDraw.Draw(p)
    for q in ps:d.polygon(q,fill=255)
    return np.asarray(p)>0
def hue(h,x,y):return(h>=x)&(h<=y)
# grobe Umrisse, damit Stacheln, Fell und Taschen nicht mitgefaerbt werden
HASEL=[[(60,130),(125,115),(180,150),(190,295),(10,295),(20,200)],[(320,120),(445,120),(450,300),(265,300),(275,200)],[(735,130),(800,110),(900,250),(890,290),(690,290),(690,200)],[(1000,200),(1130,130),(1120,250),(1100,390),(925,390),(930,260)],[(1290,110),(1400,115),(1400,280),(1245,280),(1250,200)],[(1610,150),(1700,130),(1795,270),(1790,305),(1570,305),(1590,200)]]
BROM=[[(70,170),(215,190),(215,320),(70,320)],[(310,75),(440,75),(440,185),(290,185)],[(700,60),(850,60),(850,205),(690,205)],[(1010,55),(1190,55),(1190,165),(1010,165)],[(1360,165),(1520,170),(1520,325),(1360,325)],[(1610,50),(1770,50),(1770,175),(1610,175)]]
F1=[(415,70),(455,50),(525,80),(485,90),(478,125),(560,155),(540,230),(520,190),(480,165),(440,180),(420,240),(350,280),(345,240),(395,175),(425,120)]
FENJA=[[(130,110),(135,60),(170,45),(222,75),(190,95),(185,130),(228,150),(215,175),(180,165),(150,225),(75,302),(60,270),(110,150)],F1,[(775,70),(800,45),(860,55),(830,70),(800,90),(810,120),(870,140),(880,200),(850,170),(820,160),(800,230),(745,255),(750,200),(790,140),(775,110)],[(x+647,y) for x,y in F1]]
HAMMER=[[(0,0),(100,0),(100,95),(0,95)],[(580,0),(685,0),(685,120),(580,120)],[(825,165),(890,165),(890,260),(825,260)],[(886,50),(965,50),(965,170),(886,170)],[(1233,0),(1330,0),(1330,95),(1233,95)],[(1780,125),(1873,125),(1873,215),(1780,215)]]
im,a,h,s,v=lade('morlo');A=a[...,3]>40;ebene(a,A&hue(h,205,255)&(s>.3)&(v<215)&(v>30),'kleid_morlo',1);ebene(a,(a[...,3]>10)&hue(h,185,240)&(v>=205)&(s>.12),'waffe_morlo',1.4,40)
im,a,h,s,v=lade('hasel');A=a[...,3]>120;H,T,V=weich(im,4);ebene(a,A&hue(H,33,80)&(T>.5)&(V<125)&(V>25)&poly(im,HASEL),'kleid_hasel',1.15,400,4);ebene(a,(a[...,3]>10)&hue(h,48,110)&(v>=150),'waffe_hasel',1.4,150)
im,a,h,s,v=lade('brom');A=a[...,3]>60;H,T,V=weich(im,4);ebene(a,A&hue(H,30.5,80)&(T>.4)&(V>28)&(V<140)&poly(im,BROM),'kleid_brom',1.15,300,4);H,T,V=weich(im,3);ebene(a,A&(T<.5)&(V>55)&poly(im,HAMMER),'waffe_brom',1.2,250,3)
im,a,h,s,v=lade('fenja');A=a[...,3]>100;H,T,V=weich(im,3);ebene(a,A&hue(H,22.5,55)&(T>.45)&(V>85)&poly(im,FENJA),'kleid_fenja',1.15,900,3)
im,a,h,s,v=lade('lune');A=a[...,3]>60;ebene(a,A&hue(h,255,335)&(s>.13)&(v>25),'kleid_lune',1.25,300);ebene(a,(a[...,3]>8)&(s<.16)&(v>165),'waffe_lune',1.4,500)
# Wams von Mira: grauer Stoff im Rumpfbereich, ohne Klinge
im,a,h,s,v=lade('mira');A=a[...,3]>100;kl=np.asarray(Image.open(f'{Z}/klinge.webp').convert('RGBA'))[...,3]>60;kl=N.binary_dilation(kl,iterations=5)
ebene(a,A&(s<.36)&(v>28)&(v<190)&~kl,'wams_mira',1.1,500)
S=Image.new('RGBA',(1910,2300),(80,100,90,255));y=0
from PIL import ImageChops
def farbe(o,c):
    x=ImageChops.multiply(o,Image.new('RGBA',o.size,c+(255,)));x.putalpha(o.getchannel('A'));return x
for n,m,w in(('morlo','kleid_morlo','waffe_morlo'),('hasel','kleid_hasel','waffe_hasel'),('brom','kleid_brom','waffe_brom'),('fenja','kleid_fenja',None),('lune','kleid_lune','waffe_lune'),('mira','wams_mira','klinge')):
    i=Image.open(f'{Q}/{n}.webp').convert('RGBA')
    for q,c in((m,(235,80,110)),(w,(255,190,60))):
        if q:i.alpha_composite(farbe(Image.open(f'{Z}/{q}.webp').convert('RGBA'),c))
    S.alpha_composite(i,(0,y));y+=i.height
S.save('/tmp/m.png')
