---
name: remotion-joriel
description: Build a Joriel Remotion video from a scenario. Three modes — auto (Qwen cloned voice, full-frame graphics), webcam (one take, speaker always in a corner, graphics full frame) or short (9:16, no webcam, voice either extracted from a take or generated with the Qwen clone). Order is fixed — scenario, voice, measured transcript, a human-editable storyboard, then stop. Remotion is written by the agent only after the storyboard is approved, by composing a shared kit. Projects live in ~/Content/remotion, one folder per video plus a shared asset directory. Use when the user asks for my-remotion-generator, a Remotion video, or a short made this way.
argument-hint: "<slug | scenario.md | prise.mkv>"
author: joriel
category: Video Creation
version: 0.1.0
---

# Remotion-joriel

Trois modes, un kit partagé. **Un seul mode par vidéo.** On ne mélange pas.

On part d'un scénario. La voix existe avant le storyboard. Le transcript mesuré porte les temps. Le storyboard est un guide que l'humain modifie. Le Remotion vient après, écrit par l'agent, jamais par un compilateur.

Ce n'est pas HyperFrames. Pas de `build.py`, pas de primitives GSAP, pas de schémas, pas de musique, pas de nettoyage des silences.

## Routeur

| Situation | Mode | Lire |
|---|---|---|
| Rien n'est enregistré. Qwen lit le texte. | **auto** | `modes/auto.md` |
| Une prise est déjà tournée. Le locuteur reste en coin, les visuels occupent l'écran. | **webcam** | `modes/webcam.md` |
| Vertical, sans webcam. Voix extraite d'une prise, ou générée. | **short** | `modes/short.md` |

Le format 9:16 n'existe que dans le mode short. Auto et webcam sont en 16:9.

S'il manque le mode, le demander. S'il manque le texte à dire, le demander. Un scénario ou un storyboard déjà fournis ne se réécrivent pas : on vérifie, on ne repart pas de zéro.

## Vocabulaire

- **Vidéo** : un sous-dossier de `~/Content/remotion/<slug>`. On le crée, ou on le réutilise s'il existe.
- **Partagé** : `~/Content/remotion/shared/`. Le kit (`shared/kit`, lien vers cette skill) et les médias réutilisés (`shared/media/`). Un visuel propre à une vidéo reste dans `<slug>/public/`.
- **Scénario** (`SCENARIO.md`) : le texte libre, l'argumentaire. Pas forcément ce qui est dit mot à mot.
- **Script oral** (`script-oral.txt`) : ce qui est envoyé au TTS. Phrases dites, sans markdown, sans balises de chapitre.
- **Voix** (`voix.wav`) : Qwen cloné, ou l'audio extrait d'une prise. Jamais les deux en même temps.
- **Transcript** : ce qui a été dit, mesuré. `transcript.json` (mots et temps) et `transcript.txt` (texte seul).
- **Storyboard** (`storyboard.md`) : la mise en scène, en français, datée sur le transcript. Guide humain. Seule consigne du Remotion.
- **Kit** : les composants Remotion réutilisés d'une vidéo à l'autre. Le code du film les compose. Il n'invente pas un style par vidéo.

## Principes

La composition illustre, le transcript explique. L'écran ne répète pas la phrase dite. Pas de sous-titres incrustés dans cette version.

Fond noir, typo grande, peu d'éléments, mouvement simple (arrivée, translation, zoom court). Les couleurs sont celles de `references/visual.md`. On ne les improvise pas.

En webcam, le locuteur est **toujours** en coin (bas-droite par défaut). Pas d'état plein écran, pas de mi-écran, pas de disparition. En auto et en short, pas de webcam.

Un visuel **générique et réutilisable** qui n'existe pas dans le kit s'ajoute au kit partagé (le dossier `kit/` de cette skill), puis le film l'importe via le lien `shared/kit`.

Un visuel **propre à une vidéo** (données métier, schémas spécifiques, diagrammes uniques) reste dans le dossier de la vidéo (ex: `src/components/` ou `src/kit/` local). Il n'entre pas dans le kit partagé. Jamais de composant à usage unique dans `Film.tsx`.

## Prérequis

| Variable | Rôle | Défaut |
|---|---|---|
| `SKILL_DIR` | cette skill | `~/.agents/skills/my-remotion-generator` |
| `RM_WORKDIR` | les vidéos | `~/Content/remotion` |

Dépendances : Node ≥ 22, FFmpeg, Python 3, `sound` et `video` (fast-market, sur le `PATH`). La voix clonée est déjà dans le profil fast-market (`qwen3.clone`, `qwen3.ref_text`). On ne repasse pas `--clone` ni `--voice`.

## Ordre

L'ordre est le même dans les trois modes. Le détail de la voix est dans le fichier du mode.

1. **Init** — `bash scripts/init-video.sh <slug> [--format 16:9|9:16]`. Crée ou réutilise `<slug>/`. Ne touche pas un projet Remotion étranger (un `package.json` sans `film.json`).
2. **Scénario** — `SCENARIO.md` dans le dossier de la vidéo, s'il n'y est pas déjà.
3. **Voix et transcript** — `references/vocalisation.md`, via `scripts/vocalize.sh`. Le storyboard ne s'écrit pas tant que `transcript.json` n'existe pas.
4. **Storyboard** — l'agent écrit `storyboard.md` en suivant `references/storyboard.md`. Puis il **s'arrête**.
5. **Feu vert** — l'humain modifie le storyboard. L'agent n'écrit pas `Film.tsx` avant un accord explicite (« go », « c'est bon », « génère »).
6. **Remotion** — `references/remotion.md`. Composer le kit. `npm install` dans le dossier de la vidéo s'il n'a pas encore `node_modules`. Studio sur demande. Le mp4 seulement si l'utilisateur le demande.

## Arrêt obligatoire

Après l'écriture de `storyboard.md`, la réponse donne le chemin du fichier et s'arrête. Pas de `Film.tsx`, pas de `npm install`, pas de studio, pas de rendu, dans ce tour-là.

## Contexte à lire

- Scénario → storyboard : `SCENARIO.md`, `transcript.txt`, `transcript.json` (les temps), `references/storyboard.md`, `references/visual.md`, le fichier du mode.
- Storyboard approuvé → Remotion : `storyboard.md`, `references/remotion.md`, `references/visual.md`, `kit/index.ts`.
