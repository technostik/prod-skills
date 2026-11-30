#!/usr/bin/env bash
# Voix Qwen clonée, ou audio extrait d'une prise, puis transcript json + txt.
set -euo pipefail

RM_WORKDIR="${RM_WORKDIR:-$HOME/Content/remotion}"
LIMIT=480
PAUSE=0.2

usage() {
  echo "usage: vocalize.sh <slug> (--text FILE | --video FILE) [--picture FILE] [--language fr] [--model medium]" >&2
  exit 2
}

slug=""
text=""
video=""
picture=""
language="fr"
model="medium"

while [[ $# -gt 0 ]]; do
  case "$1" in
    --text) text="${2:-}"; shift 2 ;;
    --video) video="${2:-}"; shift 2 ;;
    --picture) picture="${2:-}"; shift 2 ;;
    --language) language="${2:-}"; shift 2 ;;
    --model) model="${2:-}"; shift 2 ;;
    -h|--help) usage ;;
    *)
      [[ -z "$slug" ]] || usage
      slug="$1"
      shift
      ;;
  esac
done

[[ -n "$slug" ]] || usage
if [[ -n "$text" && -n "$video" ]]; then
  echo "un seul de --text ou --video" >&2
  exit 2
fi
if [[ -z "$text" && -z "$video" ]]; then
  usage
fi

command -v ffmpeg >/dev/null || { echo "ffmpeg manquant" >&2; exit 1; }
command -v ffprobe >/dev/null || { echo "ffprobe manquant" >&2; exit 1; }
command -v video >/dev/null || { echo "video (fast-market) manquant sur le PATH" >&2; exit 1; }

dir="$RM_WORKDIR/$slug"
[[ -d "$dir" ]] || { echo "dossier introuvable : $dir (lancer init-video.sh)" >&2; exit 1; }
mkdir -p "$dir/public"
[[ -n "$text" && ! -f "$text" && -f "$dir/$text" ]] && text="$dir/$text"
[[ -n "$video" && ! -f "$video" && -f "$dir/$video" ]] && video="$dir/$video"
[[ -n "$picture" && ! -f "$picture" && -f "$dir/$picture" ]] && picture="$dir/$picture"

wav="$dir/voix.wav"

if [[ -n "$video" ]]; then
  [[ -f "$video" ]] || { echo "prise introuvable : $video" >&2; exit 1; }
  ffmpeg -y -i "$video" -vn -ac 1 -ar 48000 "$wav"
else
  command -v sound >/dev/null || { echo "sound (fast-market) manquant sur le PATH" >&2; exit 1; }
  [[ -f "$text" ]] || { echo "texte introuvable : $text" >&2; exit 1; }
  tmp="$(mktemp -d)"
  trap 'rm -rf "$tmp"' EXIT
  python3 - "$text" "$tmp" "$LIMIT" <<'PY'
import pathlib, re, sys
src, out, limit = sys.argv[1], pathlib.Path(sys.argv[2]), int(sys.argv[3])
raw = pathlib.Path(src).read_text(encoding="utf-8").strip()
paras = [p.strip() for p in re.split(r"\n\s*\n", raw) if p.strip()]
pieces = []
for para in paras:
    sentences = re.split(r"(?<=[.!?…])\s+", " ".join(para.split()))
    buf = ""
    for sentence in sentences:
        if not sentence:
            continue
        trial = (buf + " " + sentence).strip() if buf else sentence
        if len(trial) <= limit:
            buf = trial
            continue
        if buf:
            pieces.append(buf)
        if len(sentence) <= limit:
            buf = sentence
            continue
        buf = ""
        cur = ""
        for word in sentence.split():
            nxt = (cur + " " + word).strip()
            if len(nxt) > limit and cur:
                pieces.append(cur)
                cur = word
            else:
                cur = nxt
        buf = cur
    if buf:
        pieces.append(buf)
if not pieces:
    sys.exit("texte vide")
for i, piece in enumerate(pieces):
    (out / f"chunk-{i:03d}.txt").write_text(piece + "\n", encoding="utf-8")
print(len(pieces))
PY
  mapfile -t chunks < <(find "$tmp" -name 'chunk-*.txt' | sort)
  [[ ${#chunks[@]} -gt 0 ]] || { echo "découpe vide" >&2; exit 1; }
  echo "qwen3 : ${#chunks[@]} bloc(s), voix du profil (pas de --clone)"
  n=0
  for chunk in "${chunks[@]}"; do
    sound speak -e qwen3 -L "$language" -f "$chunk" -o "$tmp/part-$(printf '%03d' "$n").wav"
    n=$((n + 1))
  done
  if [[ "$n" -eq 1 ]]; then
    cp "$tmp/part-000.wav" "$wav"
  else
    first="$tmp/part-000.wav"
    sr="$(ffprobe -v error -select_streams a:0 -show_entries stream=sample_rate -of csv=p=0 "$first")"
    ch="$(ffprobe -v error -select_streams a:0 -show_entries stream=channels -of csv=p=0 "$first")"
    layout="mono"
    [[ "$ch" == "2" ]] && layout="stereo"
    ffmpeg -y -f lavfi -i "anullsrc=r=${sr}:cl=${layout}" -t "$PAUSE" "$tmp/silence.wav"
    list="$tmp/concat.txt"
    : > "$list"
    for ((i = 0; i < n; i++)); do
      printf "file '%s'\n" "$tmp/part-$(printf '%03d' "$i").wav" >> "$list"
      if [[ $i -lt $((n - 1)) ]]; then
        printf "file '%s'\n" "$tmp/silence.wav" >> "$list"
      fi
    done
    ffmpeg -y -f concat -safe 0 -i "$list" -c:a pcm_s16le -ar "$sr" -ac "$ch" "$wav"
  fi
fi

if [[ -n "$picture" ]]; then
  [[ -f "$picture" ]] || { echo "image introuvable : $picture" >&2; exit 1; }
  ext="${picture##*.}"
  ln -sfn "$picture" "$dir/public/webcam.${ext}"
  echo "webcam : $dir/public/webcam.${ext}"
fi

ln -sfn ../voix.wav "$dir/public/voix.wav"
video extract-transcript "$wav" -o "$dir/transcript.json" -f json,txt -l "$language" -m "$model"
[[ -f "$dir/transcript.json" && -f "$dir/transcript.txt" ]] || {
  echo "transcript incomplet dans $dir" >&2
  exit 1
}
echo "$wav"
echo "$dir/transcript.json"
echo "$dir/transcript.txt"
