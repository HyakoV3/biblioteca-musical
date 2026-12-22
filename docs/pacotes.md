# Pacotes (hinário, partituras e sons): onde ficam

Os `tools/montar-*.py` e `tools/gerar-*.py` citados nos docs e nos comentários deste repositório (os que não existem aqui) são do repositório de pacotes.

A geração, a montagem e a publicação dos pacotes moram no repositório **<https://github.com/HyakoV3/biblioteca-musical-pacotes>** (público): scripts (`tools/montar-*.py`), fontes de domínio público com ficha de prova, documentação de cada pacote (`docs/pacote-do-hinario.md`, `docs/pacote-de-partituras.md`, `docs/pacote-de-sons.md`) e as releases (`hinario-<sha8>`, `partituras-<tom>-<sha8>`, `sons-<sha8>`, `indice`). Este repositório guarda só o pacote de exemplo embutido (`src-tauri/exemplo/`), o formato (`docs/FORMATO.md`) e o que o app precisa para baixar e conferir.

## O que o app confere (o contrato de download)

- Só baixa de `https://github.com/HyakoV3/biblioteca-musical-pacotes/releases/download/*` (`src-tauri/capabilities/default.json`).
- Cada arquivo só é instalado com **exatamente** o tamanho e o SHA-256 do manifesto embutido (`src/lib/hinario/manifesto.json`, `src/lib/partituras/manifesto.json`, `src/lib/sons/manifesto.json`) ou do índice remoto (`indice.json`, que o app lê uma vez por dia).
- O nome de um arquivo publicado nunca é reaproveitado (o início do SHA-256 vai no nome).
- Limites: hinário até 20 MiB; zip até 100 MiB (`LIMITE_ZIP`); o SVG passa por limpeza (lista de elementos permitidos) e os caminhos do zip são validados.

## Atualizar um manifesto (à mão)

1. No repositório de pacotes, publique o release novo e rode `tools/montar-manifesto-*.py` (grava em `saida/`; sem `--aplicar` só simula).
2. Copie o conteúdo para `src/lib/<pacote>/manifesto.json` deste repositório.
3. Rode `python3 tools/verificar-manifestos.py` (forma) e, com o release já publicado, `python3 tools/verificar-manifestos.py --rede` (baixa e compara tamanho e SHA-256). Só lê; nunca grava.
