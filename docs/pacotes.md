# Pacotes (hinário, partituras e sons): onde ficam

Os `tools/montar-*.py` e `tools/gerar-*.py` citados nos docs e nos comentários deste repositório (os que não existem aqui) são do repositório de pacotes.

A geração, a montagem e a publicação dos pacotes moram no repositório **<https://github.com/HyakoV3/biblioteca-musical-pacotes>** (público): scripts (`tools/montar-*.py`), fontes de domínio público com ficha de prova, documentação de cada pacote (`docs/pacote-do-hinario.md`, `docs/pacote-de-partituras.md`, `docs/pacote-de-sons.md`) e as releases (`hinario-<sha8>`, `partituras-<tom>-<sha8>`, `sons-<sha8>`, `indice`). Este repositório guarda só o pacote de exemplo embutido (`src-tauri/exemplo/`), o formato (`docs/FORMATO.md`) e o que o app precisa para baixar e conferir.

## O que o app confere (o contrato de download)

- Só baixa de `https://github.com/HyakoV3/biblioteca-musical-pacotes/releases/download/*` (`src-tauri/capabilities/default.json`).
- Cada arquivo só é instalado com **exatamente** o tamanho e o SHA-256 do manifesto embutido (`src/lib/hinario/manifesto.json`, `src/lib/partituras/manifesto.json`, `src/lib/sons/manifesto.json`) ou do índice remoto (`indice.json`, que o app lê sozinho a cada 48 h; só a consulta que deu certo gasta o prazo, e uma que falhou espera 15 min para tentar de novo). Em Ajustes > Conteúdo, **"Verificar agora"** consulta na hora, no máximo uma vez a cada 15 min, e diz numa linha se há pacotes novos, se está tudo em dia ou se não há conexão.
- O nome de um arquivo publicado nunca é reaproveitado (o início do SHA-256 vai no nome).
- Limites: hinário até 20 MiB; zip até 100 MiB (`LIMITE_ZIP`); o SVG passa por limpeza (lista de elementos permitidos) e os caminhos do zip são validados.

## Atualizar um manifesto (à mão)

1. No repositório de pacotes, publique o release novo e rode `tools/montar-manifesto-*.py` (grava em `saida/`; sem `--aplicar` só simula).
2. Copie o conteúdo para `src/lib/<pacote>/manifesto.json` deste repositório.
3. Rode `python3 tools/verificar-manifestos.py` (forma) e, com o release já publicado, `python3 tools/verificar-manifestos.py --rede` (baixa e compara tamanho e SHA-256). Só lê; nunca grava.

## Pacotes extras de hinos

Além do hinário principal, o índice remoto pode trazer o campo opcional `pacotes[]` (a `versao` do índice continua 1: o app antigo o ignora). Cada pacote extra tem `id`, `nome`, uma `faixa` de números reservada (o primeiro, `tradicionais`, usa `[1001, 1999]`; o hinário principal fica de 1 a 999), o `hinario` (JSON) e, se houver, `partituras` (zip). Ficam em `content/pacotes/<id>/` e são instalados, atualizados e removidos um a um, sem tocar no hinário principal, nas partituras por tom nem nos outros pacotes. O desenho completo, o contrato e a justificativa da faixa estão em [`FORMATO.md`](FORMATO.md) (capítulo "Pacotes extras de hinos").

No app, o que dá para conferir de um pacote instalado está em Ajustes > Versão e estado, na linha "Pacotes extras": `id`, quantos hinos, a faixa, a versão (8 primeiros caracteres do SHA-256 do `hinario.json` instalado) e "atualização disponível" se o índice trouxe outra versão. O invariante da faixa é testado dos dois lados: o Rust recusa `numero >= 1000` no hinário principal (`numero_reservado`) e hino fora da faixa do pacote (`fora_da_faixa`), e o índice descarta a faixa que invade o principal ou cruza blocos (`tests/formato-pacote-extra.test.ts`, `tests/indice-extras.test.ts`).

O fluxo inteiro (índice com `pacotes[]`, cartão em Ajustes > Conteúdo, instalar, hinos na lista com o rótulo do pacote, créditos e aviso de risco alto, remover, índice sem `pacotes[]`, frase curta em uma linha a 22,5 rem) é conferido num Chrome de verdade por `npm run test:e2e:extras` (`tests/e2e/extras.mjs`, só dados sintéticos e plugin HTTP simulado; roda no job "Karaokê" do CI).

Para quem publica (no repositório de pacotes): o `hinario.json` de um pacote extra pode trazer `hinario.numerado: false` (opcional; ausente = `true`) para o app não mostrar o número dos hinos dele; os pacotes de hinos tradicionais e de Natal devem marcá-lo (ver `FORMATO.md`, "Número na tela"); a faixa de cada `id` é registrada lá e nunca reaproveitada; o release do pacote se chama `<id>-<sha8>`; o `id` do item do índice, o `hinario.id` e o nome da pasta são o mesmo texto.
