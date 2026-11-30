# remotion-joriel

Skill `my-remotion-generator` : une vidéo Remotion à partir d'un scénario, en trois modes (auto, webcam, short). La voix et le transcript passent avant un storyboard modifiable à la main. Le Remotion est écrit ensuite, en composant un kit partagé.

## Installation

```bash
ln -s "$HOME/Code/prod-skills/YouTube/my-remotion-generator" "$HOME/.agents/skills/my-remotion-generator"
```

Les vidéos vivent dans `~/Content/remotion/<slug>/`. Le kit et les médias réutilisés vivent dans `~/Content/remotion/shared/`.

## Arborescence

| Chemin | Contenu |
|---|---|
| `SKILL.md` | routeur, ordre, règle d'arrêt |
| `modes/` | `auto.md`, `webcam.md`, `short.md` |
| `references/` | vocalisation, format du storyboard, prompt Remotion, langage visuel |
| `kit/` | composants Remotion partagés (source de vérité) |
| `template/` | projet Remotion minimal copié par `init-video.sh` |
| `scripts/init-video.sh` | crée ou réutilise un dossier de vidéo |
| `scripts/vocalize.sh` | Qwen cloné, ou extraction audio, puis transcript |
| `examples/storyboard.example.md` | un storyboard court, du format attendu |
