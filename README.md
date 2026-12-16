<p align="center">
  <img src="assets/demo.gif" width="820" alt="Robozinho azul andando pela grade escura e pegando as três estrelas, ao lado da pilha de blocos coloridos">
</p>

<p align="center">
  <img src="assets/logo.svg" width="96" alt="Dois blocos de encaixe coloridos: mover em azul e repetir em âmbar">
</p>

<h1 align="center">ARA 193 — Programação para Crianças</h1>

<p align="center"><em>Blocos, jogos e lógica para os pequenos — encaixe, aperte o play e pegue as estrelas.</em></p>

<p align="center">
  <img src="assets/print.png" width="820" alt="Grade do desafio Corredor das estrelas com o robozinho no fim do caminho e a pilha de blocos coloridos de encaixe ao lado">
</p>

O **Programação para Crianças** ensina lógica de programação do jeito
mais gostoso: **blocos de encaixe coloridos** comandam um robozinho
numa grade até ele coletar todas as estrelas. Os blocos são
**mover**, **virar à esquerda/direita**, **repetir N vezes** e
**se houver parede** — os mesmos conceitos de sequência, repetição e
condição dos primeiros programas de verdade, sem digitar código.

É o agente **193** da família ARA **1xx de Fundamentos &
Aprendizado**: TypeScript só com a biblioteca padrão do Node 22+,
servidor apenas em `127.0.0.1:1930`, zero dependências, zero conta,
zero telemetria — seguro para a criançada brincar offline.

## A demonstração

`./bin/ara193 demo` roda a solução de exemplo dos três desafios
prontos e imprime sempre os mesmos valores (referência 2026-12-16):

| Desafio | Estrelas | Batidas | Passos | Blocos | Pontos |
|---|---|---|---|---|---|
| Corredor das estrelas | **3/3** | 0 | 16 | 14 | **470** |
| Escadinha | **3/3** | 0 | 11 | 8 | **500** |
| Volta completa | **3/3** | 0 | 22 | 4 | **500** |

A Volta completa é a lição favorita: um **repetir dentro do outro**
(4 blocos!) desenha o quadrado inteiro e pega as três estrelas.
A pontuação premia pegar estrelas e vencer, e desconta batidas na
parede e programas longos demais — menos blocos, mais pontos.

## Como rodar

```sh
./bin/ara193 demo                          # demonstração determinística
./bin/ara193 executar exemplo/programa.json  # roda mundo + programa do arquivo
./bin/ara193 grafico assets/grafico.svg    # gráfico de pontos por desafio
./bin/ara193 serve                         # página em http://127.0.0.1:1930
./bin/ara193 --version
```

Na página local, clique nos blocos coloridos para encaixá-los na
pilha do seu programa, escolha o desafio e aperte **Rodar**: o
robozinho anda pela grade, as estrelas somem ao serem pegadas e os
cartões mostram estrelas, pontos e batidas. Travou? Cada desafio tem
uma dica — e o botão **Ver solução** mostra um caminho possível.

Um programa também é só JSON, fácil de guardar e compartilhar:

```json
{
  "mundo": { "nome": "Corredor das estrelas", "largura": 8, "altura": 5,
             "paredes": [[3,1],[3,2],[3,3]], "estrelas": [[2,2],[5,2],[7,2]],
             "inicio": { "x": 0, "y": 2, "direcao": "leste" } },
  "programa": [
    { "tipo": "repetir", "vezes": 2, "blocos": [{ "tipo": "mover" }] },
    { "tipo": "virar", "lado": "esquerda" }
  ]
}
```

## Gráfico

![Pontos da solução de exemplo em cada desafio](assets/grafico.svg)

Gerado pelo próprio código (`./bin/ara193 grafico`), byte a byte
determinístico: o `make check` regenera e faz diff.

## API local

| Rota | O que faz |
|---|---|
| `GET /api/health` | `{"ok":true,"agente":"ara193","porta":1930}` |
| `GET /api/demo` | resultado dos três desafios em JSON |
| `GET /api/desafios` | mundos, soluções de exemplo e dicas |
| `POST /api/executar` | `{"mundo": {...}, "programa": [...]}` → rastro, estrelas, pontos |

## Testes

```sh
make check   # testes + gráfico com diff + demo + exemplo
```

Os testes cobrem os três desafios vencendo sem batidas, mover/virar/
bater, o bloco se-parede, validação com mensagens amigáveis,
contagem de blocos aninhados, demo/gráfico determinísticos e o
servidor (health, página, POST válido e inválido).

## Privacidade

Tudo roda local: o servidor escuta só em `127.0.0.1`, a página não
carrega nada de fora e nenhum dado sai da sua máquina.

## Licença

MIT — veja [LICENSE](LICENSE). Copyright (c) 2026 allyxzs.
