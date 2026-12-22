#!/usr/bin/env bash
set -euo pipefail
# Download pinned public weights and binary. Never run anything until its checksum matches.
model=183715c435899236895da3869489cc30ac241476b4971a20285b1a462818a5b4
binary=f143ec751cc9cb5b2276305dd7264d02d95cb8f825e1b914a18d8cc08f1a0039
mkdir -p "$RUNNER_TEMP/scriba-weights"
cd "$RUNNER_TEMP/scriba-weights"
get() {
  if ! echo "$1  $2" | sha256sum -c --status; then
    curl -fsSL --retry 2 --connect-timeout 15 --max-time 150 "$3" -o "$2"
    echo "$1  $2" | sha256sum -c -
  fi
}
get "$binary" llama.tar.gz 'https://github.com/ggml-org/llama.cpp/releases/download/b8500/llama-b8500-bin-ubuntu-x64.tar.gz'
get "$model" qwen.gguf "https://registry.ollama.ai/v2/library/qwen2.5/blobs/sha256:$model"
tar -xzf llama.tar.gz -C "$RUNNER_TEMP"
server=$(find "$RUNNER_TEMP" -name llama-server -type f -print -quit)
test -x "$server"
export LD_LIBRARY_PATH="$(dirname "$server"):${LD_LIBRARY_PATH:-}"
"$server" -m qwen.gguf -c 4096 -t 2 -np 1 --host 127.0.0.1 --port 8119 --no-webui >"$RUNNER_TEMP/model-log" 2>&1 &
pid=$!
for _ in {1..45}; do
  if curl -fs 'http://127.0.0.1:8119/health' >/dev/null; then
    echo 'ready=true' >> "$GITHUB_OUTPUT"
    exit 0
  fi
  if ! kill -0 "$pid" 2>/dev/null; then break; fi
  sleep 1
done
tail -12 "$RUNNER_TEMP/model-log"
exit 1
