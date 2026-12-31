# Narra o roteiro inteiro com voz do Google AI Studio (Gemini TTS), 1 pedido so. A chave e lida do arquivo, nunca impressa.
import os, json, base64, urllib.request, urllib.error, subprocess, numpy as np, soundfile as sf, librosa
from faster_whisper import WhisperModel
C = os.path.dirname(os.path.abspath(__file__)); VOZ = 'Puck'; MODELO = 'gemini-2.5-flash-preview-tts'
T = """Nesta cidade, toda mentira vira um balão amarrado no dedo. O padeiro tem três. O prefeito saiu voando na terça. Eu nunca tive nenhum.
Até o dia em que a minha mãe perguntou quem quebrou o vaso. Eu respondi... foi o gato. E a gente não tem gato.

A minha mãe olhou o balão. Depois olhou o vaso. E não brigou. Ela só disse: tudo bem, filho. Era só um vaso.
E saiu andando devagar, com aquelas botas de ferro que ela usa até no calor.

Eu tentei resolver. Falei pra professora que o balão era de festa. Dois balões. Falei pro padeiro que nem era meu. Três.
Falei pro meu melhor amigo que eu tava adorando. Quatro, e meu pé saiu do chão.

E quando eu vi, eu já estava passando do telhado. O prefeito acenou pra mim lá de cima. Faz uma semana que ele diz que volta já.
Lá embaixo, a minha mãe corria atrás de mim. Devagar. As botas não deixavam.

Eu gritei: fui eu! Eu quebrei o vaso!
Um balão estourou. Depois outro. E depois mais outro! Eu caí bem no colo dela.
Ela falou de novo: tudo bem. Era só um vaso. E a bota dela afundou no chão.

Aí eu entendi. Sem aquelas botas, a minha mãe já tinha sumido no céu fazia tempo.
Eu perguntei: era mesmo só um vaso? Ela ficou um tempão quieta. Era da sua avó. E eu tô com saudade.

A gente passou a tarde colando caco por caco. Ficou torto. Ela disse que ficou horrível. Nenhum balão.
No dia seguinte, apareceu um gato na nossa janela. Com um balão amarrado no rabo. Até hoje eu queria saber no que ele mentiu."""
ESTILO = 'Narre em português do Brasil como um contador de histórias, leve e com um pouco de suspense, sem arrastar, com emoção de verdade no grito:\n\n'
raw = C + '/voz_raw.wav'
if not os.path.exists(raw):
    chave = open(os.path.expanduser('~/.gemini/config/gemini_tts_key.txt'), encoding='utf-8-sig').read().strip()
    corpo = {'contents': [{'parts': [{'text': ESTILO + T}]}], 'generationConfig': {'responseModalities': ['AUDIO'], 'speechConfig': {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': VOZ}}}}}
    req = urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{MODELO}:generateContent', json.dumps(corpo).encode(), {'Content-Type': 'application/json', 'x-goog-api-key': chave})
    try: r = json.load(urllib.request.urlopen(req, timeout=400))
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
