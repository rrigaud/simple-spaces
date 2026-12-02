#!/bin/zsh

set -e

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"

# Ajouter les emplacements courants de Node.js (pkg officiel, Homebrew)
export PATH="/usr/local/bin:/opt/homebrew/bin:$PATH"

# Charger nvm si present
if [ -s "$HOME/.nvm/nvm.sh" ]; then
  source "$HOME/.nvm/nvm.sh"
fi

echo "=== Simple Spaces - Environnement de Dev ==="
echo ""

if ! command -v node >/dev/null 2>&1 || ! command -v npm >/dev/null 2>&1; then
  echo "ERREUR : Node.js / npm n'est pas encore installe sur ce Mac."
  echo ""
  echo "Pour activer l'environnement de dev :"
  echo "  1. Telecharge et installe Node.js (version LTS) depuis : https://nodejs.org/"
  echo "  2. Relance ce fichier (Lancer Dev.command)."
  echo ""
  read -k 1 "?Appuie sur une touche pour fermer..."
  echo ""
  exit 1
fi

if [ ! -d "/Applications/Firefox.app" ]; then
  echo "ERREUR : /Applications/Firefox.app est introuvable."
  read -k 1 "?Appuie sur une touche pour fermer..."
  echo ""
  exit 1
fi

if [ ! -x "$SCRIPT_DIR/node_modules/.bin/web-ext" ]; then
  echo "Installation initiale de web-ext..."
  npm install
  echo ""
fi

echo "Lancement de Firefox avec le profil de dev persistant (.dev-profile)..."
echo "Les modifications dans ./extension rechargeront l'extension automatiquement."
echo "Ferme Firefox ou appuie sur Ctrl+C pour arreter."
echo ""

npm run dev
