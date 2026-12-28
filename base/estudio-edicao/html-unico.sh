#!/bin/bash
# Junta o estúdio de um vídeo num HTML só (cena em srcdoc, texturas .jpg e voz em base64, three.js embutido).
# Uso: base/estudio-edicao/html-unico.sh <pasta edicao do vídeo> <saida.html>   (rodar montar.sh antes)
set -e; E=$(realpath "$1"); O=$(realpath -m "$2"); B=$(mktemp -d)
(cd $B && npm i -s esbuild@0.24 >/dev/null 2>&1); cp -r "$E" $B/src
# Effekseer (fogo/raio/brilho): cena que importa efeitos-effekseer.js recebe o módulo + effekseer/ (pacote.js embutido pelo esbuild)
D0=$(dirname "$(realpath "$0")"); if grep -q "efeitos-effekseer.js" $B/src/cena.html; then cp "$D0/efeitos-effekseer.js" $B/src/; mkdir -p $B/src/effekseer; cp "$D0/effekseer/pacote.js" $B/src/effekseer/; fi
python3 - "$B" "$O" "$(dirname "$(realpath "$0")")/regras-resumo.md" <<'P'
import sys,os,json,base64,subprocess,re
B,O=sys.argv[1],sys.argv[2];src=B+'/src/';S='</'+'script>'
s=open(src+'cena.html').read();i=s.index('<script type="module">');j=s.index(S,i)
open(src+'main.js','w').write(s[i+22:j].replace("new URLSearchParams(location.search)","new URLSearchParams(window.__QS||location.search)"))
head=s[:s.index('<script type="importmap">')]+s[s.index('</head>',s.index('importmap')):i]
T=src+'texturas/';tex={'texturas/'+f:'data:image/jpeg;base64,'+base64.b64encode(open(T+f,'rb').read()).decode() for f in (os.listdir(T) if os.path.isdir(T) else []) if f.endswith('.jpg')}
subprocess.run([B+'/node_modules/.bin/esbuild',src+'main.js','--bundle','--format=esm','--alias:three='+src+'base/node_modules/three/build/three.module.js','--alias:three/addons='+src+'base/node_modules/three/examples/jsm','--minify','--log-level=error','--outfile='+B+'/out.js'],check=True)
js=open(B+'/out.js').read().replace(',location.href)',',"http://x/")').replace('</script','<\\/script')
shim="<script>window.__QS='?w=540&h=960&parado=1';(()=>{const T=%s;const d=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');Object.defineProperty(HTMLImageElement.prototype,'src',{set(v){for(const k in T){if(String(v).endsWith(k)){v=T[k];break}}d.set.call(this,v)},get(){return d.get.call(this)}});const f=window.fetch;window.fetch=(u,o)=>{for(const k in T){if(String(u).endsWith(k))return f(T[k],o)}return f(u,o)}})();"%json.dumps(tex)+S
cena=head+shim+'<script type="module">'+js+S+'</body></html>'
st=open(src+'index.html').read()
if os.path.exists(sys.argv[3]) and 'id="rgTexto">' in st:  # regras do estúdio sempre da fonte (regras-resumo.md)
  a=st.index('id="rgTexto">')+len('id="rgTexto">');st=st[:a]+open(sys.argv[3]).read().replace('</','<\\/')+st[st.index(S,a):]
st=re.sub(r'src="(voz/[^"]+\.mp3)"',lambda m:('src="data:audio/mpeg;base64,'+base64.b64encode(open(src+m[1],'rb').read()).decode()+'"') if os.path.exists(src+m[1]) else m[0],st)
st=st.replace('<iframe id="cena" src="cena.html?w=540&h=960&parado=1"','<iframe id="cena"').replace('if(q)fr.src=','if(false)fr.src=')
k=st.rindex('</body>');st=st[:k]+'<script>document.getElementById("cena").srcdoc=%s;'%json.dumps(cena).replace('</','<\\/')+S+st[k:]
open(O,'w').write(st)
P
rm -rf $B; ls -la "$O"
