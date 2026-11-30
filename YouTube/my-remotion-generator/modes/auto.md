# Mode auto

Sous-fichier de `remotion-joriel`. Lire d'abord `SKILL.md`.

## Quand

Rien n'est enregistré. Qwen lit le script oral. Format 16:9. Pas de webcam.

## Étapes

1. `bash scripts/init-video.sh <slug>` (format 16:9, le défaut).
2. `SCENARIO.md` dans le dossier de la vidéo.
3. Écrire `script-oral.txt` : uniquement ce qui est dit. Retirer le markdown, les titres de chapitre, les balises du type `**[HOOK]**`.
4. `bash scripts/vocalize.sh <slug> --text script-oral.txt`
5. Storyboard sur `transcript.json`. En-tête : `**Mode** : auto`, `**Format** : 1920×1080 @ 30`, `**Webcam** : aucune`.
6. S'arrêter. Attendre le feu vert. Puis `references/remotion.md`.

## Propre à ce mode

- L'écart script oral / voix est faible, pas nul : Qwen peut avaler un mot. Les temps du storyboard viennent du transcript, pas du texte envoyé.
- Aucun `WebcamPip`. Le fond est le noir du `Frame`, ou un `Background` nommé dans le storyboard.
