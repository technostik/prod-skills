# Storyboard

`storyboard.md`, à la racine du dossier de la vidéo. Écrit par l'agent, modifié par l'humain, lu ensuite comme une consigne. Ce n'est pas une spec à parser. Pas de registre, pas de codes `F01` / `R01`, pas d'identifiants GSAP.

L'agent le rend en entier, et s'arrête. Il ne lance pas le Remotion dans le même tour.

## Format

```markdown
# Cinq risques

**Mode** : auto
**Format** : 1920×1080 @ 30
**Voix** : voix.wav
**Durée** : 92s
**Webcam** : aucune

## S01 — Accroche (0:00.00–0:08.40)

Extrait : « L'intelligence artificielle présente cinq grands types de risques. »
Intention : poser le conflit, pas dérouler la liste.
À l'écran :
- 0:00.00 Title — « Cinq risques. Pas celui qu'on raconte. »
- 0:04.20 BigNumber — « 5 », label « risques »
```

| Champ | Règle |
|---|---|
| `**Mode**` | `auto`, `webcam` ou `short` |
| `**Format**` | `1920×1080 @ 30` ou, en short seulement, `1080×1920 @ 30` |
| `**Webcam**` | `aucune`, ou `coin bas-droite` (webcam). Un seul choix pour toute la vidéo. |
| `Extrait` | une phrase du transcript, pour se repérer. Pas une réplique à réécrire, pas un texte à afficher. |
| `Intention` | une ligne. Ce que l'écran doit faire sentir. |
| `À l'écran` | ce qui apparaît, à quelle seconde, avec le nom d'un composant du kit. |

Les secondes viennent de `transcript.json` (`words[].start`). Une ligne `À l'écran` = un composant = une apparition. Les noms valides : `Title`, `BigNumber`, `Versus`, `Bullets`, `Punchline`, `Background`. `Frame` enveloppe chaque scène, on ne le met pas dans la liste. `WebcamPip` ne se met pas dans la liste : en mode webcam il est là du début à la fin.

`Background` cite un fichier de `<slug>/public/` ou de `shared/media/`, déjà présent. S'il n'existe pas, le nommer et le laisser à produire ; ne pas inventer une URL.

## Comment l'écrire

Lire `SCENARIO.md`, `transcript.txt` et `transcript.json`. Lire `references/visual.md`. Rendre uniquement le markdown.

- Une scène par mouvement du propos, pas par phrase.
- L'écran ne recopie pas l'extrait. Il montre le chiffre, l'opposition, le mot qui reste.
- Peu d'éléments. Une apparition toutes les 3 à 8 secondes en 16:9. En short, toutes les 2 à 4 secondes sur les 30 premières secondes, la première à 0:00.00.
- Rester dans le kit. Si rien ne convient, le dire dans `Intention` en une ligne (« il faudra un composant X »), ne pas décrire un composant inventé comme s'il existait.
- Pas de musique, pas d'insert, pas de sous-titre, pas de consigne de code.

L'exemple complet du format est `examples/storyboard.example.md`.
