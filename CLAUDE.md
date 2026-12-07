# Projeto de Natal — instruções para o Claude Code

Este projeto é um presente de Natal: um micro-RPG de navegador, mobile-first, que a namorada do Angelo vai abrir por um QR code e instalar no celular Android dela.

## Quem está pedindo

- O Angelo não é programador. Explique tudo em português simples, passo a passo, sem jargão.
- Quando precisar que ele faça algo fora do código (instalar um programa, fazer login no navegador, clicar em um botão no site do GitHub), diga exatamente o que fazer e espere ele confirmar.
- No fim de cada resposta, diga em 1 ou 2 linhas o que ele deve testar e qual é o próximo passo.

## Regras do projeto

- A fonte de verdade é o `GDD.md`. Leia antes de cada etapa e implemente só a etapa pedida.
- Stack: Phaser 3 (arquivo local em `lib/`), JavaScript puro com ES modules, sem etapa de build. O jogo tem que funcionar abrindo o `index.html` por um servidor estático simples.
- Para a prévia, use um servidor estático (por exemplo `npx serve .` ou `npx http-server .`). Se o Node.js não estiver instalado, peça para ele instalar a versão LTS em nodejs.org e espere.
- Teste sempre no tamanho de um celular deitado (por exemplo 844×390) no navegador do app.
- Arte: nenhuma ferramenta paga. Os personagens partem de `arte-base/sprites.json` (paleta + grades de pixels). Mantenha a mesma paleta e o mesmo estilo para tudo que desenhar. Cenários vêm de `assets/tiles/`. Se faltar arte, use formas coloridas como placeholder.
- Todos os textos e diálogos ficam em `src/data/textos.js`.
- O repositório no GitHub é público: nunca coloque senhas, tokens ou dados pessoais além do que já está no GDD.

## Ao terminar cada etapa

1. Abra a prévia no navegador do app e confira que nada quebrou.
2. Liste o que o Angelo deve testar.
3. Pergunte se pode enviar para o GitHub. Se ele disser que sim: commit com mensagem curta em português e push na branch `main`.
