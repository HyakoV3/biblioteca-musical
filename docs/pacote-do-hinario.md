# Pacote do hinário (baixável)

> **Hospedagem (2026-11-24):** o hinário (e as partituras) passaram para o repositório público **separado** `HyakoV3/biblioteca-musical-pacotes` (Release `hinario-<sha8>`, arquivo `.json` direto), para que uma eventual reclamação sobre o conteúdo não alcance o repositório do app. O manifesto do app aponta para esse asset; o link do servidor, abaixo, vale só para APKs antigos (o app novo **não aceita mais** o endereço do servidor: `capabilities/default.json` só permite o GitHub). Para trocar: gerar o `hinario-<sha8>.json`, criar o Release no repositório de pacotes e refazer o manifesto com `python3 tools/montar-manifesto-hinario.py <url do asset> <arquivo> --aplicar` (sem `--aplicar` o script só simula).

> **Autorização:** o Enéias Ramos autorizou a distribuição (registrada em 2026-11-26 em [`licencas-de-terceiros.md`](licencas-de-terceiros.md), a única fonte). Os direitos das letras e músicas seguem sem registro.

O **texto e a música dos hinos não vão dentro do app nem do Git**: são conteúdo de terceiros (ver `docs/licencas-de-terceiros.md`). A única exceção é o pacote de exemplo embutido, com 5 hinos de domínio público. O app baixa o hinário **uma vez**, pelo
mesmo caminho conferido das partituras, e o guarda no aparelho. Sem ele, o app mostra só o pacote de exemplo (5 hinos de domínio público, com as partituras embutidas, `src-tauri/exemplo/`) e, no primeiro acesso, um aviso oferece o download
(o botão segue em **Ajustes → Conteúdo → Hinário completo**, com Baixar e Remover, no desenho dos outros pacotes).

## Como funciona

1. `src/lib/hinario/manifesto.json` (dentro do app) diz **o que o endereço deve entregar**: nome do arquivo, tamanho e SHA-256.
2. O botão Baixar pede o arquivo pelo lado nativo (plugin HTTP, só o endereço permitido em `src-tauri/capabilities/default.json`). O link pode ser o **do arquivo** ou o **da pasta**
   compartilhada (o File Browser entrega a pasta em zip; o app acha o arquivo pelo nome).
3. O app só segue se o arquivo tiver **exatamente** o tamanho e o SHA-256 do manifesto (`ErroPacote("integridade")` senão) e for UTF-8 válido. Só então entrega o texto ao Rust
   (`importar_hinario`), que valida o `hinario.json` (`docs/FORMATO.md`) e o instala. As partituras já instaladas só ficam se forem do mesmo hinário (`id`).
4. Sem manifesto (`"pacote": null`), o botão Baixar e o aviso do primeiro acesso não aparecem.

## Publicar um hinário novo

> Antes de publicar, rode `python3 tools/verificar-compassos.py hinario.json <pasta dos svg ou zip das partituras>` (o hinário e as partituras precisam andar juntos: ver `docs/pacote-de-partituras.md`). O conversor já recusa, citando o arquivo, uma nota com tempo ou duração inválidos ou MIDI fora de 0 a 127, e o app recusa o mesmo no hinário importado.

```sh
set -euo pipefail
# 1. o hinario.json pronto (fora do Git); o NOME leva os 8 primeiros caracteres do SHA-256 do conteúdo (hinario-<sha8>.json). O hash sai UMA vez e vale para o nome, as notas e a conferência:
H=$(sha256sum hinario.json | cut -d' ' -f1)
N=hinario-${H:0:8}.json
cp hinario.json ~/Development/auxiliar/pacotes/$N
# 2. criar o release no repositório público de pacotes (nome novo; não troque o arquivo de um release que já existe):
gh release create "${N%.json}" ~/Development/auxiliar/pacotes/$N --repo HyakoV3/biblioteca-musical-pacotes --title "Hinário (${H:0:8})" --notes "Hinário em JSON (formato em docs/FORMATO.md do app). SHA-256 $H."
# 2b. conferir baixando o que foi publicado (para aqui, antes do manifesto, se o hash não bater):
D=$(mktemp -d) && curl -fsSL -o "$D/$N" "https://github.com/HyakoV3/biblioteca-musical-pacotes/releases/download/${N%.json}/$N" && echo "$H  $D/$N" | sha256sum -c -
# 3. refazer o manifesto (o link do arquivo do release) e gerar um APK novo:
python3 tools/montar-manifesto-hinario.py "https://github.com/HyakoV3/biblioteca-musical-pacotes/releases/download/${N%.json}/$N" ~/Development/auxiliar/pacotes/$N --aplicar   # sem --aplicar só simula
```

Regras: **não troque o conteúdo de um arquivo que já está publicado** (o manifesto dos APKs antigos recusaria o arquivo novo); suba com nome novo (o SHA-256 no nome já garante que muda com o conteúdo) e refaça o manifesto.

**Nome do pacote = SHA-256 do conteúdo (a partir de 2026-11-22).** Antes era um número em sequência (`hinario-001.json` a `-003.json`); agora o nome leva os 8 primeiros caracteres do SHA-256 do arquivo, que identificam o conteúdo sem depender de contador e batem com o `sha256` do manifesto. Os numerados continuam no servidor para os APKs antigos.

## O que isto NÃO é

Separar o hinário do app o tira do APK e do Git, mas **não é controle de acesso**: o endereço está no manifesto, dentro do repositório público. Quem lê o código acha o link. Quem controla
a distribuição é quem administra o servidor (apagar o arquivo ou trocar o link faz o download parar). Para restringir quem recebe, o desenho alternativo é a pessoa informar um código de
acesso no primeiro uso, em vez de o endereço ir no manifesto (não implementado).

## Onde fica no servidor

Uma pasta **só do hinário**, com link público próprio (File Browser: pasta `BibliotecaMusicalHinario`, link público sem senha e sem prazo, como o das partituras):

| | |
|---|---|
| Pasta no servidor | `/mnt/downloads/BibliotecaMusicalHinario/` |
| Link do manifesto | `https://fb.hm.hv2.xyz/public/api/resources/download?hash=EMnR--vnLpImy8tW7COc2A` (a página de compartilhamento é `/public/share/EMnR--vnLpImy8tW7COc2A`) |

Por que **não** na pasta das partituras: o link de uma pasta entrega a pasta inteira em zip, e o app tiraria o arquivo pelo nome; com as partituras na mesma pasta o download do hinário (4 MB) puxaria uns
60 MB. E um link separado permite **desligar só o hinário** (apagar o arquivo ou o compartilhamento) sem derrubar as partituras.

## Estado

- `hinario-24d768fa.json` (**o do manifesto na `main`, para a rc37**; release `hinario-24d768fa` em `biblioteca-musical-pacotes`, publicado em 2026-12-05): os mesmos 480 hinos (Dó), 4.120.172 bytes, SHA-256 `24d768fadcf7b2618a25844ed1e20eee01ef23a1627bd06bc1be1f7e17d73322`. Em relação ao `309ef6c5`: **coros que sobraram**, como o responsável aprovou: 145 (5 → 4 linhas, 8 versos), 17 (5 → 3 linhas), 175 (3 → 2 linhas, com nova quebra depois de "coração,"; "Possuir" → "possuir", "se" → "Se"), 263 (1 → 2 linhas, quebra depois de "pecador"). O **445 fica como estava**. Texto e sincronia (índices dos caracteres) ajustados juntos, só maiúscula/minúscula mudou e nenhuma sílaba foi perdida; `verificar-compassos.py` consistente. Só chega ao usuário no próximo APK (o manifesto mora no APK).
- `hinario-309ef6c5.json` (**o da rc36**; release `hinario-309ef6c5` em `biblioteca-musical-pacotes`, publicado em 2026-12-05): os mesmos 480 hinos (Dó), 4.120.162 bytes, SHA-256 `309ef6c536b992aff338af4c967d59c6d7d782d4bf637abb0bd6956d9db63620`. Em relação ao `80e07f26`: **português, grupo D** — sílabas soltas, hífens e espaços sobrando em 49 ("eternidade", "adorar-Te", "oração"), 103 ("Eternidade"), 321 ("leva", "eternidade"), 38 e 53 ("esplendor"), 56 ("profundo", "está"), 251 ("minh'alma", apóstrofo reto como no resto do hinário) e 248 ("Aleluia!"); e a grafia **"bem-aventurado"** (com hífen, decidida pelo responsável) em 13 trechos de 11 hinos (26, 47, 102, 120, 214, 227, 235, 253, 289, 302 e 309 ×3; os que já tinham hífen, 84, 174, 199, 370, 408, 430, 463, 471 e 478, ficam como estavam). A sincronia foi ajustada junto (o hífen alarga em 1 o segmento da palavra); `verificar-compassos.py` consistente. A rc35 já saiu com o `80e07f26`; este vai no APK seguinte, e é preciso Remover e Baixar o hinário de novo.
- `hinario-80e07f26.json` (o anterior, o da rc35; release `hinario-80e07f26` em `biblioteca-musical-pacotes`, publicado em 2026-12-05): os mesmos 480 hinos (Dó), 4.120.145 bytes, SHA-256 `80e07f268350040f9f1c4a1e76cb5d9363f701022f02dcff51bf93277dde9ab9`. Em relação ao `957980c0`: **erros de palavra que sobraram** (o responsável autorizou só estes, não pontuação nem maiúscula), 8 trocas em 6 hinos: 36 ("de amor sinto estar", "Te entrego"), 37 ("nos lavou"), 44 ("reino avança"), 74 ("veio o sol"), 311 ("Jesus é o Salvador") e 411 ("suportou o amado", "Na morte a alma"). A sincronia (índices por sílaba) foi ajustada junto; `verificar-compassos.py` consistente. Só chega ao usuário no próximo APK (o manifesto mora no APK) e com Remover e Baixar o hinário de novo.
- `hinario-957980c0.json` (o anterior; release `hinario-957980c0` em `biblioteca-musical-pacotes`, publicado em 2026-12-05): os mesmos 480 hinos (Dó), 4.120.131 bytes, SHA-256 `957980c04f17d5f10184096d583dd26a6c5dcbdb3dda2648a5ee023fe72aeadf`. Em relação ao `64bef9b8`: **português, grupo C** (palavras quebradas ou erradas, conforme as estrofes que o responsável mandou), 16 trocas em 16 hinos: 17 ("santa unção"), 36 ("de amor"), 62 ("imploro a"), 74 ("a morrer"), 151 ("Ser-te-á"), 154 ("Quem"), 187 e 311 ("para os"), 192 ("Brevemente em"), 202 ("me alegrar"), 325 ("fruímos"), 333 ("te reveste"), 341 ("suster-te-á"), 399 ("Videira"), 411 ("para o"), 473 ("cantando"). No 429 a palavra "emos" já estava certa ("Ver-nos-emos"). A sincronia (índices por sílaba) foi ajustada junto; `verificar-compassos.py` consistente. Só chega ao usuário no próximo APK (o manifesto mora no APK) e com Remover e Baixar o hinário de novo.
- `hinario-64bef9b8.json` (o anterior; release `hinario-64bef9b8` em `biblioteca-musical-pacotes`, publicado em 2026-12-05): os mesmos 480 hinos (Dó), 4.120.120 bytes, SHA-256 `64bef9b82e1393b00249a08ec76dd32da4a6e4cf62f70496b31f4fb9c046be95`. Em relação ao `216d175c`: **português, grupo B** (palavras coladas ou partidas, conforme o responsável respondeu), nos hinos 31, 37, 43, 44, 45, 46, 59, 86, 90, 98, 107, 116, 237, 251, 313, 372, 433, 440 e 441. No 372 a estrofe 1 virou "Fundamento É Jesus, / Alicerce sem par;" e saiu um "ra" solto da estrofe 2; no 440 só a estrofe 2 mudou ("Serve, pois, a Deus, o Formador;"). A sincronia (índices por sílaba) foi ajustada junto, e as letras inseridas entram na sílaba anterior; `verificar-compassos.py` consistente. Só chega ao usuário no próximo APK (o manifesto mora no APK) e com Remover e Baixar o hinário de novo.
- `hinario-216d175c.json` (o anterior; release `hinario-216d175c` em `biblioteca-musical-pacotes`, publicado em 2026-12-05): os mesmos 480 hinos (Dó), 4.120.114 bytes, SHA-256 `216d175c7e6731a15dac7150e3b8fb67f9377abb6d4f6ba38dd11477f8ff106f`. Em relação ao `b9921ba9`: **coros de 4 linhas em 2 linhas** (cada par de linhas virou uma, como na estrofe 1) nos hinos 4, 68, 134, 178, 264, 265, 317, 322, 383, 386, 404, 426, 427 e 479; texto e sincronia (índices dos caracteres) ajustados juntos, `verificar-compassos.py` consistente. Os coros de 1, 3 e 5 linhas (17, 145, 175, 263, 445) seguem como estavam. Só chega ao usuário no próximo APK (o manifesto mora no APK).
- `hinario-b9921ba9.json` (o anterior; release `hinario-b9921ba9` em `biblioteca-musical-pacotes`, publicado em 2026-12-05): os mesmos 480 hinos (Dó), 4.120.038 bytes, SHA-256 `b9921ba9…`. Em relação ao `cd21951e`: **8 hinos com o português corrigido, todas trocas do mesmo tamanho (a sincronia não muda)**: títulos do 28 ("ceú" → "céu") e do 34 ("ceús" → "céus"); "cêu" → "céu" nos hinos 394, 400, 465 e 467; "Invencivel" → "Invencível" (31) e "Benaventurança" → "Bemaventurança" (26, a grafia do resto do hinário). O resto da lista do `aspell -l pt_BR` (palavras partidas por sílaba e outras que pedem conferir no hinário de papel) ficou para revisão. Os compassos continuam consistentes com `partituras-fcb6ca0f` (`verificar-compassos.py`).
- `hinario-cd21951e.json` (o do manifesto da `0.3.34-rc34`; release `hinario-cd21951e` em `biblioteca-musical-pacotes`, publicado em 2026-12-05): os mesmos 480 hinos (Dó), 4.120.037 bytes, SHA-256 `cd21951e…`. Em relação ao `f86b9765`: **26 hinos com as estrofes 2 e 3 (e o coro do 112) em 2 linhas** em vez de 4, como a estrofe 1 (4, 17, 48, 68, 77, 109, 112, 134, 137, 145, 175, 178, 263, 264, 265, 317, 322, 383, 386, 404, 410, 426, 427, 445, 461 e 479), sem mudar os tempos da sincronia (só os índices dos caracteres, conferidos: o início de cada par de linhas bate com a linha da estrofe 1); no 109 "es pero" virou "espero" e no 112 "sem-pre" virou "sempre". Ficaram como estavam, por falta de confirmação, os coros de 4 linhas dos outros hinos da lista (4, 68, 134, 178, 264, 265, 317, 322, 383, 386, 404, 426, 427, 479) e os de 1, 3 e 5 linhas (17, 145, 175, 263, 445). Os compassos continuam consistentes com `partituras-fcb6ca0f` (`verificar-compassos.py`).
- `hinario-f86b9765.json` (o do manifesto da `0.3.32-rc32` à `0.3.33-rc33`; release `hinario-f86b9765` em `biblioteca-musical-pacotes`, publicado em 2026-12-03): os mesmos 480 hinos (Dó), 4.119.757 bytes, SHA-256 `f86b9765…`. Em relação ao `eca41c3f`: **62 hinos com a letra diferente e 59 com a sincronia diferente** (os lotes 3 a 16 de correções de letra, a quebra de linha do hino 283 e a de 9 hinos de verso colado). Vozes, compassos e títulos são idênticos, então as partituras não mudam e `tools/verificar-compassos.py` passa. Os APKs até o `0.3.31-rc31` continuam baixando o `eca41c3f`, que segue publicado (não apague).
- `hinario-eca41c3f.json` (o do manifesto até o `0.3.31-rc31`; é a cópia do antigo `hinario-003.json`, mesmos bytes): os 480 hinos (Dó), 4.119.994 bytes, SHA-256 `eca41c3f…`. É o lote 2 do português: 34 palavras que a partitura escrevia picadas ou coladas ("Con solador" → "Consolador", "osfiéis" → "os fiéis"), 17 letras faltando ou trocadas ("desos" → "dos", "Brevemenem" → "Brevemente em") e 14 trechos sem sentido que o responsável leu no hinário de papel ("sananção" → "santa unção", "Quanê e-levaó" → "Quanto é elevado, ó"). Nos hinos 148 e 372 duas linhas quebradas no meio da palavra viraram uma só. As marcas do karaokê seguem as sílabas (os tempos não mudam). Está em `/mnt/downloads/BibliotecaMusicalHinario/`.
- `hinario-002.json`: o anterior (4.119.977 bytes, SHA-256 `a68de375…`; só o hino 76 "pode abalar"), que **saiu da pasta compartilhada** em 2026-11-22 e está em `/mnt/downloads/BibliotecaMusicalHinario-archive/` (os APKs 064 a 075 não baixam mais o hinário). **Não apague.**
- `hinario-001.json`: o anterior (4.119.975 bytes, SHA-256 `ee9b8cfb…`), que também está em `BibliotecaMusicalHinario-archive/` (os APKs até o 063 não baixam mais). **Não apague.**
- **Para pegar um hinário novo no aparelho:** Ajustes → Conteúdo → Hinário completo → Remover e Baixar. O Remover do hinário **apaga também as partituras** (as gravações ficam): baixe as partituras de novo depois. O app não compara versões sozinho.
- Se o manifesto aponta para um arquivo ainda **não publicado** (pasta sem ele), o download falha com "arquivo incompleto ou diferente".
