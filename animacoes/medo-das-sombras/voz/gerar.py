# Narra o roteiro inteiro com voz do Google AI Studio (Gemini TTS), 1 pedido so. A chave e lida do arquivo, nunca impressa.
import os, json, base64, urllib.request, urllib.error, subprocess, numpy as np, soundfile as sf, librosa
from faster_whisper import WhisperModel
C = os.path.dirname(os.path.abspath(__file__)); VOZ = 'Puck'; MODELO = 'gemini-2.5-flash-preview-tts'
T = """Nesse bairro, todo mundo anda com uma sombra do lado. Só que não é a sombra do sol, não. É a sombra do medo. Quanto maior o medo, maior ela fica.

O leiteiro tem medo de cachorro. A sombra dele vive latindo. A dona da padaria tem medo de ficar sem pão. A sombra dela cobre a vitrine inteira.

E tem eu, o Tito. Eu tenho medo de um monte de coisa. De escuro, de barulho... e de ficar sozinho. A minha sombra é tão grande que, quando eu passo, a rua toda escurece.

Todo mundo aqui tem uma sombra. Todo mundo... menos a Dona Neide. Ela anda na rua de noite, rindo, com a sacola na mão. E não tem sombra nenhuma atrás dela. Ninguém nunca viu um medo da Dona Neide.

Eu resolvi descobrir. Passei uma semana espiando pela janela. Barata? Ela pega com a mão. Trovão? Ela dança na chuva. Escuro? Quanto mais escuro, melhor. Como é que uma pessoa não tem medo de nada?

Aí eu criei coragem, bati na porta dela e perguntei: Dona Neide, a senhora não tem medo de nada? Ela sorriu e disse: Medo eu tenho, Tito. Só não é de nenhuma dessas coisas.

Ela me levou até a sala. Em cima da lareira tinha uma foto: eu, bem pequeno, no colo dela. E, na frente da foto, uma sombrinha do tamanho de um rato. Era a sombra da Dona Neide.

Aí eu entendi. O medo dela era só um: perder a gente. O meu medo era de ficar sozinho. Os dois eram medo da mesma coisa.

Então eu falei bem alto: Dona Neide, eu tenho medo de ficar sozinho! Na hora, a minha sombra cresceu, cresceu e cobriu o bairro inteiro. E a Dona Neide fez a coisa mais estranha do mundo: ela me abraçou. A sombra dela encostou na minha. As duas encolheram, encolheram... e viraram uma sombra só, do tamanho de um guarda-chuva.

Mas aí o gato dela derrubou uma panela no chão. Barulho! A minha sombra voltou gigante, num segundo. A Dona Neide só deu risada: É só o gato, Tito.

Foi assim que eu aprendi. Medo a gente não perde. Medo a gente divide. E sombra dividida encolhe.

E o seu medo: ele encolhe sozinho... ou só encolhe com alguém? Comenta aí: A ou B."""
ESTILO = 'Narre em português do Brasil como um contador de histórias, leve, com mistério e carinho, sem arrastar. Mude de leve o tom quando a Dona Neide falar. Capriche no susto do Barulho e na emoção do abraço:\n\n'
raw = C + '/voz_raw.wav'
if not os.path.exists(raw):
    chave = open(os.path.expanduser('~/.gemini/config/gemini_tts_key.txt'), encoding='utf-8-sig').read().strip()
    corpo = {'contents': [{'parts': [{'text': ESTILO + T}]}], 'generationConfig': {'responseModalities': ['AUDIO'], 'speechConfig': {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': VOZ}}}}}
    req = urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{MODELO}:generateContent', json.dumps(corpo).encode(), {'Content-Type': 'application/json', 'x-goog-api-key': chave})
    try: r = json.load(urllib.request.urlopen(req, timeout=600))
    except urllib.error.HTTPError as e: raise SystemExit(f'ERRO {e.code} {e.read().decode()[:600]}')
    pcm = base64.b64decode(r['candidates'][0]['content']['parts'][0]['inlineData']['data'])
    sf.write(raw, np.frombuffer(pcm, np.int16), 24000)
x, sr = sf.read(raw, dtype='float32')
k = np.where(np.abs(x[-int(.3 * sr):]) > .55)[0]
if len(k): x = x[:len(x) - int(.3 * sr) + k[0] - int(.005 * sr)]
f = int(.025 * sr); x[-f:] *= np.linspace(1, 0, f)
sf.write(C + '/voz.wav', x, sr)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', C + '/voz.wav', '-af', 'loudnorm=I=-16:TP=-1.5', '-ar', '48000', '-b:a', '192k', C + '/voz.mp3'], check=True)
print('duracao', round(len(x) / sr, 1))
w = WhisperModel('small', compute_type='int8')
print(' '.join(s.text.strip() for s in w.transcribe(librosa.resample(x, orig_sr=sr, target_sr=16000), language='pt', condition_on_previous_text=False)[0]))
