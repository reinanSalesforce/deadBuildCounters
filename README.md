# deadBuildCounters

Site em React + TypeScript: clique em um herói do Deadlock e veja os itens que counteram ele, separados por categoria.

## Como rodar

```powershell
npm install
npm run dev
```

Outros comandos: `npm test`, `npm run build` (gera a pasta `dist/`) e `npm run data` (atualiza os dados depois de um patch).

## De onde vêm os dados

- **Counters:** vídeo [NUNCA MAIS SOFRA NO DEADLOCK](https://www.youtube.com/watch?v=-lEyasEsFZg), do Jito. Edite em `scripts/build-counters.mjs` e rode `npm run data`.
- **Nomes, descrições em pt-BR, valores e imagens:** [deadlock-api.com](https://api.deadlock-api.com). As imagens são carregadas de lá, então o site precisa de internet.

Itens marcados com **?** foram deduzidos: o vídeo mostra na tela ou fala de forma genérica ("anticura", "esse item aqui").

## Nomes distorcidos na transcrição

| No vídeo | No jogo |
| --- | --- |
| Raze | Haze |
| Dai Damo | Dynamo |
| Heibras | Abrams |
| Maginess | McGinnis |
| Nessa | Nurse Harrow |
| Ratão | Rat King |
| rein, Renzinho | Rem |
| Chive | Shiv |
| Singed | Sinclair |
| Padre | Venator |
| Dormammu | The Doorman |
| Belial, Vayne | Vyper (deduzido) |
| Ordem | Warden |
| Iamato | Yamato |

| Apelido do item | Item |
| --- | --- |
| Slow in Hex, desacelerador, "Zony" | Slowing Hex |
| bigorna, knockout | Knockdown |
| curse, maldição | Cursed Relic |
| votação | Rebuttal |
| Rio Bane, maldição anticura | Healbane |
| tiro na cabeça, Red Shot | Crippling Headshot |
| Chilled Death | Cheat Death |
| teia | Vortex Web |
| plated | Plated Armor |

## Pontos em aberto

- O combo de 3 itens contra o Victor e o "elefantinho" contra a Violet não foram identificados.
- O conteúdo reflete o patch da época do vídeo.

## Layout e momento de compra

- Estilos com Tailwind CSS.
- Início, meio ou fim de jogo vem do nível do item (I e II, III, IV e V), em `src/data/phase.ts`. É uma estimativa pelo preço, não uma indicação do vídeo.

## Abas e comparativos

- **Comparar line** (2 x 2) e **Comparar time** (6 x 6) cruzam os counters do vídeo com a taxa de vitória por confronto dos últimos 30 dias, de deadlock-api.com (`scripts/fetch-matchups.mjs`).
- A taxa é do resultado da partida, não de quem ganhou a line, e não considera combinações entre aliados.
- `npm run data` atualiza também esses números.
\n## Montar build

- Uma área única de itens. O **+** abre a loja com todos os itens compráveis (níveis I a IV), em colunas por categoria.
- Dá para clicar ou arrastar da loja, reordenar arrastando ou usar ‹ › (no celular não há arrastar).
- A melhoria desconta o componente já comprado. A build fica salva só neste navegador.
- O montador não limita a quantidade de itens como o jogo, e não tem os filtros do topo da loja do jogo.

## Publicação (GitHub Pages)

- O workflow `.github/workflows/deploy.yml` testa, gera o build e publica a cada envio para a `main`.
- Endereço: https://reinansalesforce.github.io/deadBuildCounters/
- Uma vez só, em **Settings → Pages**, escolha **Source: GitHub Actions**.
