# Gera effekseer/pacote.js: runtime (effekseer.min.js), effekseer.wasm e TODOS os efeitos de efeitos/*.efk|*.efkefc
# com as texturas que cada um usa, tudo em base64 dentro de um módulo ES. Assim o efeitos-effekseer.js funciona igual
# servido do disco, no estudio.html e nos HTML únicos (html-unico.sh / exportar-navegador.sh embutem pelo esbuild), sem rede.
# Rodar depois de pôr/trocar um efeito:  python3 base/estudio-edicao/effekseer/gera-pacote.py
import os, re, json, base64
D = os.path.dirname(os.path.abspath(__file__)); E = D + '/efeitos/'
b64 = lambda p: base64.b64encode(open(p, 'rb').read()).decode()
tipo = {'png': 'image/png', 'jpg': 'image/jpeg', 'jpeg': 'image/jpeg'}
efs = {}
for f in sorted(os.listdir(E)):
    if not re.search(r'\.efk(efc)?$', f): continue
    b = open(E + f, 'rb').read(); tex = {}
    for m in set(re.findall(rb'(?:[\x20-\x7e]\x00){4,}', b)):
        r = m.decode('utf-16le'); ext = r.rsplit('.', 1)[-1].lower()
        if ext in tipo and os.path.exists(E + r): tex[r] = 'data:%s;base64,%s' % (tipo[ext], b64(E + r))
        elif ext in tipo: print('AVISO: %s usa %s que não existe em efeitos/' % (f, r))
    efs[re.sub(r'\.efk(efc)?$', '', f)] = {'efk': base64.b64encode(b).decode(), 'tex': tex}
rt = open(D + '/effekseer.min.js').read()
out = ('// GERADO por gera-pacote.py — não editar. EffekseerForWebGL 1.62e (MIT, ver LICENSE-EffekseerForWebGL.txt); efeitos: efeitos/LICENSE-Effekseer.txt\n'
       'export const RUNTIME = %s;\nexport const WASM = "data:application/wasm;base64,%s";\nexport const EFEITOS = %s;\n') % (json.dumps(rt), b64(D + '/effekseer.wasm'), json.dumps(efs))
open(D + '/pacote.js', 'w').write(out)
print('pacote.js:', round(len(out) / 1e6, 2), 'MB, efeitos:', ', '.join(efs))
