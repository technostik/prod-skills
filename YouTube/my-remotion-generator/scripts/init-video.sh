#!/usr/bin/env bash
# Crée ou réutilise ~/Content/remotion/<slug> et le lien vers le kit partagé.
set -euo pipefail

SKILL_DIR="${SKILL_DIR:-$HOME/.agents/skills/my-remotion-generator}"
if [[ ! -d "$SKILL_DIR/template" ]]; then
  SKILL_DIR="$(cd "$(dirname "$0")/.." && pwd)"
fi
RM_WORKDIR="${RM_WORKDIR:-$HOME/Content/remotion}"

usage() {
  echo "usage: init-video.sh <slug> [--format 16:9|9:16]" >&2
  exit 2
}

slug=""
format="16:9"
while [[ $# -gt 0 ]]; do
  case "$1" in
    --format)
      format="${2:-}"
      shift 2
      ;;
    -h|--help) usage ;;
    *)
      [[ -z "$slug" ]] || usage
      slug="$1"
      shift
      ;;
  esac
done

[[ -n "$slug" ]] || usage
[[ "$slug" =~ ^[a-z0-9]+(-[a-z0-9]+)*$ ]] || {
  echo "slug invalide : $slug (lettres minuscules, chiffres, tirets)" >&2
  exit 2
}

case "$format" in
  16:9) width=1920; height=1080 ;;
  9:16) width=1080; height=1920 ;;
  *)
    echo "format invalide : $format" >&2
    exit 2
    ;;
esac

mkdir -p "$RM_WORKDIR/shared/media"
if [[ -L "$RM_WORKDIR/shared/kit" || ! -e "$RM_WORKDIR/shared/kit" ]]; then
  ln -sfn "$SKILL_DIR/kit" "$RM_WORKDIR/shared/kit"
fi
if [[ ! -f "$RM_WORKDIR/shared/README.md" ]]; then
  cat > "$RM_WORKDIR/shared/README.md" <<'EOF'
# Assets partagés

- `kit/` pointe vers la skill `my-remotion-generator`. C'est la source de vérité. Un composant nouveau s'ajoute là, pas dans une vidéo.
- `media/` : fonds, typos, logos réutilisés d'une vidéo à l'autre.
- Ce qui ne sert qu'à une vidéo reste dans `<slug>/public/`.
EOF
fi

dest="$RM_WORKDIR/$slug"
if [[ -f "$dest/package.json" && ! -f "$dest/film.json" ]]; then
  echo "refus : $dest a déjà un package.json et n'est pas un film de cette skill" >&2
  exit 1
fi

mkdir -p "$dest/public"
if [[ ! -f "$dest/package.json" ]]; then
  cp -a "$SKILL_DIR/template/." "$dest/"
  find "$dest" -type f \( -name '*.json' -o -name '*.ts' -o -name '*.tsx' -o -name '*.md' \) -print0 |
    while IFS= read -r -d '' file; do
      sed -i \
        -e "s/__SLUG__/${slug}/g" \
        -e "s/__WIDTH__/${width}/g" \
        -e "s/__HEIGHT__/${height}/g" \
        "$file"
    done
fi

mkdir -p "$dest/src"
ln -sfn ../../shared/kit "$dest/src/kit"

if [[ ! -f "$dest/film.json" ]]; then
  printf '{"slug":"%s","format":"%s","width":%s,"height":%s}\n' \
    "$slug" "$format" "$width" "$height" > "$dest/film.json"
fi

echo "$dest"
