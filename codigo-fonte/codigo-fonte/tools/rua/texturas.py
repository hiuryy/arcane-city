# Texturas procedurais ladrilháveis da rua (numpy + pillow). Uso: python3 texturas.py [nomes...]
import os as _os;RAIZ=_os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)),'../../'))+'/'
import numpy as np, sys, os
from PIL import Image
from concurrent.futures import ProcessPoolExecutor
OUT=RAIZ+'game/assets_rua/'; FIT='/tmp/env/fit/'; N=1024
def rng(s): return np.random.default_rng(s)
def esp(n,s,beta=2.0,lo=1,hi=1e9,an=(1,1)):
    fx=np.fft.fftfreq(n)*n*an[0]; fy=np.fft.fftfreq(n)*n*an[1]; f=np.sqrt(fx[None,:]**2+fy[:,None]**2); f[0,0]=1
    a=f**(-beta/2)*(f>=lo)*(f<=hi); a[0,0]=0
    r=np.fft.ifft2(np.fft.fft2(rng(s).standard_normal((n,n)))*a).real; return r/r.std()
def borra(h,sig):
    n=h.shape[0]; f=np.fft.fftfreq(n); g=np.exp(-2*np.pi**2*sig**2*(f[None,:]**2+f[:,None]**2)); return np.fft.ifft2(np.fft.fft2(h)*g).real
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def hexa(c): return np.array([int(c[i:i+2],16)/255 for i in (0,2,4)])
def mix(a,b,t): return a+(b-a)*t[...,None]
def paleta(cs,t):
    cs=[hexa(c) for c in cs]; t=np.clip(t,0,.9999)*(len(cs)-1); i=t.astype(int); f=(t-i)[...,None]; C=np.array(cs); return C[i]*(1-f)+C[i+1]*f
def normal(h,W,k=1): # h em metros
    p=W/h.shape[0]; dx=(np.roll(h,-1,1)-np.roll(h,1,1))/(2*p)*k; dy=(np.roll(h,-1,0)-np.roll(h,1,0))/(2*p)*k
    v=np.stack([-dx,dy,np.ones_like(h)],-1); return v/np.linalg.norm(v,axis=-1,keepdims=True)
def oclus(h,W,r=.02,k=1): 
    p=W/h.shape[0]; d=np.maximum(0,borra(h,r/p)-h); return np.clip(1-d/r*k,.25,1)
def salva(nome,cor,h=None,W=1,rug=None,k=1,ao=None,metal=None,tam=N,qc=74,qn=68,nor=None,tn=None):
    def im(a,q,f,mode='RGB',t=None):
        t=t or tam; I=Image.fromarray((np.clip(a,0,1)*255+.5).astype('uint8'),mode)
        if t!=I.size[0]: I=I.resize((t,t),Image.LANCZOS)
        I.save(OUT+f,quality=q,method=6)
    im(cor,qc,nome+'_cor.webp','RGBA' if cor.shape[-1]==4 else 'RGB')
    if h is not None or nor is not None: im((normal(h,W,k) if nor is None else nor)*.5+.5,qn,nome+'_nor.webp',t=tn)
    if rug is not None:
        ao=oclus(h,W) if ao is None else ao; im(np.stack([ao,rug,np.zeros_like(rug) if metal is None else metal],-1),72,nome+'_orm.webp',t=min(tam,512))
    print(nome,*(os.path.getsize(OUT+nome+s)//1024 for s in('_cor.webp','_nor.webp','_orm.webp') if os.path.exists(OUT+nome+s)),'KB')
def grade(n=N): a=(np.arange(n)+.5)/n; return np.meshgrid(a,a)
def fiadas(W,alturas,larg,s,junta,cant,torto,seed_w=0,entort=.0):
    """blocos em fiadas: devolve id, sdf (m, <0 dentro), local x,y normalizado, r aleatórios por bloco"""
    X,Y=grade(); X=X*W; Y=Y*W; g=rng(s)
    X=X+esp(N,s+90,3,2,40)*torto; Y=Y+esp(N,s+91,3,2,40)*torto
    hs=np.array(alturas,float); hs*=W/hs.sum(); ed=np.concatenate([[0],np.cumsum(hs)]); Y%=W; r=np.clip(np.searchsorted(ed,Y,'right')-1,0,len(hs)-1)
    ident=np.zeros((N,N),int); sd=np.zeros((N,N)); lx=np.zeros((N,N)); ly=np.zeros((N,N)); base=0
    for i in range(len(hs)):
        m=r==i; lw=[]; 
        while sum(lw)<W*.999: lw.append(larg(g,hs[i]))
        lw=np.array(lw)*W/sum(lw); e=np.concatenate([[0],np.cumsum(lw)]); off=g.uniform(0,W); x=(X[m]-off)%W; c=np.clip(np.searchsorted(e,x,'right')-1,0,len(lw)-1)
        hx=lw[c]/2; px=x-(e[c]+hx); hy=hs[i]/2; py=Y[m]-(ed[i]+hy)
        if entort: t=(g.uniform(-1,1,len(lw))*entort)[c]; px,py=px+py*t,py-px*t*.5
        rr=cant; qx=np.abs(px)-hx+junta/2+rr; qy=np.abs(py)-hy+junta/2+rr
        sd[m]=np.minimum(np.maximum(qx,qy),0)+np.hypot(np.maximum(qx,0),np.maximum(qy,0))-rr
        ident[m]=base+c; lx[m]=px/hx; ly[m]=py/hy; base+=len(lw)
    R=[g.uniform(0,1,base)[ident] for _ in range(5)]
    return ident,sd,lx,ly,R
def voronoi(W,pts):
    X,Y=grade(); n=len(pts); d1=np.full((N,N),9.); i1=np.zeros((N,N),int)
    P=np.array([(x+a,y+b) for a in(-1,0,1) for b in(-1,0,1) for x,y in pts]); I=np.tile(np.arange(n),9)
    k=(P[:,0]>-.35)&(P[:,0]<1.35)&(P[:,1]>-.35)&(P[:,1]<1.35); P=P[k]; I=I[k]; return X,Y,P,I
def vor_borda(W,pts,torto,s):
    X,Y,P,I=voronoi(W,pts); X=X+esp(N,s,3,2,60)*torto/W; Y=Y+esp(N,s+1,3,2,60)*torto/W
    b=np.full((N,N),9.); bi=np.zeros((N,N),int)
    for j,(x,y) in enumerate(P):
        d=(X-x)**2+(Y-y)**2; m=d<b; b[m]=d[m]; bi[m]=j
    A=P[bi]; e=np.full((N,N),9.)
    for j,(x,y) in enumerate(P):
        vx=x-A[...,0]; vy=y-A[...,1]; L=np.hypot(vx,vy); m=(L>1e-6)&(L<.6)
        d=np.where(m,((A[...,0]+x)/2-X)*vx/np.maximum(L,1e-6)+((A[...,1]+y)/2-Y)*vy/np.maximum(L,1e-6),9); e=np.minimum(e,d)
    return I[bi],e*W
def lascas(s,lim=1.2,b=1.6): return ss(lim,lim+1.2,esp(N,s,b,6,200))

def neutro(c,k): g=c.mean(-1,keepdims=True); return g+(c-g)*(1-k)
def paralelepipedo():
    W=2.; g=rng(5); hs=[g.uniform(.10,.125) for _ in range(18)]
    _,sd,lx,ly,R=fiadas(W,hs,lambda g,h:g.uniform(.13,.21),11,.012,.022,.0035,entort=.07)
    dome=ss(0,.03,-sd)*(1-.35*np.clip(lx**2*.5+ly**2*.5,0,1)); junt=ss(-.002,.006,sd)
    gr=esp(N,1,1.2,30); h=dome*.016+R[0]*.005+(lx*(R[1]-.5)+ly*(R[2]-.5))*.004+esp(N,2,2.2,8)*.0008+gr*.00035-junt*.004
    c=paleta(['575553','696561','78726a','857e74','626365'],R[3]*.8+.1+esp(N,3,2,3)*.03); c*=(1+gr*.035+esp(N,4,1.8,10)*.05)[...,None]
    c=mix(c,hexa('8a8175')*np.ones(3),ss(.6,1,dome)*.18)
    c=mix(c,paleta(['2f2a24','3f3a2c','414227'],.5+esp(N,6,2,3)*.25),ss(-.004,.003,sd)*.92)
    rug=.72-.22*ss(.7,1,dome)*(.5+R[4])+gr*.03+junt*.2; salva('paralelepipedo',c,h,W,rug,1,oclus(h,W,.02,1.1))
def largo():
    W=3.2; g=rng(8); n=8; pts=[((i+.5+g.uniform(-.36,.36)+(j%2)*.5)/n%1,(j+.5+g.uniform(-.36,.36))/n) for i in range(n) for j in range(n)]
    I,e=vor_borda(W,pts,.02,3); k=len(pts); r=[g.uniform(0,1,k)[I] for _ in range(4)]
    f=ss(.008,.035,e); gr=esp(N,21,1.3,25); h=f*.014+r[0]*.006+esp(N,22,2.4,4)*.0016+gr*.0004-lascas(23)*.002*f
    c=paleta(['5d574e','6d665a','7d7466','8a8070','66645f'],r[1]*.85+esp(N,24,2,3)*.05+.05); c*=(1+gr*.03+esp(N,25,1.8,8)*.05)[...,None]
    c=mix(c,paleta(['2e2a22','3c3a26','464a28'],.5+esp(N,26,2,2)*.3),1-ss(.004,.012,e))
    c=mix(c,hexa('4a4e2c')*np.ones(3),ss(.5,1.6,esp(N,27,2.2,2))*(1-ss(.02,.09,e))*.7)
    salva('largo',neutro(c,0.35),h,W,np.clip(.74-r[2]*.16-f*.08+gr*.03,0,1))
def laje():
    W=3.; g=rng(4); hs=[.44,.5,.38,.52,.42,.46]
    _,sd,lx,ly,R=fiadas(W,hs,lambda g,h:g.uniform(.45,.95),31,.007,.012,.0025)
    f=ss(0,.012,-sd); gr=esp(N,32,1.1,30); risc=esp(N,33,1.6,4,300,(1,5)); h=f*.007+R[0]*.004+(lx*(R[1]-.5)+ly*(R[2]-.5))*.003+gr*.00028+esp(N,34,2.4,4)*.0009-lascas(35,1.5)*.0018-ss(1.7,2.2,risc)*.0006
    c=paleta(['716a60','7f776b','8c8375','978d7d','6d6a66'],R[3]*.85+.07+esp(N,36,2,2)*.04); c*=(1+gr*.03+esp(N,37,1.7,6)*.055)[...,None]
    man=ss(.7,1.8,esp(N,38,2.6,2)); c=mix(c,c*.72,man)
    ch=lascas(39,2.1,2.4)*.5; c=mix(c,hexa('4a463f')*np.ones(3),ch*.7) # chicletes e marcas
    c=mix(c,hexa('34302a')*np.ones(3),1-ss(-.001,.004,-sd)); c=mix(c,c*.8,1-ss(.002,.04,-sd))
    salva('laje',neutro(c,0.5),h,W,np.clip(.7-f*.1-R[4]*.12+gr*.03,0,1))
def asfalto():
    W=4.; g=rng(9); n=26; ped=esp(N,41,.4,70); ped2=esp(N,42,.2,130); h=ped*.0006+ped2*.0006+esp(N,43,2.6,2)*.0025
    pts=[(g.uniform(),g.uniform()) for _ in range(n)]; I,e=vor_borda(W,pts,.09,44); masc=ss(-.1,.7,esp(N,45,2.4,2)); fen=(1-ss(.002,.012,e))*masc
    pts=[(g.uniform(),g.uniform()) for _ in range(190)]; I2,e2=vor_borda(W,pts,.03,46); m2=ss(1.05,1.5,esp(N,47,2.6,2)); f2=(1-ss(.002,.009,e2))*m2 # couro de jacaré
    fen=np.maximum(fen,f2); h=h-fen*.007+ (g.uniform(-1,1,190)[I2])*m2*.002
    c=paleta(['4a4846','55534f','605d58','6a665f'],.5+esp(N,48,2.2,2)*.16+ped*.05); c*=(1+ped2*.10)[...,None]
    cl=ss(1.6,2.2,esp(N,49,.3,110)); c=mix(c,hexa('8d867b')*np.ones(3),cl*.55); c=mix(c,hexa('1d1b1a')*np.ones(3),fen*.85); c=mix(c,hexa('6d6456')*np.ones(3),ss(.8,2,esp(N,50,2,3))*.35)
    salva('asfalto',c,h,W,np.clip(.84-ss(0,2,esp(N,51,2.4,2))*.2+ped2*.03,0,1),1.2)
def pedra(): # alvenaria velha irregular
    W=3.2; hs=[.30,.22,.36,.26,.18,.32,.24,.34,.2,.28,.24]
    _,sd,lx,ly,R=fiadas(W,hs,lambda g,h:h*g.uniform(.8,2.6)+.05,61,.013,.026,.013,entort=.05)
    f=ss(0,.035,-sd); gr=esp(N,62,1.1,25); md=esp(N,63,2.2,7); h=f*.012+R[0]*.007*f+(lx*(R[1]-.5)+ly*(R[2]-.5))*.010*f+md*.0024*f+gr*.0006-lascas(64,1.1)*.005*f+ (1-f)*esp(N,65,1.4,20)*.001
    c=paleta(['7d7568','8a8174','968b7b','a09583','ab9f8a','85807a'],R[3]*.86+.05+md*.02); c*=(1+gr*.045+esp(N,66,1.8,5)*.07)[...,None]
    c=mix(c,hexa('5b5448')*np.ones(3),ss(.6,1.8,esp(N,67,2.3,3))*.45); c=mix(c,hexa('9c9a80')*np.ones(3),ss(1.1,1.7,esp(N,68,1.7,8))*.4*f)
    c=mix(c,paleta(['746a5b','877c6a','988c78'],.5+esp(N,69,1.6,6)*.3),1-ss(-.004,.006,-sd)); c=mix(c,c*.84,(1-ss(.0,.022,-sd))*.7)
    salva('pedra',neutro(c,0.4),h,W,np.clip(.86-R[4]*.08+gr*.02,0,1),1,oclus(h,W,.03,.7))
def silhar(): # cantaria aparelhada em fiadas regulares
    W=3.2; hs=[.42,.36,.42,.36,.42,.36,.42,.44]
    _,sd,lx,ly,R=fiadas(W,hs,lambda g,h:g.uniform(.5,1.05),71,.008,.008,.0022)
    f=ss(0,.014,-sd); gr=esp(N,72,1.0,25); cin=esp(N,73,.8,30,400,(1,9)); h=f*.009+R[0]*.005*f+(lx*(R[1]-.5)+ly*(R[2]-.5))*.004*f+gr*.0004+cin*.0003+esp(N,74,2.3,5)*.0011-lascas(75,1.55)*.004
    c=paleta(['8d8475','998f7f','a49a89','aea391','918b80','b2a793'],R[3]*.8+.1+esp(N,76,2,3)*.04); c*=(1+gr*.03+esp(N,77,1.8,4)*.05)[...,None]
    esc=ss(.2,1.8,esp(N,78,2.4,2,60,(.7,2.4))); c=mix(c,hexa('5f574a')*np.ones(3),esc*.42); c=mix(c,hexa('6a6250')*np.ones(3),lascas(75,1.55)*.5)
    c=mix(c,hexa('6e6454')*np.ones(3),(1-ss(-.001,.005,-sd))*.8)
    salva('silhar',neutro(c,0.4),h,W,np.clip(.8-R[4]*.08+gr*.03+esc*.05,0,1))
def granito(): # pedra lavrada lisa: molduras, meio-fio, degraus
    W=2.; gr=esp(N,81,.5,60); md=esp(N,82,1.8,6); h=gr*.0004+md*.0007-lascas(83,1.3)*.0028
    c=paleta(['7d7466','8d8373','9a8f7d','a79b87'],.5+esp(N,84,2.2,2)*.15+md*.05); c*=(1+gr*.06)[...,None]
    c=mix(c,hexa('4f493f')*np.ones(3),ss(1.0,2.2,esp(N,85,.6,60))*.45); c=mix(c,hexa('5f5746')*np.ones(3),ss(.6,2,esp(N,86,2.3,2,80,(.6,2.4)))*.4)
    salva('granito',neutro(c,0.45),h,W,np.clip(.76+gr*.03+md*.03,0,1),1,tn=512)
def ardosia():
    W=2.; hs=[.2]*10
    _,sd,lx,ly,R=fiadas(W,hs,lambda g,h:g.uniform(.17,.28),91,.004,.004,.0016)
    ramp=(ly*.5+.5); gr=esp(N,92,1.4,10,400,(2.5,1)); h=ramp*.014+R[0]*.004+(lx*(R[1]-.5))*.004-ss(-.002,.002,sd)*.006+gr*.0006-lascas(93,1.6)*.0025*ramp
    c=paleta(['34373b','3f4347','4b4e51','565653','44423f'],R[3]*.9+gr*.02+.05); c*=(1+gr*.05+esp(N,94,1.8,5)*.06)[...,None]
    c=mix(c,hexa('6b6d4a')*np.ones(3),ss(.9,1.8,esp(N,95,1.9,4))*.55); c=mix(c,hexa('17181a')*np.ones(3),ss(-.002,.002,sd)*.85); c=mix(c,c*.6,(1-ss(0,.12,ramp))*.9)
    salva('ardosia',c,h,W,np.clip(.62+gr*.05+R[4]*.1,0,1))
def telha(): # telha canal de barro
    W=2.; X,Y=grade(); nc=9; nr=5; g=rng(7); yy=Y*nr; r=np.floor(yy).astype(int)%nr; ly=yy%1; jx=g.uniform(-.06,.06,(nr,nc)); xx=X*nc+esp(N,101,3,2,20)*.03; c0=np.floor(xx).astype(int)%nc
    u=(xx%1)+jx[r,c0]*.5; t=(u-.36)/.36; cap=np.abs(t)<1; hc=np.sqrt(np.clip(1-t*t,0,1)); v=((u-.86)/.3); v=np.where(u<.1,(u+.14)/.3,v); hv=-.55*np.sqrt(np.clip(1-v*v*.9,0,1))
    q=np.where(cap,hc*.075,hv*.05)+ly*.022; gr=esp(N,102,1.5,12); h=borra(q,1.4)+gr*.0008-lascas(103,1.7)*.004
    a=g.uniform(0,1,(nr,nc*2)); R=a[r,c0*2+cap]
    c=paleta(['6e4030','83503a','955f44','a4714f','7d6656'],R*.85+.08+gr*.03); c=mix(c,hexa('4c4636')*np.ones(3),ss(.2,1.7,esp(N,104,1.9,3))*.65); c=mix(c,hexa('7e7c5c')*np.ones(3),ss(1.2,1.9,esp(N,105,1.4,10))*.5)
    ao=np.clip(.35+(h-h.min())/(h.max()-h.min())*1.0,0,1); c=mix(c,c*.35,(1-ss(.0,.10,ly))*.8*(1-ss(.0,.02,ly)*0)); c*=(.55+.45*ao)[...,None]
    salva('telha',c,h,W,np.clip(.82+gr*.03,0,1),.9,ao)
def reboco():
    W=4.; gr=esp(N,111,1.1,40); col=esp(N,112,2.2,3); h=gr*.0005+esp(N,113,1.9,7)*.0016+col*.002
    g=rng(3); pts=[(g.uniform(),g.uniform()) for _ in range(22)]; _,e=vor_borda(W,pts,.12,114); fe=(1-ss(.001,.006,e))*ss(.1,.8,esp(N,115,2.2,2)); h=h-fe*.003
    ds=ss(1.25,1.32,esp(N,116,2.1,3)+esp(N,117,1.2,20)*.1); h=h-ds*.006 # descascado raso
    c=paleta(['a9a49b','b9b4aa','c6c1b6','cfcabf'],.55+col*.1+esp(N,118,2.4,2)*.12); c*=(1+gr*.025)[...,None]
    esc=ss(.1,1.7,esp(N,119,2.1,3,200,(.5,3))); c=mix(c,hexa('7c766b')*np.ones(3),esc*.42); c=mix(c,hexa('8e8372')*np.ones(3),ds*.85); c=mix(c,hexa('4d473e')*np.ones(3),fe*.7)
    salva('reboco',c,h,W,np.clip(.86+gr*.02-col*.02,0,1),tn=512)
def metal():
    W=1.; gr=esp(N,121,1.0,30); md=esp(N,122,2,4); fer=ss(1.35,1.7,esp(N,123,1.7,5)+gr*.1); h=gr*.00012+md*.0003-fer*.0006
    c=np.ones((N,N,3))*hexa('b4b2ae'); c*=(1+gr*.03+md*.05)[...,None]; c=mix(c,paleta(['6b4a35','8a5f3f','5a4435'],.5+gr*.2),fer*.75)
    salva('metal',c,h,W,np.clip(.46+md*.05+fer*.4+gr*.03,0,1),1,np.ones((N,N)),np.clip(.55*(1-fer),0,1),tam=512)
def madeira():
    W=1.; fio=esp(N,131,1.4,3,400,(1,14)); fi2=esp(N,132,.8,40,500,(1,22)); h=fio*.00035+fi2*.00025; ds=ss(1.9,2.05,esp(N,133,1.6,5,300,(1,3.5))+fi2*.12); h=h-ds*.0008
    c=np.ones((N,N,3))*hexa('c4c1ba'); c*=(1+fio*.035+fi2*.03)[...,None]; c=mix(c,paleta(['6d5a45','8a745a'],.5+fio*.2),ds*.7)
    salva('madeira',c,h,W,np.clip(.52+fio*.05+ds*.3,0,1),1,np.ones((N,N)),tam=512)
def azulejo():
    W=.6*2; n=N; X,Y=grade(); k=8; u=(X*k)%1; v=(Y*k)%1; iu=(X*k).astype(int); iv=(Y*k).astype(int); g=rng(6)
    # desenho original: folha de quatro azulejos com estrela e ramos
    a=np.where(iu%2==0,1-u,u); b=np.where(iv%2==0,1-v,v) # a,b: distância ao centro do quarteto
    r=np.hypot(a,b); t=np.arctan2(b,a); az=np.zeros((n,n))
    est=.36+.11*np.cos(8*t); az=np.maximum(az,ss(.02,.0,np.abs(r-est)-.028)); az=np.maximum(az,ss(.015,0,r-.13-.05*np.cos(4*t)))
    r2=np.hypot(1-a,1-b); az=np.maximum(az,ss(.015,0,np.abs(r2-.42)-.022)); az=np.maximum(az,ss(.015,0,np.abs(r2-.30)-.010)); t2=np.arctan2(1-b,1-a); az=np.maximum(az,ss(.02,0,r2-.17-.07*np.cos(4*t2+np.pi)))
    fo=np.hypot((a-b)*2.6,(a+b-1.0)*1.0); az=np.maximum(az,ss(.03,0,fo-.13)*.8)
    am=ss(.015,0,np.abs(r-.22)-.014)
    R=g.uniform(0,1,(k,k))[iv,iu]; R2=g.uniform(-1,1,(k,k,2))[iv,iu]; bord=np.minimum(np.minimum(u,1-u),np.minimum(v,1-v)); f=ss(.012,.045,bord)
    gr=esp(N,141,1.6,8); c=np.ones((N,N,3))*hexa('c9c6b8'); c*=(.93+R*.1+gr*.015)[...,None]; tom=paleta(['24406e','31568a','3f6a9c'],np.clip(R*.6+.2+esp(N,142,1.8,10)*.12,0,1)); c=mix(c,tom,np.clip(az*(.88+gr*.06),0,1)); c=mix(c,hexa('b08a3c')*np.ones(3),am*.8)
    cr=ss(1.7,1.9,esp(N,143,1.8,5)); c=mix(c,hexa('9a8f7c')*np.ones(3),cr*.8); c=mix(c,hexa('7d7566')*np.ones(3),1-ss(.012,.026,bord)); c=mix(c,hexa('8d8371')*np.ones(3),ss(.6,1.8,esp(N,144,2.2,2))*.3)
    h=f*.0022+((u-.5)*R2[...,0]+(v-.5)*R2[...,1])*.0011-cr*.0015+gr*.00012
    salva('azulejo',c,h,W,np.clip(.2+(1-f)*.55+cr*.6+ss(.6,1.8,esp(N,144,2.2,2))*.2,0,1))
def emenda(im,b=14):
    # costura vertical/horizontal: mistura as bordas opostas para o ladrilho não mostrar linha
    a=np.asarray(im).astype(float)
    for _ in(0,1):
        w=(.5*(1-(np.arange(b)+.5)/b))[:,None,None]; t=a[:b].copy(); f=a[-b:][::-1].copy()
        a[:b]=t*(1-w)+f*w; a[-b:]=(f*(1-w)+t*w)[::-1]; a=a.transpose(1,0,2)
    return Image.fromarray(np.clip(a,0,255).astype('uint8'))
def dofit(nome,src,fator=(1,1,1),tam=512,qc=80,fc=None):
    c=np.asarray(Image.open(FIT+src+'.col.webp').convert('RGB').resize((tam,tam),Image.LANCZOS))/255.; c=c if fc is None else fc(c)
    # iguala fiadas claras/escuras (senão uma fiada por ladrilho vira listra na parede)
    m=c.mean(1); b=tam//12; k=np.ones(b)/b; m=np.stack([np.convolve(np.r_[m[-b:,i],m[:,i],m[:b,i]],k,'same')[b:-b] for i in(0,1,2)],1); c=c*(m.mean(0)/m)[:,None,:]**.85
    emenda(Image.fromarray((np.clip(c*np.array(fator),0,1)*255).astype('uint8'))).save(OUT+nome+'_cor.webp',quality=qc,method=6)
    for s in('nor','orm'): emenda(Image.open(FIT+src+f'.{s}.webp').convert('RGB').resize((tam,tam),Image.LANCZOS)).save(OUT+f'{nome}_{s}.webp',quality=86 if s=='nor' else 78,method=6)
    print(nome,Image.open(FIT+src+'.col.webp').size,[os.path.getsize(OUT+nome+s)//1024 for s in('_cor.webp','_nor.webp','_orm.webp')])
def decalque():
    # atlas 4x4 (células de 256): tinta de faixa, tampa, grelha, remendo | escorridos A, B, musgo (2) | descascados A, B, folhas, trincas | encardido (2), óleo, tinta solta
    M=256; cor=np.zeros((N,N,3)); al=np.zeros((N,N)); H=np.zeros((N,N)); rg=np.ones((N,N))*.85
    n1=esp(N,151,1.7,12); n2=esp(N,152,.9,60); n3=esp(N,153,2.2,6); esco=esp(N,154,1.6,6,400,(.25,4)); 
    y,x=np.mgrid[0:M,0:M]/M; 
    def cel(i,j,w=1): return slice(j*M,(j+1)*M),slice(i*M,(i+w)*M)
    def bota(i,j,c,a,h=None,r=None,w=1):
        s=cel(i,j,w); cor[s]=c; al[s]=np.clip(a,0,1); 
        if h is not None: H[s]=h
        if r is not None: rg[s]=r
    def margem(x,y,m=.03): return ss(0,m,np.minimum(np.minimum(x,1-x),np.minimum(y,1-y)))
    s=cel(0,0); q=n1[s]*.5+n2[s]*.35+n3[s]*.4; bd=np.minimum(np.minimum(x,1-x)*3,np.minimum(y,1-y)*6); a=ss(-.75,.15,q+.42)*ss(.02,.12,bd+n1[s]*.04); bota(0,0,hexa('b7b0a0')*(1+n1[s]*.05)[...,None],a*.9,a*.0012,.62)
    # tampa de ferro com desenho próprio (sol e ondas)
    s=cel(1,0); X=x*2-1; Y=y*2-1; r=np.hypot(X,Y); t=np.arctan2(Y,X); fe=ss(.96,.94,r); an=ss(.9,.88,r)*ss(.80,.82,r); raios=(ss(-.1,.1,np.cos(t*24))*ss(.76,.74,r)*ss(.46,.48,r)); cent=ss(.40,.38,r)*(ss(-.15,.15,np.sin(X*34)*np.sin(Y*34)))+ss(.03,.0,np.abs(r-.43)); hh=np.maximum(np.maximum(an,raios),cent)*fe; furo=ss(.05,.035,np.hypot(np.abs(X)-.6,Y)); hh=hh*(1-furo)
    c=mix(np.ones((M,M,3))*hexa('2b2927'),hexa('5d5852')*np.ones(3),hh*.9); c=mix(c,hexa('5c4331')*np.ones(3),ss(.3,1.4,n1[s])*.5); c=mix(c,hexa('0c0b0b')*np.ones(3),np.maximum(furo,ss(.03,0,np.abs(r-.93)))); bota(1,0,c,ss(1.0,.975,r),hh*.005,.55-hh*.18)
    s=cel(2,0); b=ss(-.25,.05,np.sin(x*np.pi*2*9)); mold=np.maximum(np.maximum(ss(.07,.06,x),ss(.93,.94,x)),np.maximum(ss(.07,.06,y),ss(.93,.94,y))); mold=np.maximum(mold,ss(.03,.025,np.abs(y-.5))); hh=np.maximum(b,mold); c=mix(np.ones((M,M,3))*hexa('070706'),hexa('4d4843')*np.ones(3),hh); c=mix(c,hexa('5e4230')*np.ones(3),ss(.4,1.4,n1[s])*.5*hh); bota(2,0,c,margem(x,y,.01),hh*.012,.6)
    s=cel(3,0); d=np.minimum(np.minimum(x,1-x),np.minimum(y,1-y))+n3[s]*.012; a=ss(.02,.035,d); tar=ss(.075,.05,d)*a; c=paleta(['41403e','4f4d4a'],.5+n2[s]*.22+n3[s]*.1); c=mix(c,hexa('262422')*np.ones(3),tar*.7); bota(3,0,c,a*.88,a*.004+n2[s]*.0004,.8-tar*.35)
    for i in(0,1): s=cel(i,1); topo=ss(0,.05,y)*(1-y)**(1.0 if i==0 else 1.7); a=ss(-.5,1.9,esco[s]+.5-1.2*y*(1-i*.3))*topo*ss(0,.12,x)*ss(0,.12,1-x)*(.95 if i==0 else 1.1); bota(i,1,hexa('2c261d')*np.ones((M,M,3)) if i==0 else hexa('33291c')*np.ones((M,M,3)),a*.8)
    s=cel(2,1,2); yy,xx=np.mgrid[0:M,0:2*M]/M; q=n3[s]*.5+n1[s]*.35+n2[s]*.12; a=ss(.0,.5,q*.33+(yy-.38)*1.25)*ss(1,.995,yy); c=paleta(['2f331a','454a22','59602c','6a6c39'],.45+n1[s]*.16+n2[s]*.08); bota(2,1,c,a*.93,a*.006+n2[s]*.0014*a,.95,2)
    tj=np.asarray(Image.open(FIT+'wall.brick-red.col.webp').convert('RGB').resize((M,M)))/255.; tn=np.asarray(Image.open(FIT+'wall.brick-red.nor.webp').convert('RGB').resize((M,M)))/255.
    for i in(0,1):
        s=cel(i,2); X=x*2-1; Y=y*2-1; d=1-np.hypot(X*(1.1 if i else .95),Y*(1.0 if i else 1.25))+n3[s]*.13+n1[s]*.05; a=ss(.16,.175,d); brd=ss(.30,.17,d); c=tj*np.array([.6,.62,.62]); c=mix(c,hexa('b3a995')*np.ones(3),brd*ss(-1,.5,n1[s])*.85); c=mix(c,hexa('191512')*np.ones(3),ss(.19,.165,d)*.8); bota(i,2,c,a,-a*.012+(tj.mean(-1)-.5)*.004,.92)
    # folhas secas
    g=rng(155); im=Image.new('RGBA',(1024,1024),(0,0,0,0)); from PIL import ImageDraw
    for k in range(46):
        cx,cy=g.uniform(90,934,2); ang=g.uniform(0,6.28); L=g.uniform(24,46); w=L*g.uniform(.3,.48); D=ImageDraw.Draw(im); p=[]
        for u in np.linspace(0,1,14): p.append((u*2-1,np.sin(u*np.pi)**.8*(1+.18*np.sin(u*40))))
        p+= [(a,-b) for a,b in p[::-1]]; q=[(cx+np.cos(ang)*a*L-np.sin(ang)*b*w,cy+np.sin(ang)*a*L+np.cos(ang)*b*w) for a,b in p]; co=[(122,74,30),(142,98,40),(96,58,30),(150,112,52),(86,64,38)][g.integers(5)]
        D.polygon(q,fill=co+(255,)); D.line([(cx-np.cos(ang)*L*1.35,cy-np.sin(ang)*L*1.35),(cx+np.cos(ang)*L*.9,cy+np.sin(ang)*L*.9)],fill=tuple(int(v*.6) for v in co)+(255,),width=5)
    q=np.asarray(im.resize((M,M),Image.LANCZOS))/255.; c=q[...,:3]/np.maximum(q[...,3:],.05); bota(2,2,np.where(q[...,3:]>.02,c,hexa('6a4420')),q[...,3],q[...,3]*.003,.8)
    g=rng(77); pts=[(g.uniform(),g.uniform()) for _ in range(9)]; _,e=vor_borda(1.,pts,.07,156); e=e[::4,::4]; s=cel(3,2); a=(1-ss(.002,.012,e))*ss(-.4,.4,n3[s])*margem(x,y,.2); bota(3,2,hexa('16130f')*np.ones((M,M,3)),a*.8,-a*.004)
    s=cel(0,3,2); q=n3[s]*.3+n1[s]*.12; a=ss(0,1,(yy-.1)*1.1+q*.4)**1.6*ss(1,.995,yy); bota(0,3,hexa('241f17')*np.ones((M,2*M,3)),a*.72,None,.9,2)
    s=cel(2,3); r=np.hypot(x-.5,y-.5)*2; a=ss(1,.1,r+n3[s]*.22+n1[s]*.08); bota(2,3,hexa('171514')*np.ones((M,M,3)),a*.6,None,.38)
    s=cel(3,3); bota(3,3,hexa('100e0c')*np.ones((M,M,3)),ss(1,.35,np.hypot(x-.5,y-.5)*2)*.75,None,.9)
    H[al<.02]=0
    salva('decalque',np.concatenate([cor,al[...,None]],-1),H,2.,rg,1,np.ones((N,N)),qn=82)
def tijolo():
    def f(c):
        l=c.mean(-1,keepdims=True); c=l+(c-l)*.62; return c*np.array([.80,.76,.74])
    dofit('tijolo','wall.brick-red',tam=1024,fc=f,qc=74)
def concreto(): # concreto de forma: painéis, furos de amarração, bolhas, escorridos
    W=3.; X,Y=grade(); gr=esp(N,161,1.0,40); md=esp(N,162,2.3,3); u=(X*2)%1; v=(Y*3)%1; iu=(X*2).astype(int); iv=(Y*3).astype(int); g=rng(16); R=g.uniform(0,1,(3,2))[iv,iu]
    b=np.minimum(np.minimum(u,1-u)*1.5,np.minimum(v,1-v)*1.0); jt=1-ss(.002,.006,b); h=gr*.00022+md*.0009+R*.0015-jt*.004
    fu=np.minimum.reduce([np.hypot((u-a)*1.5,(v-c)) for a in(.16,.84) for c in(.2,.8)]); f=ss(.017,.013,fu); h=h-f*.012
    bo=lascas(163,2.5,1.0); h=h-bo*.0025
    c=paleta(['85837d','95928b','a3a099','aeaba3'],R*.45+.28+md*.1); c*=(1+gr*.02+esp(N,164,1.8,6)*.025)[...,None]; esc=ss(.3,1.9,esp(N,165,2.3,2,80,(.5,3))); c=mix(c,hexa('5f5b53')*np.ones(3),esc*.4); c=mix(c,hexa('47443f')*np.ones(3),np.maximum(np.maximum(jt*.75,f*.85),bo*.5)); salva('concreto',c,h,W,np.clip(.7+gr*.02+esc*.1-md*.03,0,1),tn=512)
TUDO=[paralelepipedo,largo,laje,asfalto,pedra,silhar,granito,ardosia,telha,reboco,metal,madeira,azulejo,tijolo,concreto,decalque]
def roda(n): globals()[n]()
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True); q=sys.argv[1:] or [f.__name__ for f in TUDO]
    with ProcessPoolExecutor(3) as ex: list(ex.map(roda,q))
