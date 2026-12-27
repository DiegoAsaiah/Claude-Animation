# LER DE VOLTA o que o Asaiah animou no Blender → edicoes_blender.json (só as articulações/objetos e controles do rosto que MUDARAM).
# Uso: python3 base/ferramentas/blender/ler_animacao.py <arquivo dele .blend ou .glb> <sono.glb original> <saida edicoes_blender.json>
# .blend (recomendado: leva também o rosto) é lido com bpy; .glb exportado do Blender é lido direto (rosto não vai no .glb).
# Formato: {fps, quadros, articulacoes: {nome: {v: [[px,py,pz,qx,qy,qz,qw,sx,sy,sz] ou null (= igual ao original) por quadro]}} (local no pai da ponte, eixos do three), rosto: {Sorriso: [...]}}
import sys, json, struct, math
import numpy as np

A = np.array([[1, 0, 0, 0], [0, 0, 1, 0], [0, -1, 0, 0], [0, 0, 0, 1]], float)  # Blender (Z para cima) → three (Y para cima)
CB = np.eye(4); CB[1:3, 1:3] = [[0, -1], [1, 0]]  # mesmo C_BONE do montar_cena.py (90° em X)
TOL = 2e-4
CMP = []

def le_glb(p):
    d = open(p, 'rb').read(); n = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20 + n]); o = 20 + n
    bin_ = d[o + 8:o + 8 + struct.unpack('<I', d[o:o + 4])[0]] if o < len(d) else b''
    return j, bin_

def acc(j, b, i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; k = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4}[a['type']]
    off = v.get('byteOffset', 0) + a.get('byteOffset', 0)
    return np.frombuffer(b, np.float32, a['count'] * k, off).reshape(a['count'], k).astype(float)

def qm(q):
    x, y, z, w = q; return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])

def trs(t, q, s):
    M = np.eye(4); M[:3, :3] = qm(q) * np.array(s); M[:3, 3] = t; return M

def mundos_glb(p, nomes, N, fps, ossos_corrigir):
    j, b = le_glb(p); nos = j['nodes']; pai = {}
    for i, n in enumerate(nos):
        for c in n.get('children', []): pai[c] = i
    an = {}
    for a in j.get('animations', []):
        for ch in a['channels']:
            sm = a['samplers'][ch['sampler']]; an[(ch['target']['node'], ch['target']['path'])] = (acc(j, b, sm['input'])[:, 0], acc(j, b, sm['output']), sm.get('interpolation', 'LINEAR'))
    idx = {n.get('name'): i for i, n in enumerate(nos)}
    juntas = set(i for sk in j.get('skins', []) for i in sk['joints'])
    def val(i, path, t, base):
        if (i, path) not in an: return np.array(base, float)
        T, V, it = an[(i, path)]
        if it == 'CUBICSPLINE': V = V[1::3]
        k = np.searchsorted(T, t) ; k = min(max(k, 1), len(T) - 1); u = 0 if T[k] == T[k - 1] else min(1, max(0, (t - T[k - 1]) / (T[k] - T[k - 1])))
        if t <= T[0]: return V[0]
        if t >= T[-1]: return V[-1]
        if it == 'STEP': return V[k - 1]
        if path == 'rotation':
            a, c = V[k - 1], V[k].copy()
            if np.dot(a, c) < 0: c = -c
            r = a * (1 - u) + c * u; return r / np.linalg.norm(r)
        return V[k - 1] * (1 - u) + V[k] * u
    out = {n: np.zeros((N, 4, 4)) for n in nomes if n in idx}
    for f in range(N):
        t = f / fps; cache = {}
        def W(i):
            if i in cache: return cache[i]
            n = nos[i]
            if 'matrix' in n: L = np.array(n['matrix'], float).reshape(4, 4).T
            else: L = trs(val(i, 'translation', t, n.get('translation', [0, 0, 0])), val(i, 'rotation', t, n.get('rotation', [0, 0, 0, 1])), val(i, 'scale', t, n.get('scale', [1, 1, 1])))
            M = W(pai[i]) @ L if i in pai else L; cache[i] = M; return M
        for nm in out:
            M = W(idx[nm])
            # o exportador glTF do Blender já desfaz o giro do osso (C_BONE): o nó do osso sai igual à articulação original
            out[nm][f] = M
    return out

def mundos_blend(p, nomes, N):
    import bpy
    bpy.ops.wm.open_mainfile(filepath=p); sc = bpy.context.scene; arm = bpy.data.objects.get('Rig_Tito'); ro = bpy.data.objects.get('Rosto')
    out = {n: np.zeros((N, 4, 4)) for n in nomes}; rosto = {}
    ks = [k for k in ro.keys() if not k.startswith('_')] if ro else []
    for k in ks: rosto[k] = []
    Ai, CBi = np.linalg.inv(A), np.linalg.inv(CB)
    for f in range(N):
        sc.frame_set(f + sc.frame_start * 0)
        for n in nomes:
            if arm and n in arm.pose.bones: Mb = np.array(arm.matrix_world @ arm.pose.bones[n].matrix) @ CBi
            elif n in bpy.data.objects: Mb = np.array(bpy.data.objects[n].matrix_world)
            else: continue
            out[n][f] = A @ Mb @ Ai
        for k in ks: rosto[k].append(float(ro[k]))
    return {n: v for n, v in out.items() if v[0, 3, 3] == 1}, rosto

def dec(M):
    t = M[:3, 3]; s = np.linalg.norm(M[:3, :3], axis=0); R = M[:3, :3] / s
    w = math.sqrt(max(0, 1 + R[0, 0] + R[1, 1] + R[2, 2])) / 2; x = math.sqrt(max(0, 1 + R[0, 0] - R[1, 1] - R[2, 2])) / 2
    y = math.sqrt(max(0, 1 - R[0, 0] + R[1, 1] - R[2, 2])) / 2; z = math.sqrt(max(0, 1 - R[0, 0] - R[1, 1] + R[2, 2])) / 2
    x = math.copysign(x, R[2, 1] - R[1, 2]); y = math.copysign(y, R[0, 2] - R[2, 0]); z = math.copysign(z, R[1, 0] - R[0, 1])
    return [round(float(v), 6) for v in (*t, x, y, z, w, *s)]

def main(usr, orig, saida):
    j, _ = le_glb(orig); E = j['scenes'][0]['extras']; fps, N = E['fps'], E['quadros']; art = E['articulacoes']; nomes = [a['nome'] for a in art]
    pai = {a['nome']: a['pai'] for a in art}
    Wo = mundos_glb(orig, nomes, N, fps, False)
    if usr.endswith('.blend'): Wu, rosto_u = mundos_blend(usr, nomes, N)
    else: Wu, rosto_u = mundos_glb(usr, nomes, N, fps, True), {}
    res = {'fps': fps, 'quadros': N, 'articulacoes': {}, 'rosto': {}}
    loc = lambda W, n, f: (np.linalg.inv(W[pai[n]][f]) @ W[n][f]) if pai[n] else W[n][f]
    for n in nomes:
        if n not in Wu or n not in Wo or (pai[n] and (pai[n] not in Wu)): continue
        Lu = [loc(Wu, n, f) for f in range(N)]; Lo = [loc(Wo, n, f) for f in range(N)]
        d = max(np.abs(Lu[f] - Lo[f]).max() for f in range(N))
        global DM; DM = max(globals().get("DM", 0), d); CMP.append(n)
        if d > TOL: res['articulacoes'][n] = {'v': [dec(Lu[f]) if np.abs(Lu[f] - Lo[f]).max() > TOL else None for f in range(N)]}  # None = quadro igual ao original; print('mudou: %s (máx %.4f)' % (n, d))
    for k, v in rosto_u.items():
        o = E['rosto'].get(k)
        if o and max(abs(a - b) for a, b in zip(v, o)) > 1e-4: res['rosto'][k] = [round(x, 4) for x in v]; print('mudou rosto:', k)
    print("comparados", len(CMP), "diferença máx %.6f" % globals().get("DM", 0))
    json.dump(res, open(saida, 'w'))
    print('gravado', saida, len(res['articulacoes']), 'articulações,', len(res['rosto']), 'controles do rosto')

if __name__ == '__main__':
    a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
    main(*a[:3])
