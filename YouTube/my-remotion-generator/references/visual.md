# Langage visuel

Identique d'une vidéo à l'autre. Les objets changent, pas les couleurs ni le geste.

## Couleurs

| Jeton | Hex | Usage |
|---|---|---|
| fond | `#000000` | fond de toute scène sans image |
| bleu | `#5B9CF6` | fait, structure |
| vert | `#6FDC8C` | issue, accumulation |
| or | `#F0B429` | le chiffre qui compte |
| rouge | `#E5484D` | négation, alerte |
| blanc | `#F4F6F9` | texte |
| gris | `#9AA4B2` | secondaire, numéro de scène |

Voile sur une photo : 62 %. Noir pur réservé à `Punchline` et au fond sans image.

## Quel composant

| Intention | Composant | Props |
|---|---|---|
| Le cadre, le numéro de scène | `Frame` | `id?`, `children` |
| Le titre d'une scène | `Title` | `title`, `kicker?`, `subtitle?` |
| Un chiffre | `BigNumber` | `value`, `label?`, `tone?` |
| Deux camps | `Versus` | `left`, `right`, `leftTone?`, `rightTone?` |
| Trois à cinq points, pas plus | `Bullets` | `items`, `title?` |
| La phrase qui reste, seule | `Punchline` | `text`, `tone?` |
| Une image plein cadre | `Background` | `src`, `veil?` (0–1, défaut 0,62) |
| Le locuteur en coin | `WebcamPip` | `src`, `corner?` |

`tone` : `bleu`, `vert`, `or`, `rouge`, `blanc`. Défaut : or pour un chiffre, blanc pour le reste, rouge à gauche et vert à droite dans un `Versus`.

`corner` : `bas-droite` (défaut), `bas-gauche`, `haut-droite`, `haut-gauche`.

`Background` et `WebcamPip` prennent un `staticFile("…")` ou un chemin déjà résolu par le film. Le kit ne charge rien depuis le réseau.

En 9:16, `Frame` réserve le bas de l'écran (interface YouTube) et `Versus` s'empile. Ne pas compenser dans le film.
