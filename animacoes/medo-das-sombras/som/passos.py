# ajusta os passos pesados aos tempos reais da animacao (rodar depois de eventos.py, antes de mix.py)
import json, math, pathlib
p = pathlib.Path(__file__).with_name('eventos.json'); ev = [e for e in json.loads(p.read_text(encoding='utf-8')) if e['tipo'] != 'passo']
def passos(a, b, ini, per): return [round(ini + k * per, 2) for k in range(400) if a <= ini + k * per < b]
ts = passos(27.1, 30.3, .648, .9) + passos(54.4, 58.6, .528, .55) + passos(58.7, 60.3, 0, math.pi / 4)
def mover(de, para):
    for e in ev:
        if abs(e['t'] - de) < .12: e['t'] = para
mover(79.41, 76.9); mover(100.97, 99.7); mover(5.95, 5.54)
ev += [{'t': t, 'tipo': 'arrebenta'} for t in (87.5, 87.85) if not any(abs(e['t'] - t) < .05 for e in ev)]
p.write_text(json.dumps(sorted(ev + [{'t': t, 'tipo': 'passo'} for t in ts], key=lambda e: e['t'])), encoding='utf-8')
print(len(ts), ts)
