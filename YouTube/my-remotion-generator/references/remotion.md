# Du storyboard au Remotion

On n'entre ici qu'après un accord explicite sur `storyboard.md`. Le storyboard n'est pas réécrit dans ce passage. S'il est ambigu, demander, ne pas deviner un écran.

## Où écrire

Dans `~/Content/remotion/<slug>/` :

| Fichier | Qui l'écrit |
|---|---|
| `src/Film.tsx` | l'agent, en remplaçant le brouillon |
| `src/Root.tsx` | déjà là. Ne changer que la durée si `calculateMetadata` ne suffit pas. |
| `kit/` de la skill | seulement pour un composant qui manque, et qui resservira |

`npm install` une fois, si `node_modules` n'est pas là. Puis `npm run dev` si l'utilisateur veut le studio. `npm run render` seulement s'il demande le mp4.

Le studio : `npm run dev` (composition = le slug). Le mp4 sort dans `out/<slug>.mp4`.

## Comment composer

`Film.tsx` importe depuis `./kit`. Il ne redéfinit pas de couleur, de typo, ni de mise en page.

- Un `Frame` par scène. `id` = l'identifiant de scène (`S01`), affiché en gris. C'est le repère de relecture, il reste.
- Une `<Sequence>` par ligne `À l'écran`. `from` = seconde × 30. `durationInFrames` = jusqu'à la ligne suivante, ou jusqu'à la fin de la scène.
- `<Audio src={staticFile("voix.wav")} />` du début à la fin. Une seule piste.
- Mode webcam : un `WebcamPip` de la frame 0 à la fin, `volume` déjà à 0 dans le composant. Coin lu dans l'en-tête. Le fichier est celui lié dans `public/` par `vocalize.sh --picture`.
- Modes auto et short : pas de `WebcamPip`, même si un fichier vidéo traîne.
- Les temps du storyboard font foi. On ne recale pas « à l'oreille ».

Un composant absent du kit : l'ajouter dans `kit/` de la skill (le lien `shared/kit` le rend disponible partout), l'exporter dans `kit/index.ts`, documenter une ligne dans `references/visual.md`, puis l'utiliser. Pas de JSX de style dans `Film.tsx` pour compenser.

## Ce qui ne s'affiche pas

Pas de chemin de fichier, pas de nom de composant, pas de « draft », pas de code couleur, pas le transcript en sous-titre. L'écran montre le résultat, pas la consigne.

## Contrôle

Avant de dire que c'est prêt : `npm run check` dans le dossier de la vidéo. Si le typecheck échoue, corriger. Ne pas lancer le rendu pour « voir ».
