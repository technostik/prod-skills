# Vocalisation

La voix clonée est déjà dans le profil fast-market de Johann (`~/.config/fast-market/profiles/joriel/sound/config.yaml`) :

- moteur à forcer : `qwen3` (le défaut du profil est Chatterbox, pas Qwen) ;
- `qwen3.clone` : `~/Vidéos/OBS/Joriel-voice-ref.mkv` ;
- `qwen3.ref_text` : le texte de cette référence.

On n'ajoute pas `--clone`, `--ref-text` ni `--voice`. Un `--voice` changerait l'empreinte et régénérerait une autre voix.

Tout passe par `scripts/vocalize.sh`. Ne pas réécrire ces commandes à la main.

```bash
# voix générée (auto, ou short généré)
bash scripts/vocalize.sh <slug> --text script-oral.txt

# voix extraite, image non utilisée (short extrait)
bash scripts/vocalize.sh <slug> --video /chemin/prise.mkv

# voix extraite + image en coin (webcam)
bash scripts/vocalize.sh <slug> --video /chemin/prise.mkv --picture /chemin/prise.mkv
```

Le script :

1. en génération, découpe le texte en blocs d'au plus 480 caractères (Qwen dégrade ou refuse un script entier) et appelle `sound speak -e qwen3 -L fr -o …` sur chaque bloc ;
2. concatène les blocs avec un silence de 0,2 s ;
3. en extraction, `ffmpeg` sort `voix.wav` (mono, 48 kHz) sans couper ;
4. transcrit avec la commande de l'ancienne skill :

```bash
video extract-transcript voix.wav -o transcript.json -f json,txt -l fr -m medium
```

Puis il lie `public/voix.wav` vers `../voix.wav`, pour que Remotion le serve via `staticFile`.

## Fichiers

| Fichier | Rôle |
|---|---|
| `script-oral.txt` | entrée TTS. Ce qui est dit, rien d'autre. |
| `voix.wav` | la voix du film. Une seule. |
| `transcript.json` | `{language, text, words:[{word,start,end}], segments:[…]}` |
| `transcript.txt` | le texte seul, une ligne par segment |

Le storyboard se cale sur `words[].start`, pas sur le scénario et pas sur une estimation.

## Limites

- La génération charge un modèle local. Un script de quelques minutes peut prendre longtemps. Lancer le script avec un timeout large, ne pas le relancer en parallèle.
- On ne coupe pas les silences. On ne concatène pas plusieurs prises.
- Si `sound` ou `video` manque sur le `PATH`, s'arrêter et le dire. Ne pas basculer sur Kokoro ni sur `npx hyperframes tts`.
