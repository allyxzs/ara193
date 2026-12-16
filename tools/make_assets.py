#!/usr/bin/env python3
"""Gera assets/print.png e assets/demo.gif (820x460) do ARA 193.

Cena: dashboard escuro, grade do desafio "Corredor das estrelas" à
esquerda e pilha de blocos coloridos de encaixe à direita. O GIF faz
o robozinho andar pelo caminho da solução, pegando as estrelas.
"""
import os

from PIL import Image, ImageDraw, ImageFont

RAIZ = os.path.join(os.path.dirname(__file__), "..")
LARG, ALT = 820, 460
FUNDO = (11, 16, 32)
VIDRO = (30, 41, 70)
BORDA = (100, 116, 139)
TEXTO = (248, 250, 252)
MUTED = (148, 163, 184)
AMBAR = (245, 158, 11)
CEU = (56, 189, 248)
LIMA = (163, 230, 53)
ROSA = (251, 113, 133)
ROXO = (167, 139, 250)
ESCURO = (20, 16, 10)

# Desafio 1: 8x5, parede em x=3 (y 1..3), estrelas (2,2) (5,2) (7,2)
PAREDES = {(3, 1), (3, 2), (3, 3)}
ESTRELAS = [(2, 2), (5, 2), (7, 2)]
CAMINHO = [(0, 2), (1, 2), (2, 2), (2, 1), (2, 0), (3, 0), (4, 0), (5, 0),
           (5, 1), (5, 2), (6, 2), (7, 2)]
BLOCOS = [
    ("repetir 2× [ mover ]", AMBAR),
    ("virar à esquerda", ROXO),
    ("repetir 2× [ mover ]", AMBAR),
    ("virar à direita", ROSA),
    ("repetir 3× [ mover ]", AMBAR),
    ("virar à direita", ROSA),
]


def fonte(tamanho, negrito=False):
    candidatos = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if negrito
        else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf" if negrito
        else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ]
    for c in candidatos:
        if os.path.exists(c):
            return ImageFont.truetype(c, tamanho)
    return ImageFont.load_default()


def cena(passo=len(CAMINHO) - 1):
    img = Image.new("RGB", (LARG, ALT), FUNDO)
    d = ImageDraw.Draw(img, "RGBA")
    d.ellipse([540, -260, 1060, 220], fill=(30, 58, 95, 150))
    d.ellipse([-220, 300, 220, 640], fill=(59, 42, 16, 130))
    x = 36
    for i, rotulo in enumerate(["Blocos", "Desafios", "Estrelas", "127.0.0.1:1930"]):
        larg = 26 + len(rotulo) * 8
        cor = AMBAR if i == 0 else VIDRO
        d.rounded_rectangle([x, 24, x + larg, 54], 15, fill=cor, outline=BORDA)
        d.text((x + larg / 2, 39), rotulo, font=fonte(14, i == 0),
               fill=ESCURO if i == 0 else TEXTO, anchor="mm")
        x += larg + 10
    d.text((36, 72), "ARA 193 · Programação para Crianças", font=fonte(30, True), fill=TEXTO)
    d.text((36, 112), "Encaixe os blocos e guie o robozinho até as estrelas",
           font=fonte(16), fill=MUTED)
    # grade do mundo
    gx, gy, casa = 36, 176, 56
    d.rounded_rectangle([gx - 12, gy - 12, gx + casa * 8 + 12, gy + casa * 5 + 12],
                        20, fill=(15, 23, 42), outline=BORDA, width=2)
    visitadas = set(CAMINHO[:passo + 1])
    pegadas = sum(1 for e in ESTRELAS if e in visitadas)
    for cy in range(5):
        for cx in range(8):
            x0, y0 = gx + cx * casa, gy + cy * casa
            cor = (30, 41, 70) if (cx, cy) in visitadas else (17, 24, 45)
            if (cx, cy) in PAREDES:
                cor = (51, 65, 85)
            d.rounded_rectangle([x0 + 3, y0 + 3, x0 + casa - 3, y0 + casa - 3], 12,
                                fill=cor, outline=(56, 189, 248) if (cx, cy) in visitadas else None)
            if (cx, cy) in ESTRELAS and (cx, cy) not in visitadas:
                d.text((x0 + casa / 2, y0 + casa / 2), "★", font=fonte(30, True),
                       fill=AMBAR, anchor="mm")
    rx, ry = CAMINHO[passo]
    x0, y0 = gx + rx * casa, gy + ry * casa
    d.rounded_rectangle([x0 + 5, y0 + 5, x0 + casa - 5, y0 + casa - 5], 14, fill=CEU)
    d.text((x0 + casa / 2, y0 + casa / 2), "➜", font=fonte(26, True),
           fill=(255, 255, 255), anchor="mm")
    # pilha de blocos
    bx = 540
    d.text((bx, 150), "Seu programa", font=fonte(17, True), fill=TEXTO)
    by = 182
    for rotulo, cor in BLOCOS:
        d.rounded_rectangle([bx + 14, by - 7, bx + 52, by + 4], 5, fill=cor)
        d.rounded_rectangle([bx, by, bx + 244, by + 36], 13, fill=cor)
        d.text((bx + 16, by + 18), rotulo, font=fonte(15, True), fill=ESCURO, anchor="lm")
        by += 44
    d.rounded_rectangle([36, 392, 210, 434], 21, fill=LIMA)
    d.text((123, 413), "▶ Rodar", font=fonte(17, True), fill=(12, 26, 5), anchor="mm")
    d.text((228, 413), f"estrelas {pegadas}/3 · 470 pontos", font=fonte(16),
           fill=MUTED, anchor="lm")
    return img


def main():
    os.makedirs(os.path.join(RAIZ, "assets"), exist_ok=True)
    cena().save(os.path.join(RAIZ, "assets", "print.png"))
    quadros = [cena(p) for p in (0, 2, 4, 6, 8, 9, 11, 11)]
    quadros[0].save(os.path.join(RAIZ, "assets", "demo.gif"), save_all=True,
                    append_images=quadros[1:], duration=420, loop=0)
    print("assets gerados: print.png, demo.gif")


if __name__ == "__main__":
    main()
