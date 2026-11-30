# Mode webcam

Sous-fichier de `remotion-joriel`. Lire d'abord `SKILL.md`.

## Quand

Une seule prise est déjà tournée. Le locuteur a lu le scénario. Écart faible. Format 16:9.

Les visuels occupent l'écran. Le locuteur est incrusté en coin, tout du long, bas-droite par défaut. Pas d'autre état. S'il manque le fichier de la prise, le demander. On ne concatène pas plusieurs tronçons, on ne coupe pas les silences.

## Étapes

1. `bash scripts/init-video.sh <slug>`
2. `SCENARIO.md` s'il n'est pas déjà là. Il sert de fil, pas de texte à vocaliser.
3. `bash scripts/vocalize.sh <slug> --video /chemin/prise.mkv --picture /chemin/prise.mkv`
   - `--video` extrait `voix.wav` et transcrit.
   - `--picture` lie la prise dans `public/` (le film la joue en muet ; l'audio est `voix.wav`).
4. Storyboard sur le transcript mesuré. En-tête : `**Mode** : webcam`, `**Webcam** : coin bas-droite`.
5. S'arrêter. Après le feu vert, `WebcamPip` est une couche du début à la fin, pas une décision scène par scène.

## Propre à ce mode

- Une prise, un fichier. Pas de `concat-mkv`, pas de `clean-posthoc`, pas de détection de screencast.
- Le coin se change dans l'en-tête (`bas-gauche`, `haut-droite`, `haut-gauche`) si l'utilisateur le dit. Sinon bas-droite. Il ne change pas en cours de vidéo.
