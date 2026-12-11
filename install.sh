#!/usr/bin/env sh
set -eu

OS=$(uname -s)
case "$OS" in
  Darwin) ASSET="easterite-macos-universal" ;;
  Linux) ASSET="easterite-linux-x64" ;;
  *)
    echo "Unsupported OS: $OS" >&2
    exit 1
    ;;
esac

BIN_DIR="$HOME/.agents/bin"
BIN_PATH="$BIN_DIR/easterite"
URL="https://github.com/easterite/easterite/releases/latest/download/$ASSET"

mkdir -p "$BIN_DIR"
echo "Downloading Easterite ($ASSET)..."
curl -fsSL -o "$BIN_PATH" "$URL"
chmod +x "$BIN_PATH"
"$BIN_PATH" init --yes
echo "Easterite installed."
