// servidor.ts — HTTP local do ARA 193, só em 127.0.0.1:1930.
import { createServer } from "node:http";
import type { IncomingMessage, Server, ServerResponse } from "node:http";
import { DESAFIOS, ErroBlocos, executar, validarMundo, validarPrograma } from "./blocos.ts";
import { executarDemo } from "./demo.ts";
import { paginaHtml } from "./pagina.ts";

export const PORTA_PADRAO = 1930;
export const VERSAO = "1.0.0";

function responderJson(res: ServerResponse, status: number, dados: unknown): void {
  const corpo = JSON.stringify(dados);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(corpo),
    "cache-control": "no-store",
  });
  res.end(corpo);
}

async function lerCorpo(req: IncomingMessage): Promise<unknown> {
  const partes: Buffer[] = [];
  let total = 0;
  for await (const parte of req) {
    total += (parte as Buffer).length;
    if (total > 65536) throw new ErroBlocos("corpo grande demais");
    partes.push(parte as Buffer);
  }
  try {
    return JSON.parse(Buffer.concat(partes).toString("utf-8"));
  } catch {
    throw new ErroBlocos("JSON inválido");
  }
}

export function criarServidor(): Server {
  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? "/", "http://127.0.0.1");
      if (req.method === "GET" && url.pathname === "/") {
        res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
        res.end(paginaHtml);
      } else if (req.method === "GET" && url.pathname === "/api/health") {
        responderJson(res, 200, { ok: true, agente: "ara193", porta: PORTA_PADRAO });
      } else if (req.method === "GET" && url.pathname === "/api/demo") {
        responderJson(res, 200, { desafios: executarDemo() });
      } else if (req.method === "GET" && url.pathname === "/api/desafios") {
        responderJson(res, 200, { desafios: DESAFIOS });
      } else if (req.method === "POST" && url.pathname === "/api/executar") {
        const corpo = (await lerCorpo(req)) as Record<string, unknown>;
        const mundo = validarMundo(corpo.mundo);
        const programa = validarPrograma(corpo.programa);
        responderJson(res, 200, executar(programa, mundo));
      } else {
        responderJson(res, 404, { erro: "rota não encontrada" });
      }
    } catch (e) {
      const msg = e instanceof ErroBlocos ? e.message : "erro interno";
      responderJson(res, e instanceof ErroBlocos ? 400 : 500, { erro: msg });
    }
  });
}

export function servir(porta = PORTA_PADRAO): Server {
  const servidor = criarServidor();
  servidor.listen(porta, "127.0.0.1", () => {
    console.log(`ARA 193 · Programação para Crianças em http://127.0.0.1:${porta} (só local, Ctrl+C para parar)`);
  });
  return servidor;
}
