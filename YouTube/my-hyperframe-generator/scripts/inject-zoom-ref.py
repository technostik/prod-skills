#!/usr/bin/env python3
"""inject-zoom-ref.py — Zoom dynamique post-build sur une image `ref-shot` (référence PDF/page).

Quand une étape `kind: ref-shot` (souvent une page de PDF rendue en PNG, voir
references/embed-tweets-video.md §8.4) doit zoomer sur une zone précise puis
TENIR le zoom jusqu'à la fin du plan, ce script appende le tween GSAP manquant
au bon endroit dans la composition.

Pourquoi post-build : `ref-shot` n'a qu'un zoom générique 1->1.04 ; le build
réécrit compositions/, donc on injecte APRÈS build.py (et après inject-sfx.py).

Deux pièges que ce script gère (cf. §8.4) :
  1. PAS d'IIFE lisant window.__timelines ( plante : timeline pas encore créée).
     On appende directement à `tl`, en portée à la fin du <script>.
  2. On RETIRE le zoom générique (if (_img && !_mv.img) ... 1.04) qui écraserait
     le nôtre et provoquerait un retour brutal au dézoomé.
  3. transformOrigin en %% échappé (gabarit %).

Usage :
  python3 scripts/inject-zoom-ref.py \
    --composition compositions/i08.html \
    --img '#img-S08-1-1' \
    --origin '41% 72%' \
    --scale 3.0 --duration 2.6 --delay 3.0

  --composition  fichier composition (iNN.html)
  --img          sélecteur CSS de l'image (ex. '#img-S08-1-1')
  --origin       transformOrigin en % du cadre (centre de la zone à zoomer)
  --scale        facteur de zoom final (défaut 3.0)
  --duration     durée du zoom en s (défaut 2.6)
  --delay        délai avant zoom, relatif au début de l'étape (défaut 3.0)
  --step         id de section pour lire data-start (défaut : déduit de --img)

Le délai effectif = data-start de la section + --delay.
"""
import argparse, re, pathlib, sys

ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument("--composition", required=True)
ap.add_argument("--img", required=True, help="sélecteur CSS de l'image, ex. #img-S08-1-1")
ap.add_argument("--origin", default="50% 50%", help="transformOrigin en %% (centre de la zone)")
ap.add_argument("--scale", type=float, default=3.0)
ap.add_argument("--duration", type=float, default=2.6)
ap.add_argument("--delay", type=float, default=3.0, help="délai relatif au début de l'étape (s)")
ap.add_argument("--step", default=None, help="id de section (défaut : déduit de --img)")
a = ap.parse_args()

f = pathlib.Path(a.composition)
if not f.exists():
    sys.exit("introuvable : %s" % f)
html = f.read_text(encoding="utf-8")

# retire un ancien bloc injecté (idempotent)
html = re.sub(r"\n/\* ZOOM-DYN \*/.*?/\* FIN ZOOM-DYN \*/", "", html, flags=re.S)
# retire le zoom générique ref-shot/fond (1 -> 1.04) qui écraserait le nôtre
html = re.sub(r'\n\s*if \(_img && !_mv\.img\) tl\.fromTo\("#" \+ _img\.id[^\n]*\n', "\n", html)

# t0 : data-start de la section (relatif scène). On repère la section qui contient
# l'image demandée, sinon la 1re section, sinon 1re data-start.
t0 = None
img_id = a.img.lstrip("#")
# section contenant l'image
sec_m = re.search(
    r'<section[^>]*data-start="([0-9.]+)"[^>]*data-duration="[0-9.]+"[^>]*>'
    r'(?:(?!</section>).)*?' + re.escape(img_id) + r'(?:(?!</section>).)*?</section>',
    html, flags=re.S)
if sec_m:
    t0 = float(sec_m.group(1))
if t0 is None:
    m = re.search(r'data-start="([0-9.]+)"', html)
    t0 = float(m.group(1)) if m else 0.0

origin = a.origin  # passé tel quel via %s (pas de pré-échappement : c'est de la donnée, pas du gabarit)
block = """
/* ZOOM-DYN */
tl.fromTo('%s', { scale: 1, transformOrigin: '%s' },
  { scale: %s, duration: %s, ease: 'power2.inOut' }, %.2f);
/* FIN ZOOM-DYN */
""" % (a.img, origin, a.scale, a.duration, t0 + a.delay)

# cible : la variable timeline de la composition (window.__timelines["iNN"] = tl;)
m = re.search(r'window\.__timelines\["[^"]+"\]\s*=\s*tl;', html)
if not m:
    sys.exit("balise window.__timelines[...] = tl; introuvable dans %s" % f)
html = html[:m.start()] + block + "\n" + html[m.start():]
f.write_text(html, encoding="utf-8")
print("zoom injecté dans %s : %s scale 1->%s à t=%.2f (t0=%.2f + %.1fs)"
      % (f.name, a.img, a.scale, t0 + a.delay, t0, a.delay))