#!/usr/bin/env python3
"""Figures for the LI7862 week 12 deck, "Pragmatics in general": hand-drawn lines
(matplotlib's xkcd style), lettering in the deck's own fonts.

    python3 xkcd_figures.py            # writes xk-*.png beside this file

Needs matplotlib, fontTools and brotli (pip install fonttools brotli). The lettering
is New Computer Modern, read from the deck's web fonts in shared/fonts/newcm: NewCM
Sans for labels and NewCM italic for example sentences, as in the deck's SVG
figures. PNGs are saved at 200 dpi with a transparent ground. One unit in the
diagram figures is one inch, about 100 px on a slide.
"""
import os
import sys
import tempfile

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.font_manager import FontProperties
from matplotlib.patches import Circle, Ellipse, FancyArrowPatch, FancyBboxPatch, Polygon
from fontTools.ttLib import TTFont

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1] if len(sys.argv) > 1 else HERE
FONTDIR = os.path.join(HERE, "..", "..", "..", "shared", "fonts", "newcm")


def _font(name):
    """Unwrap one of the deck's WOFF2 files to an OTF that matplotlib can read."""
    out = os.path.join(tempfile.gettempdir(), name + ".otf")
    if not os.path.exists(out):
        f = TTFont(os.path.join(FONTDIR, name + ".woff2"))
        f.flavor = None
        f.save(out)
    return out


FONTS = {"sans": _font("NewCMSans10-Book"), "bold": _font("NewCMSans10-Bold"),
         "it": _font("NewCM10-BookItalic"), "serif": _font("NewCM10-Book")}


def fp(kind="sans", size=18):
    return FontProperties(fname=FONTS[kind], size=size)


LENS = "#734c7e"   # the deck's colour for the "Pragmatics in general" strand
INK = "#4a0e1a"    # module ink
GREY = "#7c8083"
PALE = "#efe8f1"
LW = 2.3

plt.xkcd(scale=1, length=100, randomness=2)
plt.rcParams.update({
    "path.effects": [],                    # no white halo round lines and text
    "text.color": INK, "axes.edgecolor": INK, "axes.labelcolor": INK,
    "xtick.color": INK, "ytick.color": INK, "lines.linewidth": LW,
})


def canvas(w, h):
    fig = plt.figure(figsize=(w, h))
    ax = fig.add_axes([0, 0, 1, 1])
    ax.set_xlim(0, w)
    ax.set_ylim(0, h)
    ax.axis("off")
    fig.canvas.draw()
    return fig, ax


def save(fig, name):
    fig.patch.set_visible(False)            # no ground: the slide shows through
    for a in fig.axes:
        a.patch.set_visible(False)
    fig.savefig(os.path.join(OUT, name + ".png"), transparent=True, dpi=200)
    plt.close(fig)


def box(ax, x0, y0, x1, y1, fc="none", ec=INK, lw=LW, ls="-", r=0.14, z=1):
    p = FancyBboxPatch((x0 + r, y0 + r), x1 - x0 - 2 * r, y1 - y0 - 2 * r,
                       boxstyle="round,pad=%s" % r, fc=fc, ec=ec, lw=lw, ls=ls, zorder=z)
    ax.add_patch(p)
    return p


def arrow(ax, p0, p1, rad=0.0, color=INK, lw=LW, ms=20, z=2):
    ax.add_patch(FancyArrowPatch(p0, p1, connectionstyle="arc3,rad=%s" % rad, arrowstyle="-|>",
                                 mutation_scale=ms, color=color, lw=lw, shrinkA=0, shrinkB=0, zorder=z))


def _w(ax, s, size, kind="sans"):
    """Width of s in data units."""
    t = ax.text(0, 0, s, fontproperties=fp(kind, size))
    bb = t.get_window_extent(ax.figure.canvas.get_renderer())
    inv = ax.transData.inverted()
    t.remove()
    return inv.transform((bb.x1, 0))[0] - inv.transform((bb.x0, 0))[0]


def txt(ax, x, y, s, size=18, color=INK, ha="center", z=5, f="sans"):
    """Text centred vertically on y. f: sans, bold (labels) or it (example sentences)."""
    ax.text(x, y, s, fontproperties=fp(f, size), color=color, ha=ha, va="center_baseline", zorder=z)


def head(ax, x, y, s, size=19, ha="left"):
    txt(ax, x, y, s, size=size, color=LENS, ha=ha, f="bold")


def stick(ax, x, y, h=1.9, color=INK, point=None, z=2):
    """A stick figure standing at (x, y), h tall; point=(px, py) makes one arm point there."""
    r = 0.15 * h
    ax.add_patch(Circle((x, y + h - r), r, fc="white", ec=color, lw=LW, zorder=z + 1))
    neck, hip = y + h - 2 * r, y + 0.40 * h
    kw = {"color": color, "lw": LW, "zorder": z}
    ax.plot([x, x], [neck, hip], **kw)
    ax.plot([x, x - 0.17 * h], [hip, y], **kw)
    ax.plot([x, x + 0.17 * h], [hip, y], **kw)
    sh = neck - 0.07 * h
    ax.plot([x, x - 0.19 * h], [sh, sh - 0.27 * h], **kw)
    if point:
        ax.plot([x, point[0]], [sh, point[1]], **kw)
    else:
        ax.plot([x, x + 0.19 * h], [sh, sh - 0.27 * h], **kw)
    return (x, y + h - r), r


# 1 ─ Bar-Hillel's pragmatic wastebasket ────────────────────────────────
def wastebasket():
    fig, ax = canvas(5.2, 5.5)
    ax.add_patch(Polygon([(1.45, 0.2), (3.75, 0.2), (4.2, 2.3), (1.0, 2.3)], closed=True, fc=PALE, ec=INK, lw=LW + 0.3))
    for t in (0.2, 0.4, 0.6, 0.8):
        ax.plot([1.45 + 2.3 * t, 1.0 + 3.2 * t], [0.2, 2.3], color=GREY, lw=1.3)
    box(ax, 1.45, 0.85, 3.75, 1.6, fc="white", ec=INK, lw=1.8, z=3)
    head(ax, 2.6, 1.22, "PRAGMATICS", size=19, ha="center")
    balls = [(1.3, 4.95, "presupposition", 2.3), (3.95, 5.0, "implicature", 1.9), (0.8, 3.95, "irony", 1.2),
             (2.6, 4.05, "deixis", 1.3), (4.35, 3.9, "metaphor", 1.55), (2.6, 2.95, "politeness", 1.75)]
    for x, y, s, w in balls:
        ax.add_patch(Ellipse((x, y), w, 0.66, fc="white", ec=INK, lw=LW))
        txt(ax, x, y, s, size=18)
    arrow(ax, (0.9, 3.55), (1.55, 2.5), rad=0.25, color=GREY, lw=1.8, ms=16)
    arrow(ax, (4.3, 3.5), (3.7, 2.5), rad=-0.25, color=GREY, lw=1.8, ms=16)
    save(fig, "xk-wastebasket")


# 2 ─ Two models of communication ───────────────────────────────────────
def codeinf():
    fig, ax = canvas(13, 3.9)
    lanes = [(2.25, "CODE MODEL", "Shannon & Weaver (1949)", ["a thought", "a signal", "the same|thought"], ["encode", "decode"], False),
             (0.3, "INFERENTIAL MODEL", "Grice (1957)", ["an intention", "evidence:|words, a point, a look", "a guess at|the intention"], ["shows", "infers"], True)]
    cols = [(3.55, 5.55), (6.75, 9.2), (10.4, 12.75)]
    for y, name, who, cells, verbs, hi in lanes:
        head(ax, 0.25, y + 0.9, name, size=20)
        txt(ax, 0.25, y + 0.45, who, size=17, color=GREY, ha="left")
        for i, ((x0, x1), s) in enumerate(zip(cols, cells)):
            if i == 1 and hi:
                x0, x1 = 6.35, 9.6
            box(ax, x0, y, x1, y + 1.35, fc=PALE if (i == 1 and hi) else "white", ec=LENS if (i == 1 and hi) else INK)
            lines = s.split("|")
            for j, ln in enumerate(lines):
                yy = y + 0.67 if len(lines) == 1 else y + 0.88 - 0.44 * j
                txt(ax, (x0 + x1) / 2, yy, ln, size=20)
        gaps = [(5.65, 6.25 if hi else 6.65), (9.7 if hi else 9.3, 10.3)]
        for (g0, g1), v in zip(gaps, verbs):
            arrow(ax, (g0, y + 0.55), (g1, y + 0.55), color=GREY, lw=2.2, ms=20)
            txt(ax, (g0 + g1) / 2, y + 0.95, v, size=17, color=GREY)
    save(fig, "xk-codeinf")


# 3 ─ Communicating without a code ──────────────────────────────────────
def pointing():
    fig, ax = canvas(5.4, 4.9)
    stick(ax, 0.9, 0.45, point=(1.85, 1.62))
    stick(ax, 4.6, 0.45)
    txt(ax, 0.9, 0.17, "A", size=18, color=GREY)
    txt(ax, 4.6, 0.17, "B", size=18, color=GREY)
    ax.plot([2.2, 3.5], [1.1, 1.1], color=INK, lw=LW)                               # table
    ax.plot([2.4, 2.4], [1.1, 0.45], color=INK, lw=LW)
    ax.plot([3.3, 3.3], [1.1, 0.45], color=INK, lw=LW)
    ax.plot([2.6, 2.68, 3.02, 3.1], [1.72, 1.12, 1.12, 1.72], color=INK, lw=LW)     # glass
    txt(ax, 2.85, 2.02, "an empty glass", size=16.5, color=GREY)
    ax.add_patch(Ellipse((3.1, 4.05), 3.9, 1.35, fc=PALE, ec=LENS, lw=LW, zorder=3))
    for cx, cy, r in [(4.55, 2.62, 0.07), (4.42, 2.88, 0.1), (4.2, 3.15, 0.14)]:
        ax.add_patch(Circle((cx, cy), r, fc=PALE, ec=LENS, lw=1.8, zorder=3))
    txt(ax, 3.1, 4.27, "She wants", size=21, color=INK, f="it")
    txt(ax, 3.1, 3.83, "another drink.", size=21, color=INK, f="it")
    save(fig, "xk-pointing")


# 4 ─ since: from an inference to an encoded meaning ────────────────────
def since():
    fig, ax = canvas(4.5, 4.2)
    stages = [(2.95, "AFTER", "the only meaning", "(25a)", "Old English"),
              (1.55, "AFTER, SO BECAUSE", "the cause is inferred", "(25b)", ""),
              (0.15, "AFTER OR BECAUSE", "the cause is a second meaning", "(25c)", "today")]
    for i, (y, gloss, note, tag, when) in enumerate(stages):
        box(ax, 0.15, y, 4.35, y + 1.1, fc=PALE if i == 2 else "white", ec=LENS if i == 2 else INK)
        txt(ax, 0.38, y + 0.86, when, size=15, color=GREY, ha="left")
        txt(ax, 4.12, y + 0.86, tag, size=15, color=GREY, ha="right")
        head(ax, 2.25, y + 0.58, gloss, size=18, ha="center")
        txt(ax, 2.25, y + 0.24, note, size=17.5)
        if i < 2:
            arrow(ax, (2.25, y - 0.02), (2.25, y - 0.29), color=GREY, lw=2.2, ms=20)
    save(fig, "xk-since")


# 5 ─ What each ingredient adds to one utterance ────────────────────────
def ingredients():
    fig, ax = canvas(13, 5.1)
    box(ax, 3.9, 2.15, 9.1, 3.05, fc=PALE, ec=LENS)
    txt(ax, 6.5, 2.6, "Some of the students passed.", size=27, f="it")
    head(ax, 0.25, 4.75, "GRAMMAR", size=21)
    txt(ax, 0.25, 4.27, "literal meaning: at least one passed", size=20, ha="left")
    txt(ax, 0.25, 3.87, "alternative: all passed", size=20, ha="left")
    arrow(ax, (3.2, 3.55), (4.8, 3.1), rad=0.2, color=GREY, lw=2)
    head(ax, 12.75, 4.75, "CONTEXT", size=21, ha="right")
    txt(ax, 12.75, 4.27, "which students are meant", size=20, ha="right")
    txt(ax, 12.75, 3.87, "the question being discussed", size=20, ha="right")
    arrow(ax, (9.8, 3.55), (8.2, 3.1), rad=-0.2, color=GREY, lw=2)
    head(ax, 0.25, 1.55, "REASONING ABOUT THE SPEAKER", size=21)
    txt(ax, 0.25, 1.07, "she would have said all", size=20, ha="left")
    txt(ax, 0.25, 0.67, "if she thought it was true", size=20, ha="left")
    arrow(ax, (5.75, 1.6), (5.4, 2.1), rad=-0.15, color=GREY, lw=2)
    head(ax, 12.75, 1.55, "PROBABILITY", size=21, ha="right")
    txt(ax, 12.75, 1.07, "how likely each situation is", size=20, ha="right")
    txt(ax, 12.75, 0.67, "all passed: 0.11", size=20, ha="right")
    arrow(ax, (10.3, 1.5), (7.9, 2.1), rad=-0.2, color=GREY, lw=2)
    arrow(ax, (6.5, 2.1), (6.5, 1.12), color=INK)
    head(ax, 6.5, 0.72, "not all of them passed", size=23, ha="center")
    save(fig, "xk-ingredients")


# 6 ─ Modules and central systems ───────────────────────────────────────
def modules():
    fig, ax = canvas(13, 4.1)
    box(ax, 0.25, 1.4, 8.1, 3.95)
    head(ax, 0.55, 3.52, "MODULES", size=20)
    txt(ax, 2.35, 3.52, "fast, mandatory, encapsulated", size=18, color=GREY, ha="left")
    for x0, x1, s_ in [(0.55, 2.0, "vision"), (2.2, 3.7, "hearing"), (3.9, 5.5, "language")]:
        box(ax, x0, 1.7, x1, 2.85, fc="white")
        txt(ax, (x0 + x1) / 2, 2.27, s_, size=20)
    box(ax, 5.7, 1.7, 7.8, 2.85, fc=PALE, ec=LENS, ls="--")
    txt(ax, 6.75, 2.27, "mind reading", size=20, color=LENS)
    box(ax, 9.0, 1.4, 12.75, 3.95)
    head(ax, 9.3, 3.52, "CENTRAL SYSTEMS", size=20)
    txt(ax, 9.3, 2.75, "beliefs, plans, reasoning", size=20, ha="left")
    txt(ax, 9.3, 2.2, "slow, can use anything", size=18, color=GREY, ha="left")
    txt(ax, 9.3, 1.83, "a person knows", size=18, color=GREY, ha="left")
    arrow(ax, (8.15, 2.6), (8.95, 2.6), color=GREY, lw=2)
    txt(ax, 0.3, 0.68, "where pragmatic", size=18, color=GREY, ha="left")
    txt(ax, 0.3, 0.32, "inference happens:", size=18, color=GREY, ha="left")
    for x, s_, tip in [(4.35, "Grammaticalism", (4.7, 1.62)), (7.25, "Relevance Theory", (6.75, 1.62)),
                       (10.9, "Fodor", (10.9, 1.32))]:
        txt(ax, x, 0.42, s_, size=19)
        arrow(ax, (x, 0.75), tip, color=INK, lw=2, ms=18)
    save(fig, "xk-modules")


# 7 ─ Context as input and output ───────────────────────────────────────
def context():
    fig, ax = canvas(5.4, 5.3)
    box(ax, 0.25, 2.95, 5.15, 5.15, fc=PALE, ec=LENS)
    head(ax, 2.7, 4.72, "CONTEXT", size=20, ha="center")
    txt(ax, 2.7, 4.2, "speaker, place, time", size=19)
    txt(ax, 2.7, 3.8, "common ground", size=19)
    txt(ax, 2.7, 3.4, "question under discussion", size=19)
    box(ax, 1.2, 0.2, 4.2, 1.25)
    head(ax, 2.7, 0.72, "UTTERANCE", size=20, ha="center")
    arrow(ax, (1.1, 2.9), (1.55, 1.3), rad=0.35)
    arrow(ax, (3.85, 1.3), (4.3, 2.9), rad=0.35)
    txt(ax, 1.55, 2.3, "interprets", size=19, ha="left")
    txt(ax, 3.85, 1.9, "changes", size=19, ha="right")
    save(fig, "xk-context")


# 8 ─ Mind reading: the garage ──────────────────────────────────────────
def _say(ax, x0, y0, x1, y1, tip, lines, size, z):
    """A speech bubble with its tail running to tip."""
    ym = (y0 + y1) / 2
    k = min(1.0, size / 20)
    if tip[1] > y1:                                   # the speaker's head is above the bubble
        base = [(x0 + 0.15, y1 - 0.08), tip, (x0 + 0.15 + 0.4 * k, y1 - 0.08)]
    else:
        side = x0 if tip[0] < x0 else x1
        d = 0.1 if tip[0] < x0 else -0.1
        base = [(side + d, ym - 0.1 * k), tip, (side + d, ym + 0.12 * k)]
    ax.add_patch(Polygon(base, closed=True, fc="white", ec=INK, lw=1.8, zorder=z))
    box(ax, x0, y0, x1, y1, fc="white", lw=1.8 if size < 18 else LW, r=0.1, z=z + 1)
    for i, ln in enumerate(lines):
        yy = ym if len(lines) == 1 else ym + (0.5 - i) * 0.46 * size / 20
        txt(ax, (x0 + x1) / 2, yy, ln, size=size, f="it", z=z + 2)


def _scene(ax, bx, ax_, y, h, say, think, size, z, fc):
    """B says the sentence and A comes to think that the garage is open. say and think are boxes."""
    stick(ax, bx, y, h=h, z=z)
    stick(ax, ax_, y, h=h, z=z)
    lab = max(12, size - 1)
    txt(ax, bx - 0.24 * h - 0.08, y + 0.93 * h, "B", size=lab, color=GREY, z=z + 2)
    txt(ax, ax_ + 0.24 * h + 0.08, y + 0.93 * h, "A", size=lab, color=GREY, z=z + 2)
    _say(ax, say[0], say[1], say[2], say[3], (bx + 0.19 * h, y + 0.83 * h), ["There is a garage ..."], size, z)
    cx, cy, w, hh = think
    for k, r in enumerate((0.035, 0.05)):
        t = (k + 1) / 3
        ax.add_patch(Circle((ax_ + (cx + w * 0.38 - ax_) * t, y + h + (cy - hh * 0.3 - y - h) * t), r * h / 0.8,
                            fc=fc, ec=LENS, lw=1.4, zorder=z))
    ax.add_patch(Ellipse((cx, cy), w, hh, fc=fc, ec=LENS, lw=1.8, zorder=z))
    txt(ax, cx, cy, "the garage is open", size=size + 1, f="it", z=z + 2)


def mindreading():
    """Grice's analysis of (26). B, speaking, pictures the exchange: I say it, and A comes to think
    that the garage is open. A, hearing, pictures B picturing that exchange: one level deeper."""
    fig, ax = canvas(13, 6.3)
    txt(ax, 0.1, 6.05, "(26)", size=18, color=GREY, ha="left")
    # the two people and what they say
    stick(ax, 0.7, 0.35, h=1.7)
    stick(ax, 12.3, 0.35, h=1.7)
    txt(ax, 0.7, 0.12, "A", size=19, color=GREY)
    txt(ax, 12.3, 0.12, "B", size=19, color=GREY)
    _say(ax, 1.45, 0.95, 4.75, 1.8, (1.02, 1.72), ["I am out of petrol."], 21, 2)
    _say(ax, 8.15, 0.7, 11.55, 1.95, (11.98, 1.72), ["There is a garage", "round the corner."], 21, 2)
    # B, the speaker: I say it, and A thinks that the garage is open
    for cx, cy, r in [(12.3, 2.27, 0.06), (12.22, 2.58, 0.09), (12.08, 2.95, 0.12)]:
        ax.add_patch(Circle((cx, cy), r, fc=PALE, ec=LENS, lw=1.8, zorder=2))
    ax.add_patch(Ellipse((10.2, 4.35), 5.1, 2.8, fc=PALE, ec=LENS, lw=LW, zorder=2))
    _scene(ax, 8.55, 11.95, 3.6, 1.0, (9.02, 4.12, 11.02, 4.6), (10.4, 5.12, 2.7, 0.78), 14, 3, "white")
    # A, the hearer: B says it, picturing that exchange
    for cx, cy, r in [(0.72, 2.25, 0.06), (0.8, 2.52, 0.09), (0.93, 2.85, 0.12)]:
        ax.add_patch(Circle((cx, cy), r, fc=PALE, ec=LENS, lw=1.8, zorder=2))
    ax.add_patch(Ellipse((3.8, 4.25), 7.2, 3.75, fc=PALE, ec=LENS, lw=LW, zorder=2))
    stick(ax, 1.3, 3.25, h=1.25, z=3)
    txt(ax, 0.92, 4.42, "B", size=15, color=GREY, z=5)
    _say(ax, 1.8, 2.72, 4.0, 3.24, (1.5, 4.12), ["There is a garage ..."], 14, 3)
    for cx, cy, r in [(1.58, 4.6, 0.045), (1.8, 4.7, 0.065)]:
        ax.add_patch(Circle((cx, cy), r, fc="white", ec=LENS, lw=1.6, zorder=3))
    ax.add_patch(Ellipse((4.55, 4.62), 4.95, 2.3, fc="white", ec=LENS, lw=LW, zorder=3))
    _scene(ax, 3.0, 6.25, 4.02, 0.8, (3.4, 4.42, 5.2, 4.86), (4.85, 5.27, 2.35, 0.62), 12.5, 5, PALE)
    save(fig, "xk-mindreading")


# 9 ─ Four orders of intentionality in Grice's analysis ─────────────────
def recursion():
    labels = ["B intends", "A to recognise that", "B intends", "A to believe that"]
    size, pad, gap, step = 23, 0.3, 0.26, 0.22
    y0, y1 = 0.12, 3.0
    fig, ax = canvas(13, 3.12)
    widths = [_w(ax, s, size, "it") for s in labels]
    core = _w(ax, "the garage is open", size, "it")
    total = sum(pad + w + gap for w in widths) + pad + core + pad + 0.22 * 4
    plt.close(fig)
    fig, ax = canvas(total + 0.3, 3.12)        # the canvas is cut to fit the boxes
    x = 0.15
    edges = []
    for i, (s, w) in enumerate(zip(labels, widths)):
        edges.append((x, y0 + step * i, y1 - step * i))
        txt(ax, x + pad, 1.56, s, size=size, ha="left", f="it")
        txt(ax, x + pad, y1 - step * i - 0.36, "order %d" % (4 - i), size=16, color=GREY, ha="left")
        x += pad + w + gap
    xr = x + pad + core + pad
    box(ax, x, y0 + 0.9, xr, y1 - 0.9, fc=PALE, ec=LENS)
    txt(ax, x + pad, 1.56, "the garage is open", size=size, ha="left", f="it")
    for i, (bx0, by0, by1) in enumerate(edges):
        box(ax, bx0, by0, xr + 0.22 * (4 - i), by1)
    save(fig, "xk-recursion")


if __name__ == "__main__":
    wastebasket()
    codeinf()
    pointing()
    since()
    ingredients()
    modules()
    context()
    mindreading()
    recursion()
