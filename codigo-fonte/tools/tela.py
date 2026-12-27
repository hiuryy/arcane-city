# Confere a posição dos botões sem navegador: monta a página estática com WeasyPrint sobre uma foto do jogo.
import os as _os;RAIZ=_os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)),'../'))+'/'
import re,sys,weasyprint,fitz
W,H=915,412;h=open(RAIZ+'game/index.html').read();css=open(RAIZ+'game/estilo.css').read()
def val(m):
    a=[x.strip() for x in m.group(1).split(',')];return a[1]
css=css.replace('env(safe-area-inset-top)','0px').replace('env(safe-area-inset-right)','0px').replace('env(safe-area-inset-bottom)','0px').replace('env(safe-area-inset-left)','0px')
css=re.sub(r'--s:[^}]*?\)\)?;?(?=\})','',css);css=css.replace('clamp(40px,13vh,74px)','54px').replace('min(440px,42vw)','384px').replace('min(340px,70vw)','340px').replace('min(760px,96vw)','760px').replace('96vh','395px').replace('100vh','412px')
css=css.replace('position:fixed;inset:0','position:absolute;top:0;left:0;width:%dpx;height:%dpx'%(W,H)).replace('inset:0','top:0;left:0;right:0;bottom:0').replace('url(capa.webp)','url(file://'+RAIZ+'shots/capa_a.png)')
def faz(nome,mud,fundo):
    p=h
    for a,b in mud: 
        assert a in p,a
        p=p.replace(a,b)
    p=re.sub(r'<link[^>]*>|<script.*?</script>','',p,flags=re.S).replace('</head>','<style>@page{size:%dpx %dpx;margin:0}%s #tela{display:none}body{background:url(file://%s) 50%% 50%%/cover}</style></head>'%(W,H,css,fundo))
    pdf=weasyprint.HTML(string=p).write_pdf();d=fitz.open(stream=pdf,filetype='pdf');d[0].get_pixmap(dpi=144).save(RAIZ+'shots/tela_%s.png'%nome)
sem=[('id="carga"','id="carga" class="oculto"'),('id="girar"','id="girar" class="oculto"')]
f=RAIZ+'shots/capa_a.png'
txt=[('<b id="obj-titulo"></b><span id="obj-texto"></span>','<b id="obj-titulo">As pedras do largo</b><span id="obj-texto">Leve as três pedras rúnicas aos pedestais do largo</span>'),('<div id="dica"></div>','<div id="dica" class="vista">Aponte para um objeto e toque em Telecinese</div>'),('<span id="fps" class="oculto"></span>','<span id="fps">58 FPS, média 57, Alta, 2336×1080</span>')]
faz('livre',sem+txt+[('id="hud" class="oculto"','id="hud" class="pronta"'),('<div id="mira"><i></i><em></em>','<div id="mira" class="alvo"><i></i><em>Barril</em>')],f)
faz('segura',sem+txt+[('id="hud" class="oculto"','id="hud" class="segurando"'),('>Telecinese</span>','>Arremessar</span>')],f)
bt=''.join('<button type="button" class="%s">%s</button>'%('sim' if n=='Alta' else '',n) for n in['Baixa','Média','Alta','Ultra'])
faz('voo',sem+txt+[('id="hud" class="oculto"','id="hud" class="voando"'),('id="centelhas" class="oculto"','id="centelhas"'),('</svg><b></b>','</svg><b>5 de 12</b>'),('>Saltar</span>','>Subir</span>'),('>Voar</span>','>Pousar</span>')],RAIZ+'shots/d_d.png')
faz('menu',sem+[('id="hud" class="oculto"','id="hud"'),('id="menu" class="oculto"','id="menu"'),('id="niveis"></div>','id="niveis">'+bt+'</div>'),('id="nivel-nota">','id="nivel-nota">Chão molhado com reflexo e sombras longas. Indicada para o S23 Ultra.'),('id="sobre">','id="sobre">Entrega 1, versão teste. Ainda não guarda o progresso: isso chega na Entrega 2.')],f)
faz('entrada',[sem[1],('<div id="barra"><i></i></div><p id="estado">Preparando</p>',''),('class="primario oculto" data','class="primario" data')],f)
