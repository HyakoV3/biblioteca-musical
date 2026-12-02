# Relatório 15: privacidade, direitos autorais e licenças

## Identificação

- **Persona / auditor:** 15, privacidade, direitos autorais e licenças (não é parecer jurídico)
- **Projeto:** Biblioteca Musical
- **Versão/commit auditado:** `main` em `2260eac` (app 0.3.6)
- **Data:** 2026-11-26
- **Plataformas:** revisão estática do código (front Svelte, Rust, projeto Android gerado) e da documentação; nenhum aparelho
- **Artefatos analisados:** `README.md`, `SECURITY.md`, `LICENSE`, `CONTRIBUTING.md`, `docs/licencas-de-terceiros.md`, `docs/pacote-de-partituras.md`, `docs/pacote-do-hinario.md`, `docs/pacote-de-sons.md`, `docs/apk-de-teste.md`, `docs/teste-de-uso.md`, `docs/roadmap-ideas.md`, `docs/roadmap-pendencias.md`, `src/lib/licencas.ts`, `src/lib/licencas-textos.ts`, `src/routes/ajustes/+page.svelte`, `src/lib/i18n/*.ts`, os três `manifesto.json`, `src/lib/ruido.ts`, `src/lib/contexto.ts`, `src/lib/sons/armazenamento.ts`, `src-tauri/capabilities/default.json`, `src-tauri/gen/android/app/src/main/AndroidManifest.xml`, `PonteCompartilhar.kt`, `MainActivity.kt`, `.github/workflows/release.yml`, `.gitignore`, e os pacotes instalados em `node_modules` (só leitura)
- **Ambiente e pré-requisitos:** worktree só de leitura; sem rede; testes já rodados em `docs/auditoria/rodada-202611/evidencias/`

### Caminhos do perfil (escrito para a 0.3.0)

Todos os caminhos de partida existem neste commit: `README.md`, `SECURITY.md`, `LICENSE`, `docs/licencas-de-terceiros.md`, `docs/pacote-de-partituras.md`, `docs/pacote-de-sons.md`, `docs/apk-de-teste.md`, `src/lib/licencas.ts`, `src/lib/licencas-textos.ts`, `src/routes/ajustes/+page.svelte`, `.gitignore`. Novos e relevantes desde a 0.3.0: `docs/pacote-do-hinario.md`, `src/lib/hinario/manifesto.json`, `src/lib/ruido.ts`, `src/lib/contexto.ts`, `PonteCompartilhar.kt`, `docs/teste-de-uso.md`.

## Escopo e método

- **Dentro do escopo:** distinção entre a licença do código e os direitos do conteúdo; aviso "não oficial"; distribuição pública do hinário, das partituras e dos sons; créditos e textos de licença (tela Sobre e Créditos e licenças); alegações de privacidade (sem conta, sem telemetria, gravações só no aparelho); microfone, gravações, compartilhamento; CI, repositório e artefatos públicos; minimização de dados no teste com músicos.
- **Fora do escopo:** segurança técnica do FileProvider, do download e da limpeza de SVG (persona 14); ciclo de vida do microfone e do serviço no Android (18); o workflow de release em si (21).
- **Método:** revisão estática, comparação entre documentação, textos da interface e código; leitura dos arquivos de licença dos pacotes instalados.
- **Dados usados:** nenhum conteúdo real. Não baixei nada da rede, então **não conferi** que os assets do GitHub existem de fato; uso o que o repositório diz e aponta.

## Resumo executivo

- **Veredito:** Aceite com condições para o teste fechado; **Reprovação** para qualquer publicação aberta (loja, release público) enquanto o DIR-001 não for resolvido.
- **Achados P0:** 0 | **P1:** 1 | **P2:** 2 | **P3:** 7
- **Riscos não verificados:** 4 (ver "Riscos a verificar")
- **Bloqueador de publicação:** DIR-001. Os manifestos embutidos no app apontam para o hinário (480 hinos) e as partituras num Release de repositório público, e a própria documentação diz que a autorização do autor das transcrições não veio e que a regra vigente é não publicar.

Respostas às perguntas do perfil:

- **Há autorização verificável para cada conteúdo distribuído?** Não. Sons (GeneralUser GS): sim, pela licença do autor mostrada na íntegra. Ícones, fonte Leipzig, bibliotecas: sim, licenças abertas. Hinário e partituras: **não**; a documentação registra que a autorização está pendente (`docs/licencas-de-terceiros.md:10`, `docs/pacote-de-partituras.md:10`), e não há registro algum sobre os titulares das letras e músicas.
- **Alguma documentação promete privacidade que a implementação contradiz?** Não há contradição demonstrada no código: não achei telemetria, conta, nem chamada de rede fora do download de pacotes (o `fetch` do smplr só lê o Cache local, `src/lib/sons/armazenamento.ts:39-46`). Há um risco não provado: o backup automático do Android não está desligado (PRIV-001), o que pode levar as gravações para fora do aparelho, contra o texto "ficam só neste aparelho".

## Achados

### [P1] Hinário e partituras distribuídos por link público sem a autorização registrada, contra a regra documentada

- **ID:** DIR-001
- **Status:** Confirmado (a configuração e a documentação; a existência do asset no GitHub não foi conferida, por falta de rede)
- **Confiança:** Alta. Os manifestos estão no código e a documentação afirma a mudança de hospedagem e a falta de autorização.
- **Evidência:**
  - `src/lib/hinario/manifesto.json:4`: `"url": "https://github.com/HyakoV3/biblioteca-musical-pacotes/releases/download/hinario-eca41c3f/hinario-eca41c3f.json"` (4.119.994 bytes).
  - `src/lib/partituras/manifesto.json:4`: `".../releases/download/partituras-fcb6ca0f/partituras-fcb6ca0f.zip"` (19.436.728 bytes; 480 hinos, `docs/pacote-de-partituras.md:17`).
  - `docs/pacote-do-hinario.md:3`: "o hinário (e as partituras) passaram para o repositório público **separado** `HyakoV3/biblioteca-musical-pacotes`".
  - `SECURITY.md:12`: o app acessa "o repositório público de pacotes no GitHub (**hinário, partituras e sons gravados**)".
  - Autorização pendente: `docs/licencas-de-terceiros.md:10` ("A autorização do autor para distribuir o hinário e os pacotes ainda não está registrada"); `docs/pacote-de-partituras.md:9-12` ("Publicar o pacote num link público é distribuir esse trabalho ... Enquanto não houver pacote publicado, o manifesto do app fica `"pacote": null`"); `docs/roadmap-pendencias.md:140`; `docs/archive/roadmap-fase-2.md:109` ("Sem ela, não baixar mais nada").
  - Regra contrariada: `docs/roadmap-ideas.md:496` e `:588` ("A regra vigente (nada de terceiros em *release* público) vale até ele autorizar"); `docs/pacote-de-sons.md:94` ("Hinário e partituras ficam no servidor até haver autorização"); `docs/roadmap-ideas.md:533` ("hinário e partituras seguem no servidor até a autorização do Enéias").
  - Links antigos: `docs/pacote-de-partituras.md:16` e `:63` registram que o link público do servidor ainda serve zips de partituras (inclusive o de 480 hinos) para APKs antigos, e o endereço segue no histórico do Git.
- **Pré-condições:** nenhuma; basta ler o repositório público.
- **Passos:** 1. Abrir `src/lib/hinario/manifesto.json` e `src/lib/partituras/manifesto.json`. 2. Comparar com `docs/licencas-de-terceiros.md:10` e `docs/pacote-de-partituras.md:9-12`.
- **Esperado:** sem autorização registrada, os manifestos ficam `"pacote": null` (ou apontam para um endereço privado de teste), como a própria documentação diz, e nenhum conteúdo derivado das transcrições fica num repositório ou link público.
- **Observado:** os dois manifestos apontam para assets de um Release de repositório público; qualquer pessoa que leia o repositório ou instale o APK baixa os 480 hinos (letra, música e partitura). A documentação se contradiz: uma parte diz que hinário e partituras já estão no GitHub, outra que ficam no servidor até a autorização, e a de partituras diz que o manifesto fica nulo.
- **Impacto:** distribuição pública de obra marcada "todos os direitos reservados" sem autorização. Risco de pedido de remoção, que, pelo próprio plano (`docs/roadmap-ideas.md:497`), derruba o repositório de pacotes inteiro, levando junto os sons. A documentação contraditória impede quem revisa de saber o que está publicado.
- **Recomendação:** até a autorização ser registrada por escrito, voltar os manifestos de hinário e partituras para `"pacote": null` (ou endereço privado de teste), retirar do ar os assets públicos de hinário e partituras e os links antigos do servidor, e alinhar os quatro documentos citados ao estado real.
- **Regressão sugerida:** teste em Vitest que falha se `hinario/manifesto.json` ou `partituras/manifesto.json` tiver `pacote` não nulo enquanto `docs/licencas-de-terceiros.md` disser que a autorização não está registrada (ou um campo explícito `autorizacao` no manifesto, conferido pelo teste).
- **Responsável sugerido:** responsável do projeto (decisão) e jurídico; persona 21 de apoio (o que vai em release), 01 (estágio de entrega).

### [P2] A cadeia de direitos registra só o transcritor; letras, melodias e a edição do hinário não têm registro

- **ID:** DIR-002
- **Status:** Risco a verificar
- **Confiança:** Média. O que falta é registro; a situação jurídica de cada hino não se prova pelo código.
- **Evidência:** `docs/licencas-de-terceiros.md:9` ("as letras e músicas dos hinos têm autores próprios, que aparecem em cada hino"); toda a documentação de autorização trata só do Enéias (`docs/roadmap-ideas.md:460`, `:597`; `docs/archive/roadmap-uxui-inicial.md:167`). `src/lib/licencas.ts:19-33` só credita a transcrição. Não há documento sobre os titulares das letras e melodias nem sobre a edição do hinário de onde as transcrições vêm.
- **Pré-condições:** nenhuma.
- **Passos:** 1. Ler `docs/licencas-de-terceiros.md`, seção das transcrições. 2. Procurar (`grep -rn autoriza docs`) registro sobre outros titulares: não há.
- **Esperado:** um inventário de direitos por camada (letra, música, harmonização/arranjo, edição do hinário, transcrição digital), com o titular e a situação de cada uma.
- **Observado:** só a camada da transcrição está mapeada. Uma autorização do Enéias, mesmo quando vier, pode não cobrir as outras camadas.
- **Impacto:** a liberação pode ser feita com base numa autorização incompleta.
- **Recomendação:** pedir parecer jurídico sobre as camadas de direitos do hinário e registrar o resultado em `docs/licencas-de-terceiros.md` antes de qualquer publicação aberta do conteúdo.
- **Regressão sugerida:** item de checklist de liberação ("inventário de direitos por camada assinado pelo responsável") conferido pela persona 00 antes de cada release de conteúdo.
- **Responsável sugerido:** responsável do projeto e jurídico; persona 01 de apoio.

### [P2] Backup automático do Android não está desligado: as gravações podem sair do aparelho

- **ID:** PRIV-001
- **Status:** Risco a verificar (só um aparelho Android prova)
- **Confiança:** Média. O atributo não está em lugar nenhum (o padrão do Android é ligado), mas não testei o que o backup leva da WebView.
- **Evidência:** `src-tauri/gen/android/app/src/main/AndroidManifest.xml:18-22`: o `<application>` não declara `android:allowBackup`, `android:fullBackupContent` nem `android:dataExtractionRules`; o manifesto da biblioteca do Tauri 2.12.7 (versão do `Cargo.lock`) está vazio, então nada os define na fusão. As gravações ficam no IndexedDB da WebView (`src/lib/gravacoes.ts:21`, banco `bm-gravacoes`), dentro da pasta de dados do app. Texto do app: `src/lib/i18n/pt.ts:422` ("Suas escolhas e as suas gravações ficam só neste aparelho; nada sai daqui sem você enviar"); `SECURITY.md:19` ("a gravação fica no aparelho e só sai quando a pessoa toca em Enviar").
- **Pré-condições:** aparelho com backup do Google ligado ou transferência entre aparelhos (Android 12+).
- **Passos:** 1. Gravar algo no Gravador. 2. Forçar um backup (`adb shell bmgr backupnow br.pro.bibliotecamusical`) ou fazer uma transferência de aparelho. 3. Restaurar noutro aparelho e ver se as gravações voltam.
- **Esperado:** gravações fora do backup na nuvem, ou o texto de privacidade avisando que entram no backup do sistema.
- **Observado:** a verificar.
- **Impacto:** a voz das pessoas pode ir para o backup na nuvem sem que o app avise, contra o que a tela Sobre e o `SECURITY.md` prometem.
- **Recomendação:** declarar `android:dataExtractionRules` (e `fullBackupContent` para Android 11 e anteriores) excluindo a pasta de dados da WebView, ou `allowBackup="false"`; se o responsável preferir manter o backup, mudar o texto de privacidade nos três idiomas.
- **Regressão sugerida:** teste em aparelho com `bmgr` (backup e restauração) no roteiro de release; verificação estática no CI de que o manifesto declara a regra de backup.
- **Responsável sugerido:** persona 18 (Android) de apoio; persona 14 para o manifesto.

### [P3] A cópia da gravação enviada fica no cache sem prazo, e apagar a gravação não a apaga

- **ID:** PRIV-002
- **Status:** Confirmado (código); o efeito no aparelho não foi observado
- **Confiança:** Alta, pela leitura do código.
- **Evidência:** `PonteCompartilhar.kt:37`: as pastas de envio com mais de uma hora só são apagadas **quando começa o próximo envio** (`comecar`); `:108`: depois de abrir a folha, o arquivo fica (`arquivo = null`). Não há limpeza ao abrir o app nem ao apagar a gravação (busquei `compartilhar` em `Gravador.svelte` e `gravacoes.ts`: nenhuma chamada de limpeza).
- **Pré-condições:** Android.
- **Passos:** 1. Gravar e tocar em Enviar. 2. Apagar a gravação no app (ou "Apagar tudo"). 3. Conferir `cache/compartilhar/` com `run-as`.
- **Esperado:** apagar a gravação (e principalmente "Apagar tudo") não deixa cópia dela no aparelho.
- **Observado:** pelo código, a última cópia enviada fica no cache até o próximo envio ou até o sistema limpar o cache.
- **Impacto:** baixo (pasta privada do app), mas contradiz a expectativa de quem apaga.
- **Recomendação:** limpar `cache/compartilhar/` antigo também ao abrir o app e ao "Apagar tudo".
- **Regressão sugerida:** teste instrumentado (ou manual com `run-as`) de que "Apagar tudo" deixa `cache/compartilhar` vazio, depois de uma hora do último envio.
- **Responsável sugerido:** persona 18; 12 de apoio.

### [P3] O texto de privacidade não diz que baixar os pacotes contata um terceiro (GitHub)

- **ID:** PRIV-003
- **Status:** Confirmado
- **Confiança:** Alta.
- **Evidência:** `src/lib/i18n/pt.ts:422` (e `en.ts:422`, `es.ts:422`) fala só de escolhas, gravações e microfone; `pt.ts:420` diz que se baixa o hinário "em Ajustes", sem dizer de onde. O `SECURITY.md:12` diz que o único endereço é o GitHub, mas isso não está na interface.
- **Pré-condições:** nenhuma.
- **Passos:** abrir Ajustes, Sobre, Privacidade.
- **Esperado:** uma frase dizendo que os downloads opcionais vêm do GitHub, que recebe o endereço de rede do aparelho como qualquer download.
- **Observado:** a frase "nada sai daqui sem você enviar" é verdadeira quanto aos dados, mas não informa o único contato de rede que o app faz.
- **Impacto:** transparência incompleta; pequeno.
- **Recomendação:** acrescentar essa frase ao `sobre.privacidade` nos três idiomas.
- **Regressão sugerida:** o verificador de traduções já confere as três línguas; nada a mais.
- **Responsável sugerido:** persona 16 e 22 de apoio.

### [P3] O roteiro de teste com músicos grava e envia a voz do participante sem passo de apagar

- **ID:** PRIV-004
- **Status:** Confirmado
- **Confiança:** Alta.
- **Evidência:** `docs/teste-de-uso.md:39` (tarefa 14, "Grave a sua voz"), `:43` (tarefa 18, "Mande a gravação ... para alguém, pelo WhatsApp"), `:47` (tarefa 22, gravar de novo); `:7` (pode ser no celular de quem conduz). A nota de privacidade (`:69`) cobre nome, e-mail, foto e gravação da tela, mas não as gravações feitas no app nem a mensagem enviada.
- **Pré-condições:** sessão de teste.
- **Passos:** seguir o roteiro.
- **Esperado:** (item 8 do checklist da persona) nenhuma gravação persistente do participante; destinatário do envio combinado (ele mesmo) e passo final "apagar as gravações no app e a mensagem enviada".
- **Observado:** as gravações ficam no aparelho (às vezes no de quem conduz) e uma cópia segue para um contato de WhatsApp.
- **Impacto:** a voz dos participantes fica guardada sem necessidade.
- **Recomendação:** acrescentar ao roteiro: enviar para o próprio participante, e ao final "Apagar tudo" no Gravador e apagar a mensagem, com uma linha de consentimento verbal antes da tarefa 14.
- **Regressão sugerida:** item de checklist no fim do roteiro.
- **Responsável sugerido:** persona 02 de apoio (dona do teste de uso).

### [P3] Componentes empacotados no app sem crédito: pffft (no GTCRN), fft.js (no Pitchy) e as dependências indiretas e do Android

- **ID:** LIC-001
- **Status:** Confirmado
- **Confiança:** Alta para pffft e fft.js (lidos nos pacotes instalados); Média para o efeito jurídico.
- **Evidência:**
  - `node_modules/@sapphi-red/web-noise-suppressor/dist/gtcrn/workletProcessor.js:26-63`: o worklet que o app usa (`src/lib/ruido.ts:5`) traz o **pffft** (Dario Mambro, Hayati Ayguen, Julien Pommier e UCAR/NCAR), cuja licença diz: "Redistributions in binary form must reproduce the above copyright notice ... in the documentation and/or other materials provided with the distribution".
  - `node_modules/pitchy/package.json:51-52`: depende de `fft.js` (MIT, "Copyright Fedor Indutny, 2017", `fft.js/README.md:186`), que vai no bundle.
  - `src/lib/licencas.ts:19-160` não lista nenhum dos dois; `docs/licencas-de-terceiros.md:62` declara fora da lista as dependências indiretas do JS e do Rust; `src-tauri/gen/android/app/build.gradle.kts:109-113` (AndroidX, Material Components, Apache 2.0) não aparece em lugar nenhum.
- **Pré-condições:** nenhuma.
- **Passos:** comparar os créditos com os avisos nos arquivos empacotados.
- **Esperado:** os avisos que as licenças exigem nos materiais que acompanham o binário (a tela de créditos).
- **Observado:** o aviso do pffft só existe como comentário dentro do arquivo JS empacotado; o fft.js e as bibliotecas do Android não têm aviso visível.
- **Impacto:** pequeno no teste fechado; vira pendência obrigatória antes da loja (a própria documentação já reconhece, `docs/licencas-de-terceiros.md:62-64`).
- **Recomendação:** gerar a lista de avisos por ferramenta (npm, `cargo about` e o plugin de licenças do Gradle) e mostrá-la em Créditos; até lá, acrescentar à mão pffft e fft.js.
- **Regressão sugerida:** teste em `tests/licencas.test.ts` que falha se alguma dependência direta de `package.json` ou componente com aviso conhecido (pffft, fft.js) não tiver crédito.
- **Responsável sugerido:** persona 20 e 21 de apoio.

### [P3] Copyright do rnnoise-wasm e do gtcrn-wasm sem fonte verificável neste ambiente

- **ID:** LIC-002
- **Status:** Provável
- **Confiança:** Média. Os pacotes de origem não estão instalados, então não deu para conferir.
- **Evidência:** `docs/licencas-de-terceiros.md:57` diz que as linhas de copyright foram "lidas nos arquivos de licença dos pacotes instalados". Mas `@shiguredo/rnnoise-wasm` e `@sapphi-red/gtcrn-wasm` são só `devDependencies` do `web-noise-suppressor` (`node_modules/@sapphi-red/web-noise-suppressor/package.json:55-57`) e não estão em `node_modules`. O que o arquivo empacotado traz: `rnnoise/workletProcessor.js:1-7` ("@author: Shiguredo Inc. @license: Apache-2.0", sem as linhas BSD do RNNoise) e `gtcrn/workletProcessor.js:6` ("Copyright (c) 2024 Rong Xiaobin"). O app mostra `src/lib/licencas.ts:123` "Copyright (c) sapphi-red (gtcrn-wasm)", sem ano e sem fonte, e as linhas BSD do RNNoise (`:112`) sem origem registrada.
- **Pré-condições:** nenhuma.
- **Passos:** `ls node_modules/@shiguredo node_modules/@sapphi-red` (só `web-noise-suppressor`).
- **Esperado:** cada linha de copyright com a fonte registrada (arquivo e versão).
- **Observado:** a fonte declarada não existe neste ambiente.
- **Impacto:** pequeno; risco de crédito impreciso.
- **Recomendação:** conferir as linhas nos arquivos `LICENSE` dos repositórios `xiph/rnnoise`, `shiguredo/rnnoise-wasm` e `sapphi-red/gtcrn-wasm` nas versões usadas e registrar a fonte em `docs/licencas-de-terceiros.md`.
- **Regressão sugerida:** nenhuma automática; item de checklist ao trocar a versão do `web-noise-suppressor`.
- **Responsável sugerido:** responsável do projeto.

### [P3] README atribui os sons gravados ao FluidR3 (MIT); o banco atual é o GeneralUser GS

- **ID:** LIC-003
- **Status:** Confirmado
- **Confiança:** Alta.
- **Evidência:** `README.md:31` ("instrumentos gravados (FluidR3, licença MIT)"); `src/lib/realista.ts:1` (mesmo texto no comentário). Estado real: `docs/licencas-de-terceiros.md:44` (GeneralUser GS v2.0.3 desde 2026-11-15) e `:68-71` (FluidR3 retirado dos créditos); `src/lib/sons/manifesto.json` aponta para `sons-a9501573`.
- **Pré-condições:** nenhuma.
- **Passos:** ler o README, seção Recursos.
- **Esperado:** README com o banco e a licença atuais.
- **Observado:** banco e licença antigos.
- **Impacto:** atribuição errada no documento mais lido do repositório.
- **Recomendação:** trocar por "GeneralUser GS, de S. Christian Collins, licença própria que permite redistribuir" no README e no comentário de `realista.ts`.
- **Regressão sugerida:** nenhuma.
- **Responsável sugerido:** persona 22.

### [P3] O aviso "não oficial" só aparece em Ajustes; o primeiro acesso oferece o hinário sem ele

- **ID:** UI-001
- **Status:** Confirmado
- **Confiança:** Média (é uma questão de fluxo, não de defeito).
- **Evidência:** `src/routes/ajustes/+page.svelte:186-195` (o único lugar do aviso e do "Concordo"); `src/routes/+page.svelte:130` mostra `AvisoHinario` na tela inicial, que baixa o hinário (`src/lib/i18n/pt.ts:376-379`) sem citar que o app não é oficial.
- **Pré-condições:** primeira abertura.
- **Passos:** 1. Instalar e abrir. 2. Tocar em Baixar no aviso do hinário. 3. Usar o app sem abrir Ajustes.
- **Esperado:** o aviso de app independente visível antes (ou junto) do primeiro download de conteúdo.
- **Observado:** dá para usar o app inteiro sem ver o aviso.
- **Impacto:** pequeno; enfraquece a ressalva de não vínculo.
- **Recomendação:** mostrar a frase `sobre.aviso` no próprio `AvisoHinario` (ou numa tela de primeiro acesso).
- **Regressão sugerida:** e2e ou teste de componente: no primeiro acesso, o texto do aviso está no DOM da tela inicial.
- **Responsável sugerido:** persona 02 e 04 de apoio.

## Nenhum achado confirmado nestes pontos

- **Licença do código e conteúdo:** separadas com clareza em `README.md:12-21` e `:79-82`, `pt.ts:424` e `LICENSE`.
- **Sem conta, sem telemetria:** nenhuma chamada de rede além do plugin HTTP (`src-tauri/capabilities/default.json`, só `github.com/HyakoV3/biblioteca-musical-pacotes/releases/download/*`); o smplr lê só o Cache local (`src/lib/sons/armazenamento.ts:39-46`); os `console.warn` e `Log.w` não registram conteúdo de gravação.
- **Filtros de ruído locais:** `.wasm` e worklets saem do pacote npm por `?url` (`src/lib/ruido.ts:5-9`), sem CDN.
- **Contexto da gravação:** só número, título, tom, andamento e vozes (`src/lib/contexto.ts:15-27`); não leva letra.
- **Repositório e CI:** `.gitignore` exclui `content/`, `sons-fonte/`, chaves e `docs/privado/`; o histórico só adicionou arquivos de conteúdo fictícios (`src-tauri/exemplo/hinario.json`, fixtures do `mscx2json`); `release.yml:11` não usa `BM_PACOTE`.
- **Créditos em tela:** GeneralUser GS com a licença integral, Leipzig com a OFL e o nome reservado, MIT com a linha de copyright, Enéias sem afirmar licença; coberto por `tests/licencas.test.ts` (40 arquivos, 550 testes passando em `evidencias/vitest.txt`). Linhas de copyright de fflate, Pitchy, Svelte, web-noise-suppressor e Tauri batem com os arquivos de licença instalados.

## Checklist de liberação

| Item | Situação |
|---|---|
| Licença MIT do código separada dos direitos do conteúdo | Comprovado |
| Aviso "não oficial" na interface e na documentação | Comprovado (só em Ajustes, UI-001) |
| Autorização para distribuir hinário e partituras | **Pendente de prova** (DIR-001, DIR-002) |
| Autorização para distribuir os sons gravados | Comprovado (licença GeneralUser GS; texto integral não comparado com o original por falta de rede) |
| Créditos de ícones, fonte e bibliotecas diretas | Comprovado |
| Avisos de dependências indiretas e do Android | Pendente (LIC-001) |
| Sem conta, telemetria ou envio automático | Comprovado no código |
| Gravações só no aparelho | Pendente de prova em Android (PRIV-001) |
| Conteúdo protegido fora do Git e do CI | Comprovado |
| Minimização de dados no teste com músicos | Pendente (PRIV-004) |
| APK público sem conteúdo embutido | Comprovado para o CI (`release.yml:11`); o APK baixa o conteúdo público (DIR-001) |
| Publicação em loja | Não aplicável ainda (faixa interna em rascunho, `release.yml:195-218`) |

## Testes e verificações

| ID | Procedimento | Ambiente | Resultado | Evidência |
|---|---|---|---|---|
| T-01 | Comparar manifestos com a documentação de autorização | estático | Falhou | DIR-001 |
| T-02 | Procurar chamadas de rede no front e no Rust | estático | Passou | seção "Nenhum achado" |
| T-03 | Conferir créditos contra `package.json`, `Cargo.toml`, `build.gradle.kts` e os pacotes instalados | estático | Falhou em parte | LIC-001, LIC-002 |
| T-04 | Testes de `licencas.test.ts` | Vitest, rodado na preparação | Passou | `evidencias/vitest.txt` |
| T-05 | Backup automático das gravações | Android | Não executado | PRIV-001 |

## Testes não executados

- Backup e restauração das gravações (`bmgr`, transferência entre aparelhos): falta aparelho.
- Conteúdo de `cache/compartilhar/` depois de enviar e apagar: falta aparelho.
- Existência real dos assets de hinário e partituras no Release público e do link antigo do servidor: proibido usar a rede.
- Comparação byte a byte do texto da licença GeneralUser GS e do `Leipzig.woff2` com os originais: proibido usar a rede.
- Lista de arquivos de um APK de release (o que vai empacotado): proibido fazer build.

## Riscos a verificar

- Assets públicos de hinário e partituras existem e estão acessíveis: rede; persona 21.
- Backup das gravações (PRIV-001): aparelho; persona 18.
- Camadas de direitos do hinário (DIR-002): parecer jurídico; responsável.
- Fonte das linhas de copyright do RNNoise e do gtcrn-wasm (LIC-002): leitura dos repositórios; responsável.

## Plano de regressão

1. Teste que amarra manifesto não nulo a autorização registrada (DIR-001).
2. Teste de cobertura dos créditos contra as dependências diretas e componentes conhecidos (LIC-001).
3. Em Android real: backup e restauração sem gravações (PRIV-001) e "Apagar tudo" limpando o cache de envio (PRIV-002).

## Encaminhamentos e decisão

- **Outras personas a envolver:** 01 e 21 (DIR-001), 18 (PRIV-001, PRIV-002), 02 (PRIV-004, UI-001), 20 (LIC-001), 22 (LIC-003), 16 (PRIV-003).
- **Pendências do responsável:** decidir sobre os manifestos e os assets públicos; registrar a autorização (e as demais camadas de direitos); conferir as linhas de copyright do LIC-002.
- **Recomendação de aceite:** aceite para o teste fechado só depois de tirar hinário e partituras do link público; reprovação para release público ou loja até haver autorização registrada.

## Veredito da persona

Aceite com condições para o teste fechado; reprovação para publicação aberta. O código cumpre as promessas de privacidade que dá para conferir sem aparelho, e os créditos em tela estão bem feitos. O problema central é de distribuição: os manifestos embutidos no app apontam para o hinário e as partituras num repositório público, contra a regra que a própria documentação estabelece enquanto a autorização não vem.

## Para o coordenador (00)

**As 5 coisas mais importantes:**

1. DIR-001 (P1): hinário e partituras (480 hinos) apontados para Release público sem autorização registrada; a documentação se contradiz sobre isso.
2. DIR-002 (P2): mesmo com o Enéias, falta mapear os titulares de letra, música e edição.
3. PRIV-001 (P2): backup automático do Android não desligado; pode contradizer "as gravações ficam só neste aparelho".
4. LIC-001 (P3): pffft e fft.js empacotados sem crédito; dependências indiretas e do Android fora da lista.
5. PRIV-004 (P3): o roteiro de teste com músicos deixa a voz dos participantes guardada e enviada.

**Possível duplicação:** DIR-001 com a 21 (o que o release distribui) e a 01 (estágio de entrega); PRIV-001 e PRIV-002 com a 18 e a 14 (manifesto Android, FileProvider); LIC-003 com a 22 (documentação); UI-001 com a 02 e a 04.

**Tratar primeiro:** DIR-001, porque basta voltar dois manifestos para `"pacote": null` e tirar os assets do ar para eliminar a exposição. Depois o PRIV-001, que se resolve com uma regra de backup no manifesto Android.
