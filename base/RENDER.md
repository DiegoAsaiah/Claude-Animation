# RENDER — como exportar o vídeo final bonito (vale para TODO vídeo)

Decisão do Asaiah (26/12/2026, pedido no Sono, virou regra geral em 27/12/2026).

## Regra
- **Render final com PATH TRACING** (`three-gpu-pathtracer`, ou Blender Cycles) quadro a quadro: luz e sombra realistas, reflexos e luz rebatida. Só no render final; editor e estúdio continuam em tempo real.
- **Luz de noite acende de verdade:** toda lâmpada ou luminária do cenário tem fonte de luz + material emissivo. A casa não pode parecer apagada.
- **Testar antes de exportar:** 3 quadros com e sem path tracing lado a lado (mesmo tempo e câmera), medir segundos por quadro, revisor aprova com a prova. Só exportar com "pode exportar" do Asaiah.
- O gancho de render é só por parâmetro de URL (`?render=1`, `?pt=1`): editor e estúdio dão 0 px de diferença.
- Vídeo final fica em `<projeto>/saida/` (no .gitignore), nunca no repositório.

## Escolha conforme a máquina
| Situação | O que usar |
|---|---|
| Computador do Asaiah com placa de vídeo | Path tracing no navegador dele (cena com botão de exportar quadros) |
| Servidor da nuvem (sem GPU, só SwiftShader/CPU, 4 núcleos) | `?render=1`: PCFSoftShadowMap (sol 2048, lâmpada 1024), GTAO (raio .35, blend .8), lâmpada ×1,9 + luz quente de preenchimento à noite, OutputPass. 1,7–3,3 s/quadro |
| Closes ou planos curtos na nuvem | Blender Cycles via `bpy` (ver `BLENDER.md`): path tracing na CPU, mais rápido que o do navegador |
| Híbrido | Path tracing nos closes e planos parados; `render=1` no resto |

## Números medidos (Sono, 26/12)
- Raster: 0,25–0,7 s/quadro a 1080x1920. Path tracing com ≥200 amostras na CPU: >100× isso = dezenas de horas para ~1900 quadros. Não cabe na sessão.
- Material toon (cartoon, como o do Tito) não combina com path tracing; estilo realista (animais, deserto, oceano) combina muito.
- Partículas (poeira, areia, krill) ficam caras e granuladas no path tracing: renderizar à parte ou no raster.

## Modelos prontos (para visual realista)
- Formato GLB/glTF. Fontes: Sketchfab (CC), Poly Pizza/Quaternius (CC0), CGTrader/TurboSquid (pagos).
- Licença: só CC0, CC-BY (crédito na descrição) ou comprado; nada "NonCommercial" em vídeo monetizado.
- O servidor pode bloquear downloads: o Asaiah baixa e manda pelo chat ou Google Drive.
- Modelo sem esqueleto anima só com deformação (onda no corpo), não com articulações.
