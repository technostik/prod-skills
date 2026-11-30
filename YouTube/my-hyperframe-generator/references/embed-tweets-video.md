# Embed tweets & vidéos externes (X, YouTube) — acquis testés 2026-10-15/16

Exemple vivant : un test de l'auteur, non fourni (4 scènes, 87 s :
carte + image, long tweet + scroll, extrait vidéo X, extrait YouTube).

## 0. Règle mère

**Rien depuis le réseau au rendu.** Jamais d'iframe ni de script externe
(X `widgets.js`, embed YouTube) : ils restent noirs dans la vidéo. Toujours
rapatrier les médias en local dans `assets/` et **recréer la carte** (style
Joriel : fond `#0d1117`, bordure `--bleu`, texte `--blanc`, surlignage `--or`).
Texte du post recopié mot à mot + URL source en légende.

## 1. Images jointes (X : `pbs.twimg.com`)

```bash
curl -sL -o assets/<nom>.jpg "https://pbs.twimg.com/media/<id>?format=jpg&name=large"
```

- Affichage **entier** : `object-fit: contain` (+ `max-height` en vh), jamais
  `cover` (croppe : on ne voyait que le haut de l'image).
- Layout : 2 colonnes texte + image (paysage) ; colonne unique centrée étroite
  si portrait. Réduire le corps à ~3.2 vh pour l'équilibre.

## 2. Vidéos (X `amplify`, YouTube) — découpe + audio OBLIGATOIRE

```bash
# secondes ABSOLUES du post d'origine (ex. 22:31 → 1351)
yt-dlp --no-playlist --download-sections "*<start>-<end>" --force-keyframes-at-cuts \
  -f "bv*[ext=mp4]+ba[ext=m4a]/bv*+ba/b" --merge-output-format mp4 \
  -o "assets/<nom>.mp4" "<url>"
# 1080p suffit largement (downscale si 4K) :
ffmpeg -y -i assets/<nom>.mp4 -map 0:v:0 -map 0:a:0 -vf scale=1920:1080 \
  -c:v libx264 -preset fast -crf 20 -c:a aac assets/<nom>.mp4
```

- ⚠️ `-f mp4` seul prend souvent un flux **vidéo sans audio** (vécu : mp4
  muet, « que l'image »). Le format `bv+ba` ci-dessus + `-map` explicites
  au downscale sont obligatoires.
- Vérifier à chaque fois :
  `ffprobe -show_streams` (streams `h264` + `aac` présents) +
  `ffmpeg -af ebur128` (voix ≈ −29 LUFS = audible, pas de silence).
- Preuve pipeline : un mini-rendu 10 s doit sortir avec piste `aac`
  non silencieuse avant d'intégrer au scénario.

## 3. Câblage HyperFrames

```html
<video id="vid" class="tvid clip" src="assets/<nom>.mp4" playsinline
  data-has-audio="true" data-start="<t>" data-duration="<d>"
  data-track-index="0" data-volume="1"></video>
```

- Son de la vidéo **sur le `<video>`** (`data-has-audio`, pas `muted`).
  `<audio>` séparé uniquement pour musique/voix off.
- Jamais de `play()` / `pause()` / `seek` en code (le framework possède
  la lecture). Timing sur le media, **jamais** sur un wrapper qui porte
  aussi `data-start` (erreur `video_nested_in_timed_element` réelle).
- Ne jamais animer les dimensions du media ; animer un wrapper non timé.

## 4. Preview : le son exige une lecture continue

Politique autoplay des navigateurs : pas de son sans geste (cliquer Play,
vérifier non-muté). Le scrub de timeline est muet par nature — « pas de
son que l'image » en scrub ne prouve rien ; seul un rendu (même draft
partiel) prouve l'audio.

## 5. Tweets longs : extrait + scroll

Le texte intégral est illisible en 3 s → **extrait seul**, légende qui
le dit (« extrait seul : le texte intégral est illisible en 3 s »).
Scroll : `.viewport` hauteur fixe + `overflow:hidden` + tween GSAP `y`
en `vh` + `data-layout-allow-overflow` sur le contenu (overflow intentionnel,
sinon info `container_overflow` au `check`). Surlignage `--or` **après**
la fin du scroll. Offset calibré par snapshots (ex. `-8vh`).

## 6. ⚠️ Bug GSAP avéré : pulse `scale` sur `<span>` inline + ancêtre transformé

`tl.fromTo("span", {scale:1}, {scale:1.06, yoyo…})` avec `immediateRender`
quand un **ancêtre porte lui aussi un transform GSAP** (ex. scroll `y`) →
texte du span **invisible en capture** jusqu'au prochain repaint (prouvé
par snapshots : invisible à t=3.2 s, visible après fin du pulse).
Règle : sur span inline dans sous-arbre transformé → **surlignage couleur
seule, sans pulse**. Pulse réservé aux éléments block ou sans ancêtre
transformé.

## 7. Vérification (inchangée, rappel)

`check` vert (layout + contraste AA) → snapshots aux temps-clés
(carte, mi-scroll, highlight, début/fin vidéo) → `preview --background`
(HTTP 200, reload auto) → `render` draft **sur feu vert utilisateur
uniquement**.

## 8. Références web (pages d'articles, rapports) — acquis 2026-10-27

Pour afficher une source web dans une composition (page d'article, rapport,
documentation), **deux méthodes**, choisies selon l'accessibilité de la
page :

### 8.1 Screenshot local (préféré quand la page est accessible)

```bash
google-chrome --headless=new --disable-gpu --window-size=1920,1080 \
  --virtual-time-budget=8000 --user-agent="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36" \
  --screenshot=assets/references/Rxx-<slug>.png "<url>"
```

- Vérifier que le fichier fait > 50 Ko (sinon page bloquée / paywall /
  anti-bot → basculer sur 8.2).
- Affichage : `<img class="ref-shot" id="ref-…" src="assets/references/Rxx-<slug>.png" alt="…">`
  en plein écran (`position:absolute; inset:0; object-fit:cover`), avec un
  zoom léger GSAP (`scale: 1 → 1.03/1.04` sur la durée du clip).
- Pas de webcam incrustée sur ces steps (`data-cam="off"`, pas de
  `cam-frame`).

### 8.2 Card stylisée (fallback pour pages paywallées ou bloquées)

Reproduire le contenu réel dans une card plein écran (fond `#0d1117`,
bordure `--bleu`, texte `--blanc`, surlignage `--or`), sans réseau :

```html
<div class="ref-card" id="ref-…">
  <div class="ref-source">Source · Date</div>
  <div class="ref-author">Auteur</div>
  <div class="ref-title">Titre de l'article</div>
  <div class="ref-quote">« <span class="hl">citation clé</span> »</div>
  <div class="ref-url">domaine.com/…/slug</div>
</div>
```

- Animation : entrée opacity/y + scale 0.97→1 (0.5 s), surlignage couleur
  seul sur `.hl` (pas de pulse scale sur span inline — cf. §6), puis zoom
  léger `scale: 1 → 1.03` sur la durée du clip.

### 8.3 Règles communes

- `data-cam="off"` sur ces steps, pas de `cam-frame`.
- Pas de réseau au rendu : screenshot téléchargé localement ou card
  stylisée uniquement.
- Le scénario doit indiquer pour chaque référence si elle est accessible
  (screenshot) ou paywallée/bloquée (card).

### 8.4 PDF (page + surlignage + zoom dynamique) — acquis 2026-11-26

Quand la source est un **PDF** (article, paper) et qu'on veut montrer une
page précise avec un **surlignage** d'une phrase et un **zoom dynamique** qui
se resserre dessus puis **tient** jusqu'à la fin du plan :

**1. Rendre la page en image (local, rien au rendu réseau)**
```bash
curl -sL "<pdf-url>" -o /tmp/paper.pdf -H "User-Agent: Mozilla/5.0"
pdftoppm -png -f <N> -l <N> -r 200 /tmp/paper.pdf /tmp/page   # page N -> /tmp/page-01.png
```

**2. Localiser la phrase (coordonnées PDF → pixels)**
Pas besoin d'OCR : `pypdf` donne la position de chaque ligne. La page PDF a un
repère (x depuis la gauche, y **depuis le bas**) ; l'image rendue a y depuis le
haut. Conversion : `px = x * W_img/W_pdf`, `py = (H_pdf - y) * H_img/H_pdf`.
```python
from pypdf import PdfReader
pg = PdfReader("paper.pdf").pages[N-1]
W,H = float(pg.mediabox.width), float(pg.mediabox.height)
def visitor(text, cm, tm, font, size):
    if text.strip(): print(round(tm[5],1), round(tm[4],1), repr(text))  # y, x
pg.extract_text(visitor_text=visitor)   # repérer la/les ligne(s) de la phrase
```

**3. Surligner (PNG édité, semi-transparent)**
```python
from PIL import Image, ImageDraw
im = Image.open("page-01.png").convert("RGBA"); W,H = im.size
sx, sy = W/612.0, H/792.0                  # 612x792 = page PDF US Letter
L,R = int(x0*sx), int(x1*sx)
T,B = int((H_pdf-ytop)*sy), int((H_pdf-ybot)*sy)
ov = Image.new("RGBA", im.size, (0,0,0,0)); ImageDraw.Draw(ov).rectangle([L,T,R,B], fill=(255,235,0,90))
Image.alpha_composite(im, ov).convert("RGB").save("assets/references/Rxx-page.png")
```

**4. Étape `ref-shot` + `motion: sobre` dans le storyboard**
```markdown
- `S08.1#1` · cue « étude récente » t=635.28 → **Titre**
  - kind: ref-shot
  - ref: Rxx
  - motion: sobre      # NEUTRALISE le drift/zoom aléatoire de motion.js sur l'image
  - camera: pip
```
`motion: sobre` est **obligatoire** : sinon le handler image de `motion.js`
(`10-entree.js`, variantes `in/out/panL/panR`) anime l'image en parallèle et
entre en conflit avec le zoom injecté.

**5. Injecter le zoom dynamique (post-build, `scripts/inject-zoom.py`)**
Le `ref-shot` n'a pas de zoom animé natif (juste 1→1.04). Pour un vrai zoom
qui **tient** jusqu'à la fin, on appende un tween à `tl` **après** le build.
Deux pièges **essentiels** :
- **Ne pas** mettre le code dans une IIFE qui lit `window.__timelines[...]`
  : à l'exécution le timeline n'existe pas encore → `TypeError: Cannot read
  properties of undefined (reading 'fromTo')`, la composition **plante** (écran
  noir). Appender directement à `tl`, déjà en portée à la fin du `<script>`.
- **Retirer** la ligne de zoom générique du gabarit
  (`if (_img && !_mv.img) tl.fromTo("#"+_img.id, {scale:1}...1.04...)`) :
  sinon elle écrase le zoom et provoque un **retour brutal** au dézoomé.
- `transformOrigin` en `%` **doit être échappé** (`%%`) dans un gabarit Python
  qui utilise `%` de formatage.

```python
# extrait t0 (data-start relatif scène) depuis compositions/iNN.html, puis :
zoom = """
/* ZOOM-DYN */
tl.fromTo('#img-<SLUG>', { scale: 1, transformOrigin: '41%% 72%%' },
  { scale: 3.0, duration: 2.6, ease: 'power2.inOut' }, %.2f);   # t0 + 3.0
/* FIN ZOOM-DYN */
""" % (t0 + 3.0)
html = html.replace('window.__timelines["iNN"] = tl;', zoom + '\nwindow.__timelines["iNN"] = tl;')
```
- `transformOrigin` = **centre de la phrase** en % du cadre 1920×1080 (ici
  ~41 % / 72 %, bas-gauche). Recalculer selon la position réelle.
- Le `fromTo` **ne revient pas** en arrière : le zoom tient jusqu'à la fin.
- Délai de lecture avant zoom : **~3 s** (2 s insuffisant à l'usage).
- Ordre post-build : `build.py` → `inject-sfx.py` → `inject-zoom.py`
  (le build réécrit `compositions/`, donc réinjecter après chaque build).

Un helper générique est fourni : `scripts/inject-zoom-ref.py` (voir son en-tête).
