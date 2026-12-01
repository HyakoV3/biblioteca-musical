# I-53: partituras por instrumento (tom), com a opção de baixar vários

Rascunho de 2026-11-30, a revisar antes de implementar. Nada disto está no app ainda.

## O que existe hoje

O app baixa **um** pacote de partituras (o Dó, `partituras-fcb6ca0f`) e a instalação **troca a pasta `partituras/` inteira**. O manifesto (`src/lib/partituras/manifesto.json`) tem um `pacote` só.

## Os pacotes novos (publicados em 2026-11-30)

O áudio, a letra e o karaokê continuam os do hinário do Dó: nos 480 hinos dos 4 tons as vozes e o andamento são iguais aos do Dó, e **o mapa de tempos de cada SVG é idêntico ao do Dó** (0 diferenças em 480 hinos, retrato e paisagem). Só **o desenho** muda, para a tonalidade escrita do instrumento. Cada zip tem 960 SVG (480 hinos, retrato e paisagem), passou no `svgs_gerados` do limpador do app e no `montar-pacote.py`.

Releases públicos em `HyakoV3/biblioteca-musical-pacotes` (o hash de cada arquivo baixado foi conferido):

| Tom | Instrumentos (README do Enéias) | Tag e arquivo | Bytes | SHA-256 |
|---|---|---|---|---|
| Si♭ | clarinete soprano, sax soprano, trompete, trompa em Si♭, cornet, flugelhorn | `partituras-sib-b31cec3e` | 19.214.814 | `b31cec3e7be037fac1b614dd59e1bb4036aa216ff11337e83578c828537de5b7` |
| Lá | oboé d'amore, clarinete soprano, clarone | `partituras-la-e462f089` | 20.801.042 | `e462f0899809ddc0979dc842f0a492fe0997eaee32396c61c7df4d6012271ad3` |
| Ré | trompete piccolo, requinta | `partituras-re-fefb918c` | 20.218.494 | `fefb918cdf911155ae84281a99a0fc835519f8ad26eb071a0119dcf030657305` |
| Sol | flauta alto | `partituras-sol-c2fe6100` | 19.453.876 | `c2fe6100927c4d48b131526d9114d9cda257a0892e79f2452bc7b4408d11e601` |
| Mi♭ (2ª clave de sol) | sax alto, clarinete alto, sax barítono | `partituras-mib-2s-8e129ea7` | 19.290.783 | `8e129ea7594e7bdcf9f61518d8a62f279cbf3c6119429da17d44c49292bd4be6` |
| Fá | trompa em Fá, corne-inglês, tuba | `partituras-fa-295e1430` | 19.126.655 | `295e1430f24bd309939a7f0ed1bb70f25afb928bef5e91ec73e61cbcf241822e` |

O Dó (flauta, clarinete, oboé, fagote, trompete, trombone, bombardino, tuba) é o que já está no app. **Ré e Sol** do Enéias também estão clonados e não foram gerados.

Anomalias do conversor de letra (não afetam estes pacotes, que só levam o desenho): o hino **332** sai sem marcador de introdução e com a letra em 5 linhas (contra 18 no Dó) no Mi♭ e no Fá; o hino **154** difere nas vozes e na introdução no Fá.

## A ideia

1. **Um pacote por tom.** O manifesto passa a listar `pacotes: [{ tom, rotulo, instrumentos, url, arquivo, bytes, sha256 }]`.
2. **Em Ajustes**, o cartão Partituras vira uma lista com uma linha por tom (nome, instrumentos, tamanho, **Baixar** ou **Remover**). Dá para ter **vários instalados ao mesmo tempo**.
3. **Qual aparece na aba Partitura** do hino: uma escolha "Mostrar partitura em:" entre os tons **instalados**, guardada no aparelho. Com um tom só instalado, é ele. Se o tom escolhido não tem o hino, cai no primeiro instalado que tem.
4. **No disco:** `partituras/<tom>/hino-N.svg` (e `-paisagem`), cada pasta com a sua marca `.hinario`. As partituras antigas (`partituras/` plana, que são as do Dó) migram uma vez para `partituras/do/`.

### Ponto de atenção: espaço

O zip tem uns 19 MiB, mas instalado cada tom ocupa **cerca de 130 MB em disco** (960 SVG: medido 128 a 137 MB). Com 5 tons instalados são uns **650 MB**. A tela precisa mostrar o tamanho **instalado** de cada tom (e não só o do download) e avisar antes de baixar. Alternativas, se pesar: só retrato (metade), ou compactar os SVG no disco.

### Perguntas em aberto

- **Rótulo da tonalidade** na lista e no cabeçalho do hino: hoje é a do Dó. Mostrar a tonalidade escrita do instrumento escolhido, ou deixar a do Dó (som real)?
- Aba Partitura com **atalho para trocar de tom** na própria aba, ou só em Ajustes?
- **Migração:** renomear `partituras/` para `partituras/do/` na primeira abertura, ou manter a pasta plana como o Dó e criar `partituras-<tom>/` para os outros (sem migração, mas menos limpo)?
- **Ré e Sol:** gerar e publicar também? A autorização do Enéias precisa valer para cada tom.
- **Coros 1 a 6:** o conversor os ignora, em todos os tons.

## Locais impactados

**Manifesto e ferramentas**
- `src/lib/partituras/manifesto.json`, `tipos.ts` (`ManifestoPartituras`: de `pacote` para `pacotes`) e `manifesto.ts`.
- `tools/montar-manifesto-partituras.py` (aceitar vários zips e o tom) e seus testes (`tools/test_simulacao_partituras.py`).
- `tools/montar-pacote.py` não muda (já monta um zip por pasta de SVG).

**Estado e download no app (TypeScript)**
- `src/lib/partituras/partituras.svelte.ts`: hoje um `criarImportacao` só e um `recusadas`; passa a um estado **por tom** (andamento, recusadas) e a uma escolha do tom ativo.
- `src/lib/importacao.svelte.ts` (`criarImportacao(pacote)` é de um pacote só) e `src/lib/instalando.svelte.ts` (a trava é única: vários downloads em fila, um por vez).
- `src/lib/partituras/baixar.ts` (já recebe o pacote como parâmetro: provavelmente só passa o tom adiante).
- `src/lib/biblioteca.svelte.ts`: `importarPartituras`, `removerPartituras`, `lerPartitura` e o tipo `Pacote.partituras` (hoje `number[]`; passa a ser por tom).
- `src/lib/partitura.ts` (`estadoDaPartitura` recebe a lista de números: precisa receber os do tom escolhido).
- Preferência do tom ativo no aparelho (no molde das outras preferências em `localStorage`).

**Telas**
- `src/routes/ajustes/+page.svelte`: o cartão Partituras (resumo do Conteúdo, `explicacoes`, `erroDasPartituras`, `abrir=partituras`) vira uma lista por tom e a escolha do tom ativo; `src/lib/LinhaPacote.svelte` é reaproveitado por linha.
- `src/routes/hino/[numero]/+page.svelte` e `src/lib/Partitura.svelte`: ler a partitura do tom ativo; alternativa textual (A11Y-009) com a tonalidade certa.
- `src/lib/i18n/{pt,en,es}.ts`: textos novos (`partituras.*`: nome de cada tom e seus instrumentos, "Mostrar partitura em", espaço ocupado, aviso de tamanho) e o plural; `tools/verificar-traducoes.py` confere os três.

**Rust (`src-tauri`)**
- `src/pacote.rs` e `src/pacote/disco.rs`: `numeros`, `ler_partitura`, `remover_partituras`, `alinhar` e a marca passam a receber o **tom**; a troca atômica por `partituras.novo` vira por tom (`partituras/<tom>.novo`).
- `src/pacote/preparo.rs`, `entradas.rs`, `tipos.rs` (o resultado da importação ganha o tom).
- `src/lib.rs`: os comandos `importar_partituras`, `remover_partituras` e `ler_partitura` ganham o parâmetro do tom.
- `src/hinario.rs`: `Pacote.partituras` (números por tom) e a migração da pasta plana antiga; `src/exemplo.rs` (as partituras embutidas do exemplo seguem como o tom Dó).
- Testes em `src/pacote/testes/*` (real, limites, tranca, variantes, base64) e `hinario/testes_*`.

**Testes e e2e**
- `tests/hinario-baixar.test.ts` e os testes de `partituras`; `tests/e2e/karaoke.mjs` (o trecho do cartão de partituras em Ajustes, o "Baixar partituras só depois do hinário completo" e o que lê `manifesto.json`).

**Documentação**
- `docs/pacote-de-partituras.md` (um pacote por tom e a tabela de pacotes), `docs/licencas-de-terceiros.md` (a autorização do Enéias para os tons novos), `docs/apk-de-teste.md` (o que o APK baixa) e `docs/roadmap-ideas.md` (I-53).

## Passos sugeridos (PRs pequenas)

1. **Manifesto com vários pacotes** e a ferramenta, sem mudar a tela (o app segue instalando só o Dó).
2. **Rust por tom:** pastas `partituras/<tom>/`, migração e comandos com o parâmetro; testes.
3. **Ajustes:** a lista por tom com Baixar e Remover, e o espaço instalado.
4. **Escolha do tom ativo** e leitura na aba Partitura do hino.
5. Opcional: Ré e Sol; rótulo da tonalidade; atalho na aba.
