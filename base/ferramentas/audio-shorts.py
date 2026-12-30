#!/usr/bin/env python3
"""Ferramentas de áudio para Shorts: -14 LUFS em 2 passadas, corte de silêncio, SFX em código e realinhamento.

Ideias vindas do artemnovitckii/claude-animation-skills (MIT) e hypit-ai/hypit (sound-mix).
Código escrito do zero para o repositório (usa stdlib + ffmpeg/ffprobe).

Recursos:
  1. cortar-silencio : remove silêncio do início (para o gancho cair no quadro 0) e do fim.
  2. normalizar      : normaliza em -14 LUFS (true peak -1.0 dBTP, LRA=11) em DUAS passadas
                       (loudnorm linear=true). Valores do haidrrrry design-rules.md.
  3. sfx             : gera SFX em código (boing, riser, batimento, clang) em WAV 48 kHz.
  4. antecipar       : calcula o instante exato do SFX (2 a 3 quadros antes do impacto, 30 fps).
  6. posicionar-sfx  : SFX amarrado à PALAVRA ou ao EVENTO visível (hypit sound-mix.md), nunca tempo
                       fixo; já sai antecipado 2 quadros.
  7. ducking         : volume da trilha por trecho: -12 dB sob a voz (voz 10-15 dB acima da trilha)
                       e -18 dB nas palavras-chave; gera filtro 'volume' do ffmpeg.
  5. realinhar       : ajusta tempos de cortes e SFX quando a narração muda (a partir de falas antigas vs novas).

Uso:
  python3 base/ferramentas/audio-shorts.py cortar-silencio voz.wav voz_limpa.wav
  python3 base/ferramentas/audio-shorts.py normalizar mix.wav mix_14lufs.mp3
  python3 base/ferramentas/audio-shorts.py sfx boing boing.wav [--dur 0.45]
  python3 base/ferramentas/audio-shorts.py posicionar-sfx palavras.json marcas.json > sfx.json
    (marcas.json: [{"palavra":"bateu","sfx":"clang"}, {"t":2.4,"sfx":"boing","evento":"queda"}])
  python3 base/ferramentas/audio-shorts.py ducking palavras.json --chave dinheiro,nunca
  python3 base/ferramentas/audio-shorts.py realinhar antigo.json novo.json --cortes cortes.json > cortes_novos.json
  python3 base/ferramentas/audio-shorts.py --teste
"""
import argparse
import json
import math
import re
import struct
import subprocess
import sys
import wave
from pathlib import Path

SR = 48000


def _salvar_wav(caminho, amostras, sr=SR):
    with wave.open(str(caminho), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        dados = b"".join(
            struct.pack("<h", max(-32767, min(32767, int(a * 32767))))
            for a in amostras
        )
        w.writeframes(dados)


def gerar_sfx(tipo, destino, duracao=None):
    """Gera SFX em WAV mono 48 kHz sem dependências externas."""
    tipo = tipo.lower()
    if tipo == "boing":
        dur = duracao or 0.45
        n = int(SR * dur)
        amostras, fase = [], 0.0
        for i in range(n):
            t = i / SR
            u = t / dur
            freq = 190 + 340 * (1 - math.exp(-7 * u)) + 55 * math.sin(2 * math.pi * 16 * t) * (1 - u)
            fase += 2 * math.pi * freq / SR
            env = math.sin(math.pi * min(1.0, t / 0.012)) * math.exp(-4.2 * u)
            amostras.append(0.75 * env * math.sin(fase))
    elif tipo == "riser":
        dur = duracao or 1.0
        n = int(SR * dur)
        amostras, fase = [], 0.0
        for i in range(n):
            t = i / SR
            u = t / dur
            freq = 110 * (2 ** (3.0 * u))  # sobe 3 oitavas
            fase += 2 * math.pi * freq / SR
            env = (u ** 1.7) * (1.0 if u < 0.96 else (1 - u) / 0.04)
            ruido = math.sin(i * 12.9898) * 0.12 * u
            amostras.append(0.65 * env * (0.8 * math.sin(fase) + 0.2 * math.sin(2 * fase) + ruido))
    elif tipo == "batimento":
        dur = duracao or 0.70
        n = int(SR * dur)
        amostras = []
        for i in range(n):
            t = i / SR
            # Dois pulsos ("tum-tum"): em t=0.0 e t=0.19s
            v = 0.0
            for t0, ganho in ((0.0, 1.0), (0.19, 0.72)):
                dt = t - t0
                if 0.0 <= dt < 0.22:
                    f = 95 * math.exp(-10 * dt) + 42
                    env = math.sin(math.pi * min(1.0, dt / 0.008)) * math.exp(-16 * dt)
                    v += ganho * env * math.sin(2 * math.pi * f * dt)
            amostras.append(0.85 * max(-1.0, min(1.0, v)))
    elif tipo == "clang":
        dur = duracao or 0.65
        n = int(SR * dur)
        parciais = [(440, 1.0, 6.0), (695, 0.65, 7.5), (1080, 0.45, 9.0), (1630, 0.28, 12.0)]
        amostras = []
        for i in range(n):
            t = i / SR
            atk = min(1.0, t / 0.004)
            s = sum(a * math.exp(-d * t) * math.sin(2 * math.pi * f * t) for f, a, d in parciais)
            amostras.append(0.35 * atk * s)
    else:
        raise ValueError(f"SFX desconhecido: {tipo}. Use: boing, riser, batimento, clang")

    _salvar_wav(destino, amostras)
    return destino


FPS = 30  # padrão do canal (30 fps desde 30/12/2026)


def antecipar_sfx(t_impacto, quadros=2, fps=FPS):
    """Regra: SFX entra 2 a 3 quadros ANTES do impacto visual."""
    return round(max(0.0, t_impacto - (quadros / float(fps))), 4)


def cortar_silencio(entrada, saida, limiar_db=-38, min_ms=60):
    """Remove silêncio do início e do fim do áudio mantendo a fala intacta."""
    filtro = (
        f"silenceremove=start_periods=1:start_duration={min_ms/1000:.3f}:start_threshold={limiar_db}dB,"
        f"areverse,silenceremove=start_periods=1:start_duration={min_ms/1000:.3f}:start_threshold={limiar_db}dB,areverse"
    )
    subprocess.run(
        ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
         "-i", str(entrada), "-af", filtro, str(saida)],
        check=True,
    )
    return saida


def medir_lufs(entrada):
    """Mede loudness integrado e true peak (1 passada do loudnorm, sem gravar)."""
    p = subprocess.run(
        ["ffmpeg", "-hide_banner", "-i", str(entrada), "-af", "loudnorm=print_format=json", "-f", "null", "-"],
        capture_output=True, text=True, check=True,
    )
    m = re.search(r"\{\s*\"input_i\".*?\}", p.stderr, re.S)
    return json.loads(m.group(0))


def normalizar_lufs(entrada, saida, target_i=-14.0, target_tp=-1.0, target_lra=11.0):
    """Normaliza em -14 LUFS em DUAS passadas (loudnorm linear=true)."""
    af1 = f"loudnorm=I={target_i}:TP={target_tp}:LRA={target_lra}:print_format=json"
    p1 = subprocess.run(
        ["ffmpeg", "-hide_banner", "-i", str(entrada), "-af", af1, "-f", "null", "-"],
        capture_output=True, text=True, check=True,
    )
    m = re.search(r"\{\s*\"input_i\".*?\}", p1.stderr, re.S)
    if not m:
        raise RuntimeError("Não foi possível ler estatísticas da 1ª passada do loudnorm.")
    st = json.loads(m.group(0))

    if st.get("input_i") in ("-inf", "inf", "nan") or st.get("target_offset") in ("-inf", "inf", "nan"):
        af2 = f"loudnorm=I={target_i}:TP={target_tp}:LRA={target_lra}"
    else:
        af2 = (
            f"loudnorm=I={target_i}:TP={target_tp}:LRA={target_lra}:"
            f"measured_I={st['input_i']}:measured_TP={st['input_tp']}:"
            f"measured_LRA={st['input_lra']}:measured_thresh={st['input_thresh']}:"
            f"offset={st['target_offset']}:linear=true"
        )
    cmd = ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", str(entrada), "-af", af2]
    if str(saida).lower().endswith(".mp3"):
        cmd += ["-c:a", "libmp3lame", "-b:a", "192k"]
    cmd.append(str(saida))
    subprocess.run(cmd, check=True)
    return st


def _norm(p):
    return p.lower().strip(".,;:!?…\"'()-—")


def posicionar_sfx(palavras, marcas, quadros=2, fps=FPS):
    """SFX amarrado à palavra ou ao evento visível, já antecipado.

    palavras: [{"palavra","inicio","fim"}] (de palavras-tempo.py).
    marcas: lista de {"palavra": "bateu", "sfx": "clang", "ocorrencia": 1, "ponto": "inicio"|"fim"}
            ou {"t": 2.4, "sfx": "boing", "evento": "queda"} (evento visível, em segundos).
    Retorna [{"sfx", "t", "impacto", "origem"}] ordenado por t. Palavra não achada gera ValueError
    (melhor falhar do que tocar SFX fora do lugar).
    """
    saida = []
    for m in marcas:
        if "t" in m:
            impacto, origem = float(m["t"]), "evento:" + str(m.get("evento", ""))
        else:
            alvo, n = _norm(m["palavra"]), int(m.get("ocorrencia", 1))
            achadas = [w for w in palavras if _norm(w["palavra"]) == alvo]
            if len(achadas) < n:
                raise ValueError(f"palavra '{m['palavra']}' (ocorrência {n}) não está na fala")
            impacto = float(achadas[n - 1][m.get("ponto", "inicio")])
            origem = "palavra:" + m["palavra"]
        saida.append({"sfx": m["sfx"], "t": antecipar_sfx(impacto, m.get("quadros", quadros), fps),
                      "impacto": round(impacto, 4), "origem": origem})
    return sorted(saida, key=lambda x: x["t"])


def trechos_ducking(palavras, chaves=(), base_db=0.0, voz_db=-12.0, chave_db=-18.0, folga=0.08):
    """Volume da trilha por trecho: abaixa sob a voz e abaixa mais em palavra-chave.

    Retorna (trechos, filtro_ffmpeg). trechos = [{"inicio","fim","db"}]; nas pausas a trilha volta
    a base_db (a música ocupa o espaço que a fala deixa).
    """
    chaves = {_norm(c) for c in chaves}
    trechos = []
    for w in palavras:
        db = chave_db if _norm(w["palavra"]) in chaves else voz_db
        ini, fim = max(0.0, w["inicio"] - folga), w["fim"] + folga
        if trechos and ini <= trechos[-1]["fim"] and trechos[-1]["db"] == db:
            trechos[-1]["fim"] = round(fim, 3)
        else:
            if trechos and ini < trechos[-1]["fim"]:
                ini = trechos[-1]["fim"]
            trechos.append({"inicio": round(ini, 3), "fim": round(fim, 3), "db": db})
    partes = [f"volume=enable='between(t,{x['inicio']},{x['fim']})':volume={x['db'] - base_db}dB"
              for x in trechos]
    if base_db:
        partes.insert(0, f"volume={base_db}dB")
    return trechos, ",".join(partes) or "anull"


def reajustar_tempos(falas_antigas, falas_novas, cortes):
    """Reajusta timestamps de cortes/SFX quando a duração das falas muda.

    falas_antigas / falas_novas: listas de {"inicio": float, "fim": float} de mesmo tamanho.
    cortes: lista de {"inicio": float, "fim": float, ...} (ou eventos com "t").
    Mapeia cada timestamp antigo por interpolação linear por peça entre âncoras das falas.
    """
    if len(falas_antigas) != len(falas_novas) or not falas_antigas:
        raise ValueError("falas_antigas e falas_novas precisam ter o mesmo tamanho (>0).")

    ancoras_old = [0.0]
    ancoras_new = [0.0]
    for fa, fn in zip(falas_antigas, falas_novas):
        ancoras_old.extend([fa["inicio"], fa["fim"]])
        ancoras_new.extend([fn["inicio"], fn["fim"]])

    def mapear(t):
        if t <= ancoras_old[0]:
            return round(ancoras_new[0], 3)
        for i in range(len(ancoras_old) - 1):
            a0, a1 = ancoras_old[i], ancoras_old[i + 1]
            b0, b1 = ancoras_new[i], ancoras_new[i + 1]
            if t <= a1:
                if a1 == a0:
                    return round(b1, 3)
                u = (t - a0) / (a1 - a0)
                return round(b0 + u * (b1 - b0), 3)
        # Após a última fala, preserva o mesmo deslocamento final.
        return round(ancoras_new[-1] + (t - ancoras_old[-1]), 3)

    saida = []
    for item in cortes:
        novo = dict(item)
        if "inicio" in novo:
            novo["inicio"] = mapear(novo["inicio"])
        if "fim" in novo:
            novo["fim"] = mapear(novo["fim"])
        if "inicio" in novo and "fim" in novo:
            novo["duracao"] = round(novo["fim"] - novo["inicio"], 3)
        if "t" in novo:
            novo["t"] = mapear(novo["t"])
        saida.append(novo)
    return saida


def _teste():
    import tempfile

    # 1) Antecipação de SFX (2 quadros antes; padrão 30 fps)
    assert abs(antecipar_sfx(1.0, quadros=2, fps=30) - 0.9333) < 1e-3
    assert abs(antecipar_sfx(1.0) - 0.9333) < 1e-3  # 30 fps
    assert abs(antecipar_sfx(1.0, quadros=3) - 0.9) < 1e-3
    assert antecipar_sfx(0.02, quadros=3, fps=30) == 0.0

    # 1b) SFX posicionado por palavra e por evento
    pal = [{"palavra": "a", "inicio": 0.0, "fim": 0.1}, {"palavra": "porta", "inicio": 0.1, "fim": 0.5},
           {"palavra": "bateu!", "inicio": 0.6, "fim": 1.0}, {"palavra": "bateu", "inicio": 2.0, "fim": 2.3}]
    sx = posicionar_sfx(pal, [{"palavra": "bateu", "sfx": "clang", "ocorrencia": 2},
                              {"t": 1.5, "sfx": "boing", "evento": "queda"},
                              {"palavra": "Bateu", "sfx": "clang"}])
    assert [x["sfx"] for x in sx] == ["clang", "boing", "clang"], sx
    assert abs(sx[0]["t"] - (0.6 - 2 / 30)) < 1e-3 and abs(sx[2]["t"] - (2.0 - 2 / 30)) < 1e-3
    try:
        posicionar_sfx(pal, [{"palavra": "janela", "sfx": "boing"}])
        raise AssertionError("palavra ausente deveria falhar")
    except ValueError:
        pass

    # 1c) Ducking: palavra-chave abaixa mais; pausa devolve a trilha
    tr, filtro = trechos_ducking(pal, chaves=["porta"])
    assert [x["db"] for x in tr] == [-12.0, -18.0, -12.0, -12.0], tr
    assert all(a["fim"] <= b["inicio"] for a, b in zip(tr, tr[1:])), tr
    assert "volume=-18.0dB" in filtro

    # 2) Geração dos 4 SFX em WAV válido
    with tempfile.TemporaryDirectory() as td:
        for tipo in ("boing", "riser", "batimento", "clang"):
            arq = Path(td) / f"{tipo}.wav"
            gerar_sfx(tipo, arq)
            assert arq.exists() and arq.stat().st_size > 1000

        # 3) Teste real de corte de silêncio + normalização -14 LUFS em 2 passadas
        bruto = Path(td) / "bruto.wav"
        limpo = Path(td) / "limpo.wav"
        norm = Path(td) / "norm.wav"
        subprocess.run(
            ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
             "-f", "lavfi", "-i", "anullsrc=r=48000:cl=mono:d=0.4",
             "-f", "lavfi", "-i", "sine=frequency=440:sample_rate=48000:duration=3.2",
             "-filter_complex", "[0:a][1:a]concat=n=2:v=0:a=1[a]",
             "-map", "[a]", str(bruto)],
            check=True,
        )
        cortar_silencio(bruto, limpo)
        assert limpo.stat().st_size < bruto.stat().st_size
        st = normalizar_lufs(limpo, norm)
        assert st["input_i"] not in ("-inf", "inf") and norm.exists() and norm.stat().st_size > 1000
        # Confere o resultado medindo de novo: -14 ± 1 LUFS e true peak <= -1 dBTP (+0.2 de tolerância).
        med = medir_lufs(norm)
        assert abs(float(med["input_i"]) + 14) <= 1.0, med
        assert float(med["input_tp"]) <= -0.8, med

    # 4) Ajuste automático de tempo
    old_f = [{"inicio": 0.2, "fim": 1.2}, {"inicio": 1.5, "fim": 3.0}]
    new_f = [{"inicio": 0.0, "fim": 1.5}, {"inicio": 1.8, "fim": 3.8}]
    cortes = [{"id": "c01", "inicio": 0.2, "fim": 1.2}, {"id": "sfx", "t": 2.25}]
    adj = reajustar_tempos(old_f, new_f, cortes)
    assert adj[0]["inicio"] == 0.0 and adj[0]["fim"] == 1.5
    assert abs(adj[1]["t"] - 2.8) < 1e-3  # meio da 2ª fala (1.8..3.8)
    print("ok: todos os testes de audio-shorts.py passaram")


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--teste", action="store_true")
    sub = ap.add_subparsers(dest="cmd")

    p_cs = sub.add_parser("cortar-silencio")
    p_cs.add_argument("entrada")
    p_cs.add_argument("saida")
    p_cs.add_argument("--limiar-db", type=float, default=-38)

    p_nm = sub.add_parser("normalizar")
    p_nm.add_argument("entrada")
    p_nm.add_argument("saida")
    p_nm.add_argument("--lufs", type=float, default=-14.0)

    p_sx = sub.add_parser("sfx")
    p_sx.add_argument("tipo", choices=["boing", "riser", "batimento", "clang"])
    p_sx.add_argument("saida")
    p_sx.add_argument("--dur", type=float, default=None)

    p_ps = sub.add_parser("posicionar-sfx")
    p_ps.add_argument("palavras")
    p_ps.add_argument("marcas")
    p_ps.add_argument("--fps", type=float, default=FPS)

    p_dk = sub.add_parser("ducking")
    p_dk.add_argument("palavras")
    p_dk.add_argument("--chave", default="", help="palavras-chave separadas por vírgula")

    p_re = sub.add_parser("realinhar")
    p_re.add_argument("falas_antigas")
    p_re.add_argument("falas_novas")
    p_re.add_argument("--cortes", required=True)

    args = ap.parse_args()
    if args.teste:
        _teste()
        sys.exit(0)
    if args.cmd == "cortar-silencio":
        cortar_silencio(args.entrada, args.saida, limiar_db=args.limiar_db)
        print(f"ok: {args.saida}")
    elif args.cmd == "normalizar":
        st = normalizar_lufs(args.entrada, args.saida, target_i=args.lufs)
        print(f"ok: {args.saida} (entrada {st['input_i']} LUFS -> {args.lufs} LUFS em 2 passadas)")
    elif args.cmd == "sfx":
        gerar_sfx(args.tipo, args.saida, duracao=args.dur)
        print(f"ok: {args.saida}")
    elif args.cmd == "posicionar-sfx":
        pw = json.loads(Path(args.palavras).read_text(encoding="utf-8"))
        mk = json.loads(Path(args.marcas).read_text(encoding="utf-8"))
        print(json.dumps(posicionar_sfx(pw, mk, fps=args.fps), ensure_ascii=False, indent=2))
    elif args.cmd == "ducking":
        pw = json.loads(Path(args.palavras).read_text(encoding="utf-8"))
        tr, filtro = trechos_ducking(pw, [c for c in args.chave.split(",") if c])
        print(json.dumps({"trechos": tr, "filtro_trilha": filtro}, ensure_ascii=False, indent=2))
    elif args.cmd == "realinhar":
        fa = json.loads(Path(args.falas_antigas).read_text(encoding="utf-8"))
        fn = json.loads(Path(args.falas_novas).read_text(encoding="utf-8"))
        ct = json.loads(Path(args.cortes).read_text(encoding="utf-8"))
        print(json.dumps(reajustar_tempos(fa, fn, ct), ensure_ascii=False, indent=2))
    else:
        ap.print_help()
        sys.exit(1)
