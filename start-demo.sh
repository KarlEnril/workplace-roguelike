#!/usr/bin/env bash
# 一键启动职场肉鸽 demo（bash 版，适用 Git Bash / WSL / macOS / Linux）
# 用法：bash start-demo.sh
# 可选：NO_BROWSER=1 bash start-demo.sh 可跳过自动打开浏览器

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR"

if ! command -v node >/dev/null 2>&1 || ! command -v npm >/dev/null 2>&1; then
  echo "未找到 node/npm，请先安装 Node.js 18+"
  exit 1
fi

if [[ ! -d node_modules ]]; then
  echo "首次运行，正在安装依赖..."
  npm install
fi

PIDS=()
cleanup() {
  echo ""
  echo "正在停止所有服务..."
  for pid in "${PIDS[@]}"; do
    pkill -P "$pid" 2>/dev/null || true
    kill "$pid" 2>/dev/null || true
  done
  wait 2>/dev/null || true
}
trap cleanup INT TERM EXIT

echo "[1/2] 启动后端 http://localhost:8787/health ..."
npm run dev:server & PIDS+=("$!")

echo "[2/2] 启动前端 http://localhost:5173 ..."
npm run dev:web & PIDS+=("$!")

sleep 4
if [[ -z "${NO_BROWSER:-}" ]]; then
  if command -v start >/dev/null 2>&1; then
    start http://localhost:5173
  elif command -v open >/dev/null 2>&1; then
    open http://localhost:5173
  elif command -v xdg-open >/dev/null 2>&1; then
    xdg-open http://localhost:5173
  fi
fi

echo "Demo 已启动：http://localhost:5173"
echo "按 Ctrl+C 停止所有服务。"
wait
