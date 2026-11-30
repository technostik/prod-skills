# Mode short

Sous-fichier de `remotion-joriel`. Lire d'abord `SKILL.md`.

## Quand

Une vidéo verticale. Remotion plein cadre. Pas de webcam, même si une prise existe : on n'en garde que la voix, et seulement si l'utilisateur choisit la voix extraite.

Deux sources de voix, exclusives :

| Source | Quand | Commande |
|---|---|---|
| **générée** | pas de prise, ou l'utilisateur le dit | `vocalize.sh <slug> --text script-oral.txt` |
| **extraite** | une prise dont on ne garde que le son | `vocalize.sh <slug> --video /chemin/prise.mkv` |

Sans `--picture`. Si la source n'est pas dite, la demander. Ne pas la déduire.

## Étapes

1. `bash scripts/init-video.sh <slug> --format 9:16`
2. Le texte à dire : `SCENARIO.md`, ou un transcript déjà écrit. Pour la voix générée, en tirer `script-oral.txt` (phrases dites, sans markdown).
3. Vocaliser selon le tableau.
4. Storyboard. En-tête : `**Mode** : short`, `**Format** : 1080×1920 @ 30`, `**Webcam** : aucune`.
5. S'arrêter. Après le feu vert, aucun `WebcamPip`.

## Rythme

Un short qui ne bouge pas dans les premières secondes n'est pas regardé. Dans le storyboard : un changement à 0:00, puis un changement toutes les 2 à 4 secondes pendant les 30 premières secondes. Au-delà de 180 s, le signaler dans la réponse, ne pas bloquer.

Les composants du kit s'adaptent au vertical (`Versus` s'empile, `Frame` laisse la zone basse de l'interface YouTube). On ne redessine pas un kit à part.
