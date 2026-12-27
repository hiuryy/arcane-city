# Texturas próprias dos interiores: lombadas de livros, o Livro das Chamas, tecidos, vitrais e o círculo de duelo.
# python3 tools/interior/texturas.py  -> game/assets_interior/*.webp
import numpy as np, os, math
from PIL import Image, ImageDraw, ImageFilter
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../game/assets_interior/');os.makedirs(OUT,exist_ok=True)
R=np.random.default_rng(7)
def hexa(c): return tuple(int(c[i:i+2],16) for i in (0,2,4))
def ruido(w,h,b=1.6,s=1):
    r=np.random.default_rng(s);f=np.fft.fft2(r.normal(size=(h,w)));y=np.fft.fftfreq(h)[:,None]*h;x=np.fft.fftfreq(w)[None]*w
    k=np.sqrt(x*x+y*y);k[0,0]=1;g=np.real(np.fft.ifft2(f/k**(b/1.0)));g-=g.mean();return g/g.std()
def normal(h,k):
    dx=(np.roll(h,-1,1)-np.roll(h,1,1))*k;dy=(np.roll(h,-1,0)-np.roll(h,1,0))*k
    n=np.dstack([-dx,dy,np.ones_like(h)]);n/=np.linalg.norm(n,axis=2,keepdims=True);return ((n*.5+.5)*255).astype(np.uint8)
def salva(n,a,q=80): Image.fromarray(np.clip(a,0,255).astype(np.uint8)).save(OUT+n+'.webp',quality=q,method=6)
def runa(d,x,y,s,cor,esp,r):
    # letra inventada: haste, dois ou três traços e às vezes um ponto
    pts=[(0,0),(.5,0),(1,0),(0,.5),(.5,.5),(1,.5),(0,1),(.5,1),(1,1)];P=lambda i:(x+pts[i][0]*s*.62,y+pts[i][1]*s)
    h=r.choice([0,1,2]);d.line([P(h),P(h+6)],fill=cor,width=esp)
    for _ in range(r.integers(2,4)):
        a,b=r.choice(9,2,replace=False);d.line([P(a),P(b)],fill=cor,width=esp)
    if r.random()<.25:
        c=P(int(r.integers(9)));d.ellipse([c[0]-esp,c[1]-esp,c[0]+esp,c[1]+esp],fill=cor)
def estrela(d,cx,cy,r0,r1,n,cor,esp=0,fase=0):
    p=[(cx+math.sin(fase+i*math.pi/n)*(r0 if i%2 else r1),cy-math.cos(fase+i*math.pi/n)*(r0 if i%2 else r1)) for i in range(2*n)]
    d.polygon(p,fill=None if esp else cor,outline=cor,width=esp or 1)
def chama(d,cx,cy,s,cor,esp=0):
    # labareda simétrica em curva, ponta para cima
    p=[]
    for i in range(61):
        t=i/60;y=1-t;larg=math.sin(math.pi*t**.62)*.33*(1-.25*math.sin(t*9));p.append((cx+larg*s+math.sin(t*7)*.06*s*t,cy+(y-.5)*s))
    for i in range(60,-1,-1):
        t=i/60;y=1-t;larg=math.sin(math.pi*t**.62)*.33*(1-.25*math.cos(t*8));p.append((cx-larg*s+math.sin(t*7)*.06*s*t,cy+(y-.5)*s))
    if esp: d.line(p+[p[0]],fill=cor,width=esp,joint='curve')
    else: d.polygon(p,fill=cor)

# ---------- lombadas: 28 livros (2 fileiras de 14), corte das folhas e couro liso ----------
def livros():
    E=2;W,H=1024*E,512*E;cor=np.zeros((H,W,3),float);alt=np.zeros((H,W));met=np.zeros((H,W));rug=np.full((H,W),.62)
    CORES=['7d1f1c','1f3f6b','2f5b3a','5b2f16','8a5a22','1c1c24','54284f','a3392a','1b5560','6d4a2a','3a2a5e','b07a2e','27402b','8c2a44']
    im=Image.new('RGB',(W,H));d=ImageDraw.Draw(im);me=Image.new('L',(W,H));dm=ImageDraw.Draw(me);al=Image.new('L',(W,H),110);da=ImageDraw.Draw(al)
    for k in range(28):
        i,j=k%14,k//14;x0,y0=i*64*E,j*256*E;x1,y1=x0+64*E-1,y0+256*E-1;c=np.array(hexa(CORES[(k*5+j*3)%14]))*(.9+R.random()*.3)
        d.rectangle([x0,y0,x1,y1],fill=tuple(int(min(255,v)) for v in c))
        ouro=(214,168,82) if R.random()<.8 else (196,196,204)
        tipo=k%4;nb=int(R.integers(3,6))
        for b in range(nb):                      # nervuras
            y=y0+(b+.7)*(256*E)/(nb+.4);e=5*E
            da.rectangle([x0,y-e,x1,y+e],fill=200)
            for s in(-1,1):
                d.rectangle([x0,y+s*e*1.5-1*E,x1,y+s*e*1.5+1*E],fill=ouro);dm.rectangle([x0,y+s*e*1.5-1*E,x1,y+s*e*1.5+1*E],fill=255)
        yt=y0+(1.2)*(256*E)/(nb+.4);yh=(256*E)/(nb+.4)*.62
        if tipo<2:                               # rótulo
            rc=(28,22,20) if tipo else (120,26,20);d.rectangle([x0+7*E,yt-yh/2,x1-7*E,yt+yh/2],fill=rc,outline=ouro,width=E)
        for q in range(4): 
            for t in(d,dm): runa(t,x0+(15+q*9)*E,yt-6*E,12*E,ouro if t is d else 255,E,np.random.default_rng(k*9+q))
        cx,cy=(x0+x1)/2,y0+(2.7 if nb>3 else 2.2)*(256*E)/(nb+.4)
        for t,cc in((d,ouro),(dm,255)):
            if tipo==0: estrela(t,cx,cy,6*E,15*E,4,cc)
            elif tipo==1: chama(t,cx,cy,34*E,cc)
            elif tipo==2: t.ellipse([cx-13*E,cy-13*E,cx+13*E,cy+13*E],outline=cc,width=2*E);estrela(t,cx,cy,4*E,9*E,6,cc)
            else: estrela(t,cx,cy,12*E,17*E,3,cc,2*E)
        d.rectangle([x0,y0,x1,y0+5*E],fill=ouro);dm.rectangle([x0,y0,x1,y0+5*E],fill=255)
        d.rectangle([x0,y1-5*E,x1,y1],fill=ouro);dm.rectangle([x0,y1-5*E,x1,y1],fill=255)
    cor=np.asarray(im,float);met=np.asarray(me,float)/255;alt=np.asarray(al.filter(ImageFilter.GaussianBlur(2*E)),float)/255
    n1=ruido(W,H,1.3,3);n2=ruido(W,H,.5,4)
    X=(np.arange(W)%(64*E))/(64*E);curva=np.where(np.arange(W)<14*64*E,np.sin(np.pi*X)**.5,1)[None]
    cor*=(1+.10*n1[...,None]+.05*n2[...,None])*(.55+.45*curva)[...,None]
    fol=slice(14*64*E,W);li=np.repeat(R.normal(size=(H,1)),128*E,1);cor[:256*E,fol]=np.array([222,203,160])*(1+.10*li[:256*E]+.03*n1[:256*E,fol])[...,None]
    cor[256*E:,fol]=np.array([92,48,26])*(1+.12*n1[256*E:,fol]+.08*n2[256*E:,fol])[...,None]
    met[:,fol]=0;alt[:,fol]=.4+.05*li;rug=np.where(met>.5,.34,.60+.06*n2);rug[:256*E,fol]=.9
    A=alt+.012*n2;f=lambda a:np.asarray(Image.fromarray(np.clip(a,0,255).astype(np.uint8)).resize((1024,512),Image.LANCZOS))
    salva('livros_cor',f(cor),82);salva('livros_nor',f(normal(A,5)),76)
    ao=(.55+.45*curva)*np.ones((H,1));ao[:,fol]=.95;salva('livros_orm',f(np.dstack([ao*255,rug*255,met*255])),76)

# ---------- Livro das Chamas: duas páginas em cima, capa embaixo ----------
def tomo():
    E=2;S=1024*E;im=Image.new('RGB',(S,S));d=ImageDraw.Draw(im);em=Image.new('RGB',(S,S));de=ImageDraw.Draw(em);me=Image.new('L',(S,S));dm=ImageDraw.Draw(me);al=Image.new('L',(S,S),120);da=ImageDraw.Draw(al)
    d.rectangle([0,0,S,S//2],fill=(232,212,166));tinta=(74,38,24);h=512*E
    r=np.random.default_rng(12)
    def linhas(x0,x1,y0,y1,s,brilho):
        y=y0
        while y+s<y1:
            x=x0
            while x+s<x1:
                if r.random()<.86:
                    st=r.bit_generator.state;runa(d,x,y,s,tinta,max(2,int(s*.12)),r)
                    if r.random()<brilho: r2=np.random.default_rng();r2.bit_generator.state=st;runa(de,x,y,s,(255,150,40),max(2,int(s*.14)),r2)
                x+=s*.95
            y+=s*1.55
    m=36*E
    for x0 in(0,h):                              # moldura das páginas
        d.rectangle([x0+m*.6,m*.6,x0+h-m*.6,h-m*.6],outline=(150,60,28),width=3*E);d.rectangle([x0+m*.8,m*.8,x0+h-m*.8,h-m*.8],outline=(190,140,60),width=E)
    chama(d,h/2,h*.40,h*.56,(196,62,22));chama(d,h/2,h*.46,h*.38,(238,130,34));chama(d,h/2,h*.51,h*.22,(255,214,110))
    chama(de,h/2,h*.40,h*.56,(150,34,6));chama(de,h/2,h*.46,h*.38,(230,96,16));chama(de,h/2,h*.51,h*.22,(255,206,110))
    for t,c in((d,(150,60,28)),(de,(200,90,20))): t.ellipse([h*.14,h*.05,h*.86,h*.77],outline=c,width=3*E)
    linhas(m*1.3,h-m*1.2,h*.80,h-m,15*E,.35)
    dc=h+h*.5;runa(d,h+m*1.3,m*1.3,46*E,(170,48,20),7*E,r);linhas(h+m*1.3+44*E,2*h-m*1.2,m*1.3,m*1.3+54*E,19*E,.5);linhas(h+m*1.3,2*h-m*1.2,h*.27,h*.66,19*E,.28)
    for t,c in((d,(170,60,24)),(de,(255,140,40))):
        estrela(t,dc,h*.79,h*.05,h*.12,8,c,3*E);t.ellipse([dc-h*.13,h*.66,dc+h*.13,h*.92],outline=c,width=2*E)
    # capa
    d.rectangle([0,h,h,2*h],fill=(108,24,20));d.rectangle([h,h,2*h,2*h],fill=(78,40,22));o=(222,170,78)
    for t,c in((d,o),(dm,255),(da,205)):
        t.rectangle([m*.5,h+m*.5,h-m*.5,2*h-m*.5],outline=c,width=9*E);t.rectangle([m,h+m,h-m,2*h-m],outline=c,width=2*E)
        for sx in(0,1):
            for sy in(0,1):
                X,Y=(m*.5 if sx==0 else h-m*.5),(h+m*.5 if sy==0 else 2*h-m*.5);a=80*E*(1 if sx==0 else -1);b=80*E*(1 if sy==0 else -1);t.polygon([(X,Y),(X+a,Y),(X,Y+b)],fill=c)
        t.ellipse([h*.24,h*1.24,h*.76,h*1.76],outline=c,width=8*E);chama(t,h/2,h*1.5,h*.36,c);estrela(t,h/2,h*1.5,h*.255,h*.31,16,c,3*E)
    n1=ruido(S,S,1.5,21);n2=ruido(S,S,.6,22);cor=np.asarray(im,float);met=np.asarray(me,float)/255
    borda=np.ones((S,S));yy,xx=np.mgrid[0:S,0:S];px=np.minimum(xx%h,h-xx%h)/h;py=np.minimum(yy%h,h-yy%h)/h;b=np.clip(np.minimum(px,py)/.12,0,1);borda[:h]=.72+.28*b[:h]
    cor*=(borda*(1+.05*n1+.025*n2))[...,None]
    A=np.asarray(al.filter(ImageFilter.GaussianBlur(3*E)),float)/255+np.where(yy>h,.012*n2,.004*n2)
    g=lambda a:np.asarray(Image.fromarray(np.clip(a,0,255).astype(np.uint8)).resize((1024,1024),Image.LANCZOS))
    salva('tomo_cor',g(cor),84);salva('tomo_nor',g(normal(A,5)),76);rug=np.where(met>.5,.28,np.where(yy>h,.52,.88)+.05*n2);salva('tomo_orm',g(np.dstack([np.full((S,S),250.),rug*255,met*255])),76)
    e=np.asarray(em.filter(ImageFilter.GaussianBlur(1.2*E)),float)+.8*np.asarray(em.filter(ImageFilter.GaussianBlur(9*E)),float);salva('tomo_emi',np.asarray(Image.fromarray(np.clip(e,0,255).astype(np.uint8)).resize((512,512),Image.LANCZOS)),80)

# ---------- tecidos: passadeira (metade esquerda, repete em v) e estandarte (metade direita) ----------
def tecido():
    S=1024;im=Image.new('RGB',(S,S),(122,20,26));d=ImageDraw.Draw(im);o=(214,160,70);az=(26,38,84)
    d.rectangle([0,0,26,S],fill=az);d.rectangle([486,0,512,S],fill=az)
    for x in(30,64,440,474): d.rectangle([x,0,x+6,S],fill=o)
    for k in range(16):
        y=k*64
        for x in(50,462): estrela(d,x,y+32,5,13,4,o)
    for k in range(4):
        y=k*256+128;estrela(d,256,y,60,112,8,o,5);estrela(d,256,y,26,66,8,(178,40,34));estrela(d,256,y,26,66,8,o,4);d.ellipse([240,y-16,272,y+16],fill=o)
        for sx in(-1,1):
            chama(d,256+sx*128,y+128,74,o,4);chama(d,256+sx*128,y+128 if k<3 else y+128,34,(196,70,30))
        d.line([(110,y+128),(402,y+128)],fill=o,width=0)
    for sx in(-1,1): chama(d,256+sx*128,0,74,o,4)
    X=512;d.rectangle([X,0,S,S],fill=(24,34,92));d.rectangle([X+18,0,X+30,S],fill=o);d.rectangle([S-30,0,S-18,S],fill=o)
    for t in(0,): d.ellipse([X+76,250,S-76,610],outline=o,width=12);d.ellipse([X+96,270,S-96,590],outline=o,width=3)
    chama(d,X+256,420,270,o);chama(d,X+256,446,180,(206,74,28));chama(d,X+256,470,96,(255,216,130))
    for k in range(5): estrela(d,X+96+k*80,150,9,28,4,o)
    for k in range(4): estrela(d,X+136+k*80,720,9,28,4,o)
    d.rectangle([X,60,S,72],fill=o);d.rectangle([X,820,S,832],fill=o)
    cor=np.asarray(im,float);yy,xx=np.mgrid[0:S,0:S];fio=np.sin(xx*math.pi/1.5)*np.sin(yy*math.pi/1.5);n=ruido(S,S,1.4,31);cor*=(1+.05*fio+.07*n)[...,None]
    salva('tecido_cor',cor,80);A=.02*fio+.05*(np.asarray(im.convert('L').filter(ImageFilter.GaussianBlur(1.5)),float)/255);im2=Image.fromarray(normal(A,26)).resize((512,512),Image.LANCZOS);salva('tecido_nor',np.asarray(im2),70)

# ---------- vitrais: losangos claros (esquerda) e a chama em cores (direita). Servem de cor e de luz ----------
def vitral():
    E=2;S=1024*E;im=Image.new('RGB',(S,S));d=ImageDraw.Draw(im);h=S//2;r=np.random.default_rng(5);ch=(18,16,16)
    p=64*E
    for j in range(-1,34):
        for i in range(-1,9):
            cx=i*p+(p/2 if j%2 else 0);cy=j*p*.62;t=r.random();c=np.array([255,232,188])*(.72+.28*r.random()) if t<.8 else np.array([[150,196,236],[255,190,96],[214,236,226]][r.integers(3)])*.9
            d.polygon([(cx,cy-p*.62),(cx+p/2,cy),(cx,cy+p*.62),(cx-p/2,cy)],fill=tuple(int(v) for v in c),outline=ch,width=5)
    esq=im.crop((0,0,h,S));d.rectangle([h,0,S,S],fill=ch)
    CO=[(46,92,190),(70,150,214),(120,40,130),(200,48,40),(240,120,36),(255,196,84)]
    cx,cy=h+h/2,S*.52
    for a in range(48):                          # raios em anéis
        for q,(r0,r1) in enumerate([(.86,1.3),(.62,.84),(.42,.60)]):
            a0,a1=a/48*6.2832+.012,(a+1)/48*6.2832-.012;esc=h*.86;c=np.array(CO[[0,1,2][q]] if (a+q)%4 else CO[5])*(.75+.35*r.random())
            pt=lambda an,ra:(cx+math.sin(an)*ra*esc*.72,cy-math.cos(an)*ra*esc)
            d.polygon([pt(a0,r0),pt(a1,r0),pt(a1,r1),pt(a0,r1)],fill=tuple(int(min(255,v)) for v in c))
    d.ellipse([cx-h*.255,cy-h*.355,cx+h*.255,cy+h*.355],fill=(255,226,160),outline=ch,width=10)
    chama(d,cx,cy-h*.03,h*.62,ch);chama(d,cx,cy-h*.02,h*.575,CO[3]);chama(d,cx,cy+h*.045,h*.42,ch);chama(d,cx,cy+h*.05,h*.385,CO[4]);chama(d,cx,cy+h*.10,h*.24,ch);chama(d,cx,cy+h*.105,h*.21,(255,226,140))
    im.paste(esq,(0,0))
    d.rectangle([h,0,h+14,S],fill=ch);d.rectangle([S-14,0,S,S],fill=ch)
    for k in range(1,6): d.rectangle([h,S*k/6-4,S,S*k/6+4],fill=ch)
    a=np.asarray(im,float)*(1+.06*ruido(S,S,1.8,8)+.03*ruido(S,S,.8,9))[...,None];salva('vitral_cor',np.asarray(Image.fromarray(np.clip(a,0,255).astype(np.uint8)).resize((1024,1024),Image.LANCZOS)),66)

# ---------- círculo de duelo (só luz; vai somado ao chão) ----------
def circulo():
    S=1536;im=Image.new('L',(S,S));d=ImageDraw.Draw(im);c=S/2;r=np.random.default_rng(3)
    for q,e in((.97,8),(.93,3),(.74,4),(.70,8),(.34,5)): d.ellipse([c-c*q,c-c*q,c+c*q,c+c*q],outline=255,width=e)
    for a in range(40):
        t=Image.new('L',(120,120));runa(ImageDraw.Draw(t),34,22,74,230,8,r);t=t.rotate(-a*9,resample=Image.BICUBIC);an=math.radians(a*9);im.paste(255,(int(c+math.sin(an)*c*.835-60),int(c-math.cos(an)*c*.835-60)),t)
    for k in range(2): estrela(d,c,c,c*.404,c*.70,3,210,6,k*math.pi/3) if 0 else None
    for f in(0,math.pi/3):
        p=[(c+math.sin(f+i*2.0944)*c*.70,c-math.cos(f+i*2.0944)*c*.70) for i in range(3)];d.line(p+[p[0]],fill=230,width=7)
    chama(d,c,c,c*.46,230,6)
    a=np.asarray(im,float)+.55*np.asarray(im.filter(ImageFilter.GaussianBlur(10)),float);salva('circulo_cor',np.asarray(Image.fromarray(np.clip(a,0,255).astype(np.uint8)).resize((512,512),Image.LANCZOS).convert('RGB')),82)
for f in(livros,tomo,tecido,vitral,circulo): f()
print({f:os.path.getsize(OUT+f) for f in sorted(os.listdir(OUT)) if f.endswith('.webp')})
