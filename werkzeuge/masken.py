from PIL import Image,ImageFilter,ImageDraw
import numpy as np
from scipy import ndimage as N
im=Image.open('/mnt/project-files/kampf/quellen/mira.webp').convert('RGBA');a=np.asarray(im).astype(float);r,g,b=a[...,0],a[...,1],a[...,2]
mx=a[...,:3].max(-1);mn=a[...,:3].min(-1);s=(mx-mn)/np.maximum(mx,1)
C=[[(10,80),(100,90),(152,92),(172,108),(180,128),(130,132),(90,180),(75,215),(10,200)],[(310,20),(410,20),(445,60),(462,94),(525,96),(532,108),(430,130),(370,165),(305,110)],[(695,110),(760,90),(835,83),(842,98),(800,115),(796,215),(765,222),(695,165)],[(990,20),(1120,25),(1155,60),(1185,93),(1215,98),(1225,130),(1200,125),(1120,100),(1050,130),(990,90)],[(1295,105),(1370,110),(1420,145),(1395,185),(1345,240),(1295,205)],[(1462,140),(1497,180),(1492,215),(1470,200)],[(1570,30),(1690,30),(1722,90),(1790,100),(1782,130),(1700,118),(1640,165),(1570,120)]]
K=[(214,139,281,61),(596,111,700,103),(879,127,960,73),(1070,127,958,203),(1385,70,1290,-4),(1810,162,1901,231)]
p=Image.new('L',im.size);d=ImageDraw.Draw(p)
for c in C:d.polygon(c,fill=255)
kl=Image.new('L',im.size);d=ImageDraw.Draw(kl)
for c in K:d.line(c,fill=255,width=30)
def fertig(m,lum,name,f):
    m=N.binary_closing(m,iterations=2);l,n=N.label(m);z=N.sum(m,l,range(1,n+1));m=np.isin(l,[i+1 for i in range(n) if z[i]>150])
    k=np.asarray(Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.GaussianBlur(.9)))
    L=np.clip(lum*f,0,255);o=Image.fromarray(np.dstack([L,L,L,np.minimum(k,a[...,3])]).astype('uint8'));o.save(f'/home/user/app/{name}.webp',quality=88);return o
um=fertig((np.asarray(p)>0)&(s>.6)&(mx>75)&(r>g*1.2)&(a[...,3]>60),.45*mx+1.05*g,'umhang',1.15)
kg=fertig((np.asarray(kl)>0)&(s<.42)&(a[...,3]>60),mx,'klinge',1.5)
from PIL import ImageChops
def farbe(o,c):
    x=ImageChops.multiply(o,Image.new('RGBA',o.size,c+(255,)));x.putalpha(o.getchannel('A'));return x
t=Image.new('RGBA',(1901,640),(70,90,80,255))
for y,c,q in((0,(120,190,70),(255,150,60)),(320,(90,130,230),(130,215,255))):
    for i in(im,farbe(um,c),farbe(kg,q)):t.alpha_composite(i,(0,y))
t.save('c.png')
