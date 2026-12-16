import assert from "node:assert/strict";
import { test } from "node:test";
import {
  DESAFIOS, ErroBlocos, contarBlocos, executar, validarMundo, validarPrograma,
} from "../src/blocos.ts";
import { executarDemo } from "../src/demo.ts";
import { gerarGrafico } from "../src/grafico.ts";

test("os três desafios vencem com a solução de exemplo", () => {
  for (const d of DESAFIOS) {
    const r = executar(d.programa, d.mundo);
    assert.equal(r.venceu, true, d.mundo.nome);
    assert.equal(r.batidas, 0, d.mundo.nome);
    assert.equal(r.estrelasPegadas, r.estrelasTotal);
  }
});

test("mover, virar e bater na parede", () => {
  const mundo = validarMundo({
    nome: "teste", largura: 3, altura: 3, paredes: [[1, 0]],
    estrelas: [[0, 2]], inicio: { x: 0, y: 0, direcao: "leste" },
  });
  const r = executar(validarPrograma([
    { tipo: "mover" },                       // bate na parede
    { tipo: "virar", lado: "direita" },       // sul
    { tipo: "repetir", vezes: 2, blocos: [{ tipo: "mover" }] },
  ]), mundo);
  assert.equal(r.batidas, 1);
  assert.equal(r.venceu, true);
  assert.equal(r.passos.at(-1)?.pegouEstrela, true);
});

test("se-parede só roda quando há parede à frente", () => {
  const mundo = DESAFIOS[0].mundo;
  const semParede = executar(validarPrograma([
    { tipo: "se-parede", blocos: [{ tipo: "virar", lado: "direita" }] },
    { tipo: "mover" },
  ]), mundo);
  assert.equal(semParede.passos.at(-1)?.x, 1); // seguiu para leste
  const comParede = executar(validarPrograma([
    { tipo: "repetir", vezes: 2, blocos: [{ tipo: "mover" }] },
    { tipo: "se-parede", blocos: [{ tipo: "virar", lado: "esquerda" }] },
    { tipo: "mover" },
  ]), mundo);
  assert.equal(comParede.passos.at(-1)?.y, 1); // desviou para o norte
});

test("validação rejeita blocos inválidos com mensagem amigável", () => {
  assert.throws(() => validarPrograma([{ tipo: "pular" }]), ErroBlocos);
  assert.throws(() => validarPrograma([{ tipo: "virar", lado: "cima" }]), ErroBlocos);
  assert.throws(() => validarPrograma([{ tipo: "repetir", vezes: 99, blocos: [{ tipo: "mover" }] }]), ErroBlocos);
  assert.throws(() => validarPrograma("mover"), ErroBlocos);
  assert.throws(() => validarMundo({ largura: 1, altura: 5 }), ErroBlocos);
});

test("contarBlocos conta blocos aninhados", () => {
  const p = validarPrograma([
    { tipo: "repetir", vezes: 3, blocos: [{ tipo: "mover" }, { tipo: "virar", lado: "direita" }] },
  ]);
  assert.equal(contarBlocos(p), 3);
});

test("demo e gráfico são determinísticos", () => {
  assert.deepEqual(executarDemo(), executarDemo());
  assert.equal(gerarGrafico(), gerarGrafico());
  for (const d of executarDemo()) assert.equal(d.venceu, true);
});
