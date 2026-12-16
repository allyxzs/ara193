// blocos.ts — núcleo do ARA 193 Programação para Crianças.
// Um robozinho anda numa grade coletando estrelas, comandado por
// blocos de encaixe: mover, virar, repetir e "se houver parede".
// Tudo determinístico e offline; o programa é só dados (JSON).

export type Direcao = "norte" | "leste" | "sul" | "oeste";

export type Bloco =
  | { tipo: "mover" }
  | { tipo: "virar"; lado: "esquerda" | "direita" }
  | { tipo: "repetir"; vezes: number; blocos: Bloco[] }
  | { tipo: "se-parede"; blocos: Bloco[] };

export interface Mundo {
  nome: string;
  largura: number;
  altura: number;
  paredes: Array<[number, number]>;
  estrelas: Array<[number, number]>;
  inicio: { x: number; y: number; direcao: Direcao };
}

export interface Passo {
  acao: string;
  x: number;
  y: number;
  direcao: Direcao;
  pegouEstrela: boolean;
  bateu: boolean;
}

export interface Resultado {
  passos: Passo[];
  estrelasPegadas: number;
  estrelasTotal: number;
  batidas: number;
  venceu: boolean;
  pontos: number;
  blocosUsados: number;
}

export class ErroBlocos extends Error {}

const VETORES: Record<Direcao, [number, number]> = {
  norte: [0, -1],
  leste: [1, 0],
  sul: [0, 1],
  oeste: [-1, 0],
};
const ORDEM: Direcao[] = ["norte", "leste", "sul", "oeste"];
export const MAX_BLOCOS = 60;
export const MAX_PASSOS = 500;

export function contarBlocos(blocos: Bloco[]): number {
  let n = 0;
  for (const b of blocos) {
    n += 1;
    if (b.tipo === "repetir" || b.tipo === "se-parede") n += contarBlocos(b.blocos);
  }
  return n;
}

// validarPrograma confere a forma vinda de JSON e devolve Bloco[] tipado.
export function validarPrograma(dados: unknown): Bloco[] {
  if (!Array.isArray(dados)) throw new ErroBlocos("o programa precisa ser uma lista de blocos");
  const blocos = dados.map((b, i) => validarBloco(b, `bloco ${i + 1}`, 0));
  if (contarBlocos(blocos) > MAX_BLOCOS) {
    throw new ErroBlocos(`programa grande demais: no máximo ${MAX_BLOCOS} blocos`);
  }
  return blocos;
}

function validarBloco(dados: unknown, onde: string, profundidade: number): Bloco {
  if (profundidade > 4) throw new ErroBlocos(`${onde}: blocos dentro de blocos demais (máximo 4 níveis)`);
  if (typeof dados !== "object" || dados === null) throw new ErroBlocos(`${onde}: bloco inválido`);
  const b = dados as Record<string, unknown>;
  switch (b.tipo) {
    case "mover":
      return { tipo: "mover" };
    case "virar":
      if (b.lado !== "esquerda" && b.lado !== "direita") {
        throw new ErroBlocos(`${onde}: virar precisa de lado "esquerda" ou "direita"`);
      }
      return { tipo: "virar", lado: b.lado };
    case "repetir": {
      const vezes = b.vezes;
      if (typeof vezes !== "number" || !Number.isInteger(vezes) || vezes < 1 || vezes > 20) {
        throw new ErroBlocos(`${onde}: repetir precisa de vezes entre 1 e 20`);
      }
      if (!Array.isArray(b.blocos) || b.blocos.length === 0) {
        throw new ErroBlocos(`${onde}: repetir precisa de blocos dentro`);
      }
      return {
        tipo: "repetir",
        vezes,
        blocos: b.blocos.map((x, i) => validarBloco(x, `${onde}.${i + 1}`, profundidade + 1)),
      };
    }
    case "se-parede": {
      if (!Array.isArray(b.blocos) || b.blocos.length === 0) {
        throw new ErroBlocos(`${onde}: se-parede precisa de blocos dentro`);
      }
      return {
        tipo: "se-parede",
        blocos: b.blocos.map((x, i) => validarBloco(x, `${onde}.${i + 1}`, profundidade + 1)),
      };
    }
    default:
      throw new ErroBlocos(`${onde}: tipo de bloco desconhecido: ${String(b.tipo)}`);
  }
}

export function validarMundo(dados: unknown): Mundo {
  if (typeof dados !== "object" || dados === null) throw new ErroBlocos("mundo inválido");
  const m = dados as Record<string, unknown>;
  const largura = m.largura, altura = m.altura;
  if (typeof largura !== "number" || typeof altura !== "number" ||
      largura < 2 || largura > 16 || altura < 2 || altura > 16) {
    throw new ErroBlocos("o mundo precisa de largura e altura entre 2 e 16");
  }
  const pares = (v: unknown, nome: string): Array<[number, number]> => {
    if (!Array.isArray(v)) throw new ErroBlocos(`${nome} precisa ser uma lista de [x, y]`);
    return v.map((p) => {
      if (!Array.isArray(p) || p.length !== 2 ||
          typeof p[0] !== "number" || typeof p[1] !== "number") {
        throw new ErroBlocos(`${nome}: cada item é [x, y]`);
      }
      return [p[0], p[1]] as [number, number];
    });
  };
  const inicio = m.inicio as Record<string, unknown> | undefined;
  if (!inicio || typeof inicio.x !== "number" || typeof inicio.y !== "number" ||
      !ORDEM.includes(inicio.direcao as Direcao)) {
    throw new ErroBlocos("o mundo precisa de inicio {x, y, direcao}");
  }
  return {
    nome: typeof m.nome === "string" ? m.nome : "mundo sem nome",
    largura, altura,
    paredes: pares(m.paredes ?? [], "paredes"),
    estrelas: pares(m.estrelas ?? [], "estrelas"),
    inicio: { x: inicio.x, y: inicio.y, direcao: inicio.direcao as Direcao },
  };
}

// executar roda o programa no mundo e devolve o rastro passo a passo.
export function executar(programa: Bloco[], mundo: Mundo): Resultado {
  const paredes = new Set(mundo.paredes.map(([x, y]) => `${x},${y}`));
  const estrelas = new Set(mundo.estrelas.map(([x, y]) => `${x},${y}`));
  let { x, y, direcao } = mundo.inicio;
  const passos: Passo[] = [];
  let batidas = 0;
  let pegadas = 0;

  const paredeAFrente = (): boolean => {
    const [dx, dy] = VETORES[direcao];
    const nx = x + dx, ny = y + dy;
    return nx < 0 || ny < 0 || nx >= mundo.largura || ny >= mundo.altura ||
      paredes.has(`${nx},${ny}`);
  };
  const registrar = (acao: string, bateu: boolean): void => {
    const chave = `${x},${y}`;
    const pegou = estrelas.has(chave);
    if (pegou) { estrelas.delete(chave); pegadas++; }
    passos.push({ acao, x, y, direcao, pegouEstrela: pegou, bateu });
    if (passos.length > MAX_PASSOS) {
      throw new ErroBlocos(`programa longo demais: passou de ${MAX_PASSOS} passos`);
    }
  };

  const rodar = (blocos: Bloco[]): void => {
    for (const b of blocos) {
      if (b.tipo === "mover") {
        if (paredeAFrente()) {
          batidas++;
          registrar("bateu na parede", true);
        } else {
          const [dx, dy] = VETORES[direcao];
          x += dx; y += dy;
          registrar("mover", false);
        }
      } else if (b.tipo === "virar") {
        const i = ORDEM.indexOf(direcao);
        direcao = ORDEM[(i + (b.lado === "direita" ? 1 : 3)) % 4];
        registrar(`virar à ${b.lado}`, false);
      } else if (b.tipo === "repetir") {
        for (let v = 0; v < b.vezes; v++) rodar(b.blocos);
      } else if (b.tipo === "se-parede") {
        if (paredeAFrente()) rodar(b.blocos);
      }
    }
  };
  registrar("começo", false);
  rodar(programa);

  const venceu = pegadas === mundo.estrelas.length && mundo.estrelas.length > 0;
  const blocosUsados = contarBlocos(programa);
  const pontos = Math.max(0,
    pegadas * 100 + (venceu ? 200 : 0) - batidas * 25 - Math.max(0, blocosUsados - 8) * 5);
  return {
    passos,
    estrelasPegadas: pegadas,
    estrelasTotal: mundo.estrelas.length,
    batidas,
    venceu,
    pontos,
    blocosUsados,
  };
}

// Desafios prontos para brincar (também alimentam demo e gráfico).
export const DESAFIOS: Array<{ mundo: Mundo; programa: Bloco[]; dica: string }> = [
  {
    mundo: {
      nome: "Corredor das estrelas", largura: 8, altura: 5,
      paredes: [[3, 1], [3, 2], [3, 3]],
      estrelas: [[2, 2], [5, 2], [7, 2]],
      inicio: { x: 0, y: 2, direcao: "leste" },
    },
    programa: [
      { tipo: "repetir", vezes: 2, blocos: [{ tipo: "mover" }] },
      { tipo: "virar", lado: "esquerda" },
      { tipo: "repetir", vezes: 2, blocos: [{ tipo: "mover" }] },
      { tipo: "virar", lado: "direita" },
      { tipo: "repetir", vezes: 3, blocos: [{ tipo: "mover" }] },
      { tipo: "virar", lado: "direita" },
      { tipo: "repetir", vezes: 2, blocos: [{ tipo: "mover" }] },
      { tipo: "virar", lado: "esquerda" },
      { tipo: "repetir", vezes: 2, blocos: [{ tipo: "mover" }] },
    ],
    dica: "Desvie da parede pelo norte e volte para a fileira do meio.",
  },
  {
    mundo: {
      nome: "Escadinha", largura: 6, altura: 6,
      paredes: [[1, 3], [4, 4], [4, 0]],
      estrelas: [[2, 5], [2, 2], [5, 2]],
      inicio: { x: 0, y: 5, direcao: "leste" },
    },
    programa: [
      { tipo: "repetir", vezes: 2, blocos: [{ tipo: "mover" }] },
      { tipo: "virar", lado: "esquerda" },
      { tipo: "repetir", vezes: 3, blocos: [{ tipo: "mover" }] },
      { tipo: "virar", lado: "direita" },
      { tipo: "repetir", vezes: 3, blocos: [{ tipo: "mover" }] },
    ],
    dica: "Ande, suba e ande de novo: uma escada feita de blocos.",
  },
  {
    mundo: {
      nome: "Volta completa", largura: 7, altura: 7,
      paredes: [[3, 3]],
      estrelas: [[6, 0], [6, 6], [0, 6]],
      inicio: { x: 0, y: 0, direcao: "leste" },
    },
    programa: [
      {
        tipo: "repetir", vezes: 3, blocos: [
          { tipo: "repetir", vezes: 6, blocos: [{ tipo: "mover" }] },
          { tipo: "virar", lado: "direita" },
        ],
      },
    ],
    dica: "Um repetir dentro do outro desenha o quadrado inteiro.",
  },
];
