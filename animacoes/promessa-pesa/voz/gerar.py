# Narra o roteiro inteiro com voz do Google AI Studio (Gemini TTS), 1 pedido so. A chave e lida do arquivo, nunca impressa.
import os, json, base64, urllib.request, urllib.error, subprocess, numpy as np, soundfile as sf, librosa
from faster_whisper import WhisperModel
C = os.path.dirname(os.path.abspath(__file__)); VOZ = 'Puck'; MODELO = 'gemini-2.5-flash-preview-tts'
T = """Nesta cidade, promessa esquecida vira pedra no seu bolso. E a minha já estava do tamanho de uma melancia.
O prefeito arrasta uma mala. O padeiro já quebrou três pisos.

Mas eu só queria ir pro parque, e na ponte só passa quem está leve.
Então joguei a pedra no rio. Voltou. Escondi. Voltou. Dei pro cachorro... ele me devolveu.

Até que eu vi a janela da Dona Neide. Duas xícaras.
Há três meses, eu disse: amanhã eu passo aí pro café.

Mas eu fiquei com vergonha, e a pedra começou a crescer. Ela afundou a rua. E a Dona Neide começou a fechar a janela.
Então eu gritei: Dona Neide, ainda tem café?

A janela parou... e abriu. No primeiro gole, a pedra virou um torrão de açúcar.
Aí ela perguntou: volta amanhã?

E no meu lugar, você prometia? Comenta sim ou não."""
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
