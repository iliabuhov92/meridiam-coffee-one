#!/bin/zsh
cd -- "$(dirname -- "$0")" || exit 1
printf 'Откройте в браузере http://127.0.0.1:8098\nДля остановки нажмите Control+C.\n'
python3 scripts/serve.py
