#!/bin/bash
# Exportar pelo NAVEGADOR (placa de vídeo do PC do Asaiah, 27/12/2026): junta a cena num HTML só, com ?render=1 (desfoque completo),
# e um botão "Exportar" que desenha quadro a quadro (renderAt), codifica H.264 + AAC com WebCodecs e baixa <nome>.mp4 JÁ COM SOM
# (voz/mix.mp3 + som/efeitos.mp3 da pasta, somados e limitados a 0,89). Se o navegador não codificar AAC, baixa <nome>-sem-som.mp4.
# Uso: base/estudio-edicao/exportar-navegador.sh <pasta edicao (com cena.html e base/ como o html-unico)> <saida.html> [fps=30 (regra do Asaiah, 30/12/2026)] [extra da URL, ex.: &mbn=12]
# Só vale com "pode exportar" do Asaiah e o painel Regras sem ❌ (rodar base/ferramentas/confere-regras.mjs antes).
set -e; E=$(realpath "$1"); O=$(realpath -m "$2"); FPS=${3:-30}; X=${4:-}; B=$(mktemp -d); D=$(dirname "$(realpath "$0")")
(cd $B && npm i -s esbuild@0.24 mp4-muxer@5 >/dev/null 2>&1); cp -r "$E" $B/src
# Effekseer (fogo/raio/brilho): cena que importa efeitos-effekseer.js recebe o módulo + effekseer/ (pacote.js embutido pelo esbuild)
D0=$(dirname "$(realpath "$0")"); if grep -q "efeitos-effekseer.js" $B/src/cena.html; then cp "$D0/efeitos-effekseer.js" $B/src/; mkdir -p $B/src/effekseer; cp "$D0/effekseer/pacote.js" $B/src/effekseer/; fi
python3 - "$B" "$O" "$FPS" "$X" "$D/exportar-ui.js" <<'P'
import sys,os,json,base64,subprocess,re
B,O,FPS,X,UI=sys.argv[1:6];src=B+'/src/';S='</'+'script>'
s=open(src+'cena.html').read();i=s.index('<script type="module">');j=s.index(S,i)
main_js=s[i+22:j].replace("new URLSearchParams(location.search)","new URLSearchParams(window.__QS||location.search)")
main_js=re.sub(r"(\./[^'\"?]+\.js)\?[^'\"]+",r"\1",main_js)
open(src+'main.js','w').write(main_js)
open(B+'/ui.js','w').write(open(UI).read().replace('__FPS__',FPS))
import shutil;DD=os.path.dirname(UI);shutil.copy(os.path.join(DD,'sombra.js'),B+'/sombra.js');shutil.copy(os.path.join(DD,'camada-texto.js'),B+'/camada-texto.js')
# chaves do estúdio (edicoes.json na pasta edicao: lista de {id,t,ease,v,sub,fim}) entram em todo quadro, com a MESMA lógica do estudio.html
ED=json.load(open(src+'edicoes.json')) if os.path.exists(src+'edicoes.json') else []
open(B+'/edicoes.js','w').write(open(DD+'/exportar-edicoes.js').read().replace('__EDICOES__',json.dumps(ED)).replace('//__APLICAR_EDICOES__',open(DD+'/aplicar-edicoes.js').read()))
print('edicoes.json:',len(ED),'chaves')
head=s[:s.index('<script type="importmap">')]+s[s.index('</head>',s.index('importmap')):i]
# LEGENDAS NO VÍDEO (28/12/2026): a página é montada no tamanho do vídeo (vw -> px de 1080, fixed -> absolute, corpo 1080×1920),
# assim título/legenda/selos ficam no mesmo lugar do quadro e o camada-texto.js copia cada um para o MP4.
head=re.sub(r'position\s*:\s*fixed','position:absolute',re.sub(r'(-?[\d.]+)vw',lambda m:'%.2fpx'%(float(m.group(1))*10.8),head))
head=head.replace('</style>','body{position:relative;width:1080px;height:1920px}</style>',1)
T=src+'texturas/';tex={'texturas/'+f:'data:image/jpeg;base64,'+base64.b64encode(open(T+f,'rb').read()).decode() for f in (os.listdir(T) if os.path.isdir(T) else []) if f.endswith('.jpg')}
base_dir=src+'base' if os.path.exists(src+'base/node_modules/three/build/three.module.js') else os.path.realpath(os.path.join(DD,'..'))
eb=B+'/node_modules/.bin/esbuild';al=['--alias:three='+base_dir+'/node_modules/three/build/three.module.js','--alias:three/addons='+base_dir+'/node_modules/three/examples/jsm']
subprocess.run([eb,src+'main.js','--bundle','--format=esm',*al,'--minify','--log-level=error','--outfile='+B+'/out.js'],check=True)
subprocess.run([eb,B+'/ui.js','--bundle','--format=esm','--minify','--log-level=error','--outfile='+B+'/ui.out.js'],check=True,cwd=B)
js=open(B+'/out.js').read().replace(',location.href)',',"http://x/")').replace('</script','<\\/script')
ui=open(B+'/ui.out.js').read().replace('</script','<\\/script')
shim="<script>window.__QS='?w=1080&h=1920&render=1&parado=1%s';(()=>{const T=%s;const d=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');Object.defineProperty(HTMLImageElement.prototype,'src',{set(v){for(const k in T){if(String(v).endsWith(k)){v=T[k];break}}d.set.call(this,v)},get(){return d.get.call(this)}});const f=window.fetch;window.fetch=(u,o)=>{for(const k in T){if(String(u).endsWith(k))return f(T[k],o)}return f(u,o)}})();"%(X,json.dumps(tex))+S
import glob
sons=[f for f in (src+'voz/mix.mp3',src+'som/efeitos.mp3') if os.path.exists(f)]
shim=shim.replace('<script>',"<script>window.__SONS=%s;"%json.dumps(['data:audio/mpeg;base64,'+base64.b64encode(open(f,'rb').read()).decode() for f in sons]),1)
open(O,'w').write(head+shim+'<script type="module">'+js+S+'<script type="module">'+ui+S+'</body></html>')
P
rm -rf $B; ls -la "$O"
