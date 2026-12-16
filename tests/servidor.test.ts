import assert from "node:assert/strict";
import { test } from "node:test";
import { DESAFIOS } from "../src/blocos.ts";
import { criarServidor } from "../src/servidor.ts";

test("servidor local: health, página, desafios e executar", async () => {
  const servidor = criarServidor();
  await new Promise<void>((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  const endereco = servidor.address();
  assert.ok(endereco && typeof endereco === "object");
  const base = `http://127.0.0.1:${endereco.port}`;
  try {
    const health = await (await fetch(`${base}/api/health`)).json() as Record<string, unknown>;
    assert.deepEqual(health, { ok: true, agente: "ara193", porta: 1930 });

    const pagina = await (await fetch(`${base}/`)).text();
    assert.match(pagina, /Programação para Crianças/);
    assert.match(pagina, /bloco mover/);

    const demo = await (await fetch(`${base}/api/demo`)).json() as { desafios: unknown[] };
    assert.equal(demo.desafios.length, 3);

    const resp = await fetch(`${base}/api/executar`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ mundo: DESAFIOS[0].mundo, programa: DESAFIOS[0].programa }),
    });
    const resultado = await resp.json() as Record<string, unknown>;
    assert.equal(resultado.venceu, true);

    const ruim = await fetch(`${base}/api/executar`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ mundo: DESAFIOS[0].mundo, programa: [{ tipo: "pular" }] }),
    });
    assert.equal(ruim.status, 400);
  } finally {
    servidor.close();
  }
});
