# Changelog

## [1.6.0] (2027-01-02)

### Mudanças

#### Novidades

* 'Verificar agora' no topo do cartão Conteúdo, largura total e círculo de estado (#825)

#### Correções

* manifesto aponta para o hinário 247f6d6d (palavras do Final de volta ao verso nos hinos 63, 97 e 337; artefatos _- e lacuna do 251) (#823)
* o inglês usa "Only my voice" também no player (antes "Just my voice"), ref. #818 (#819)

#### Documentação

* hinário 247f6d6d publicado e índice atualizado; outros tons conferidos (#824)
* hinário, palavras do Final (63, 97, 337), lacuna do 251 e artefatos _- feitos no pacote local; faltam 159, 61, karaokê, publicação e os outros tons (#822)
* pendência do hinário com palavras que foram parar no Final (63, 97, 337 e 251) (#821)
* registro das postagens de 2027-01-01 na I-74 (r/betatests, r/ActuallyOpenSource, comentário sobre o nome da voz e repostagens descartadas) (#820)
* lição da I-74 com o ban do r/flossdroid (sem UTM nos links, capturas de tela e fontes aprovadas) (#814)
* registro da I-74 com o ban no r/flossdroid, a mensagem ao moderador e a pausa nas postagens (#813)
* registro da I-74 com a remoção no r/fossdroid e a postagem no r/flossdroid (#812)
* revisão da I-74 com pesquisa (awesome-tauri, Baixar tudo, Mastodon, subreddits de instrumento e riscos novos) (#811)
* contribuir com músicas (modelo de issue, regra no CONTRIBUTING e ideia I-75) (#810)

#### Manutenção

* bump the tudo group with 6 updates (#817)
* bump taiki-e/install-action (#816)
* bump zip in /src-tauri in the tudo group (#815)

<!-- tezcat: bibliotecamusical v1.6.0 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ✅ **SRP** (Single Responsibility Principle).
* ✅ **OCP** (Open/Closed Principle).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ✅ **DIP** (Dependency Inversion Principle).
* ✅ **Clean Code** (tamanho, nesting, parâmetros).

* 🟢 Score médio **99.8/100** — 790/790 classe(s) aprovada(s).

## [1.5.1] (2026-12-31)

### Mudanças

#### Correções

* a opção de silêncio vai para Ajustes e a primeira gravação pergunta se a pessoa quer (#808)
* a opção de silêncio usa o interruptor do app, não uma caixa de seleção (#807)

<!-- tezcat: bibliotecamusical v1.5.1 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ✅ **SRP** (Single Responsibility Principle).
* ✅ **OCP** (Open/Closed Principle).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ✅ **DIP** (Dependency Inversion Principle).
* ✅ **Clean Code** (tamanho, nesting, parâmetros).

* 🟢 Score médio **99.8/100** — 790/790 classe(s) aprovada(s).

## [1.5.0] (2026-12-30)

### Mudanças

#### Novidades

* silencia o celular enquanto grava e restaura ao parar (#805)

#### Correções

* rodapé Fonte com várias coleções mostra o total (#804)

<!-- tezcat: bibliotecamusical v1.5.0 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ✅ **SRP** (Single Responsibility Principle).
* ✅ **OCP** (Open/Closed Principle).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ✅ **DIP** (Dependency Inversion Principle).
* ✅ **Clean Code** (tamanho, nesting, parâmetros).

* 🟢 Score médio **99.8/100** — 789/789 classe(s) aprovada(s).

## [1.4.0] (2026-12-30)

### Mudanças

#### Novidades

* voltar volta uma tela e, na Biblioteca, dois toques para sair (#802)

#### Documentação

* README, SECURITY e CONTRIBUTING dizem que o app está na Google Play (3 idiomas) (#801)

<!-- tezcat: bibliotecamusical v1.4.0 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ✅ **SRP** (Single Responsibility Principle).
* ✅ **OCP** (Open/Closed Principle).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ✅ **DIP** (Dependency Inversion Principle).
* ✅ **Clean Code** (tamanho, nesting, parâmetros).

* 🟢 Score médio **99.8/100** — 783/783 classe(s) aprovada(s).

## [1.3.6] (2026-12-24)

### Mudanças

#### Novidades

* botão "Verificar agora" em Ajustes > Conteúdo: consulta o índice de pacotes na hora, no máximo de 15 em 15 minutos, e mostra numa linha se há pacotes novos, se está tudo em dia ou se não há conexão
* a consulta automática do índice passa de 24 h para 48 h, e uma consulta que falhou (sem rede) não gasta mais o prazo: o app tenta de novo na próxima abertura, com pausa de 15 minutos entre tentativas

<!-- tezcat: bibliotecamusical v1.3.6 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ✅ **SRP** (Single Responsibility Principle).
* ✅ **OCP** (Open/Closed Principle).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ✅ **DIP** (Dependency Inversion Principle).
* ✅ **Clean Code** (tamanho, nesting, parâmetros).

* 🟢 Score médio **99.8/100** — 779/779 classe(s) aprovada(s).

## [1.3.5] (2026-12-23)

Inclui as mudanças da 1.3.3 e da 1.3.4 (versões de teste, não publicadas na Play).

### Mudanças

#### Novidades

* contexto das gravações em caixa de código com botão de copiar; o resumo fica na mesma linha (#794)
* créditos por obra em accordion fechado, um aberto por vez, sem a linha de risco (aba Ouvir e Ajustes > Créditos) (#795)
* a lista de hinos em coleções num accordion, só com mais de um pacote importado (#789, #790)
* hinos de coleção sem número não mostram o número (busca, ficha, miniplayer, gravações, créditos) (#791)
* pacotes extras de hinos baixáveis (Natal e Hinos tradicionais): um cartão por pacote em Ajustes > Conteúdo (baixar, atualizar e remover) (#779)
* oferta dos pacotes extras de hinos na etapa "Quer baixar conteúdo?" do primeiro uso (#782)
* aviso do pacote de exemplo cita os pacotes extras de hinos quando o índice os oferece (#785)
* hinos dos pacotes extras na lista, no hino, nas gravações e no Só a minha voz (#780)
* atribuição e risco de direitos por obra na ficha do hino e em Créditos (#781)
* linha de pacotes extras em Versão e estado (id, hinos, faixa, versão e atualização) (#783)
* primeiro uso: Voltar pequeno e Agora não ocupando o resto da linha na etapa 3 (#769)

#### Código

* hinario.numerado opcional no pacote (ausente = true), lido pelo leitor Rust e tolerante a valor malformado (#788)
* lista simples só com os exemplos, teste e2e (#792)
* instalar, atualizar e remover vários pacotes extras de hinos sem tocar nos outros (Rust) (#778)
* pacotes[] opcional no índice remoto (#777)
* crédito, licença e risco por hino e licença/faixa do pacote, opcionais e retrocompatíveis (#776)
* congela o contrato do formato (fixture do conversor no app e teste do exemplo) (#770)
* teste do invariante da faixa dos pacotes extras (#783)
* o leitor real aceita o hinario.json gerado de um pacote extra (#784)
* pacotes extras de hinos num Chrome de verdade, teste e2e (#786)
* gerador de pacotes aceita --fontes, --id, --nome e --saida (#764)

#### Conteúdo

* Abide With Me (Eventide), Silent Night em alemão (transcrição própria da edição de 1908), Adeste Fideles e A Mighty Fortress para o pacote de hinos tradicionais (#766, #768, #767, #765)

#### Dependências

* svelte 5.61.1 para 5.62.0 (#762)
* grupo tudo: 5 atualizações (#760) e 3 em src-tauri, incluindo o Tauri (#758)
* taiki-e/install-action (#759)
* dependabot passa a rodar uma vez por mês (#761)

#### Documentação

* lista em coleções em funcionalidades.md (#792)
* desenho e contrato dos pacotes extras de hinos (#775)
* adendo da I-72 com os achados de direitos e do suporte técnico (2026-12-22) (#763)

#### Migração

* a geração dos pacotes migra para o repositório de pacotes: fontes (#771), scripts de montagem e docs (#772), geradores, conversor mscx2json e pipeline de sons (#773), links, créditos e pesquisa de domínio público (#774)

<!-- tezcat: bibliotecamusical v1.3.5 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ✅ **SRP** (Single Responsibility Principle).
* ✅ **OCP** (Open/Closed Principle).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ✅ **DIP** (Dependency Inversion Principle).
* ✅ **Clean Code** (tamanho, nesting, parâmetros).

* 🟢 Score médio **99.8/100** — 776/776 classe(s) aprovada(s).

## [1.3.4] (2026-12-23)

Inclui as mudanças da 1.3.3 (versão de teste, não publicada na Play).

### Mudanças

#### Novidades

* a lista de hinos em coleções num accordion, só com mais de um pacote importado (#789, #790)
* hinos de coleção sem número não mostram o número (busca, ficha, miniplayer, gravações, créditos) (#791)
* pacotes extras de hinos baixáveis: um cartão por pacote em Ajustes > Conteúdo (baixar, atualizar e remover) (#779)
* oferta dos pacotes extras de hinos na etapa "Quer baixar conteúdo?" do primeiro uso (#782)
* aviso do pacote de exemplo cita os pacotes extras de hinos quando o índice os oferece (#785)
* hinos dos pacotes extras na lista, no hino, nas gravações e no Só a minha voz (#780)
* atribuição e risco de direitos por obra na ficha do hino e em Créditos (#781)
* linha de pacotes extras em Versão e estado (id, hinos, faixa, versão e atualização) (#783)
* primeiro uso: Voltar pequeno e Agora não ocupando o resto da linha na etapa 3 (#769)

#### Código

* hinario.numerado opcional no pacote (ausente = true), lido pelo leitor Rust e tolerante a valor malformado (#788)
* lista simples só com os exemplos, teste e2e (#792)
* instalar, atualizar e remover vários pacotes extras de hinos sem tocar nos outros (Rust) (#778)
* pacotes[] opcional no índice remoto (#777)
* crédito, licença e risco por hino e licença/faixa do pacote, opcionais e retrocompatíveis (#776)
* congela o contrato do formato (fixture do conversor no app e teste do exemplo) (#770)
* teste do invariante da faixa dos pacotes extras (#783)
* o leitor real aceita o hinario.json gerado de um pacote extra (#784)
* pacotes extras de hinos num Chrome de verdade, teste e2e (#786)
* gerador de pacotes aceita --fontes, --id, --nome e --saida (#764)

#### Conteúdo

* Abide With Me (Eventide), Silent Night em alemão (transcrição própria da edição de 1908), Adeste Fideles e A Mighty Fortress para o pacote de hinos tradicionais (#766, #768, #767, #765)

#### Dependências

* svelte 5.61.1 para 5.62.0 (#762)
* grupo tudo: 5 atualizações (#760) e 3 em src-tauri, incluindo o Tauri (#758)
* taiki-e/install-action (#759)
* dependabot passa a rodar uma vez por mês (#761)

#### Documentação

* lista em coleções em funcionalidades.md (#792)
* desenho e contrato dos pacotes extras de hinos (#775)
* adendo da I-72 com os achados de direitos e do suporte técnico (2026-12-22) (#763)

#### Migração

* a geração dos pacotes migra para o repositório de pacotes: fontes (#771), scripts de montagem e docs (#772), geradores, conversor mscx2json e pipeline de sons (#773), links, créditos e pesquisa de domínio público (#774)

<!-- tezcat: bibliotecamusical v1.3.4 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ✅ **SRP** (Single Responsibility Principle).
* ✅ **OCP** (Open/Closed Principle).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ✅ **DIP** (Dependency Inversion Principle).
* ✅ **Clean Code** (tamanho, nesting, parâmetros).

* 🟢 Score médio **99.8/100** — 773/773 classe(s) aprovada(s).

## [1.3.3] (2026-12-23)

### Mudanças

#### Novidades

* pacotes extras de hinos baixáveis: um cartão por pacote em Ajustes > Conteúdo (baixar, atualizar e remover) (#779)
* oferta dos pacotes extras de hinos na etapa "Quer baixar conteúdo?" do primeiro uso (#782)
* aviso do pacote de exemplo cita os pacotes extras de hinos quando o índice os oferece (#785)
* hinos dos pacotes extras na lista, no hino, nas gravações e no Só a minha voz (#780)
* atribuição e risco de direitos por obra na ficha do hino e em Créditos (#781)
* linha de pacotes extras em Versão e estado (id, hinos, faixa, versão e atualização) (#783)
* primeiro uso: Voltar pequeno e Agora não ocupando o resto da linha na etapa 3 (#769)

#### Código

* instalar, atualizar e remover vários pacotes extras de hinos sem tocar nos outros (Rust) (#778)
* pacotes[] opcional no índice remoto (#777)
* crédito, licença e risco por hino e licença/faixa do pacote, opcionais e retrocompatíveis (#776)
* congela o contrato do formato (fixture do conversor no app e teste do exemplo) (#770)
* teste do invariante da faixa dos pacotes extras (#783)
* o leitor real aceita o hinario.json gerado de um pacote extra (#784)
* pacotes extras de hinos num Chrome de verdade, teste e2e (#786)
* gerador de pacotes aceita --fontes, --id, --nome e --saida (#764)

#### Conteúdo

* Abide With Me (Eventide), Silent Night em alemão (transcrição própria da edição de 1908), Adeste Fideles e A Mighty Fortress para o pacote de hinos tradicionais (#766, #768, #767, #765)

#### Dependências

* svelte 5.61.1 para 5.62.0 (#762)
* grupo tudo: 5 atualizações (#760) e 3 em src-tauri, incluindo o Tauri (#758)
* taiki-e/install-action (#759)
* dependabot passa a rodar uma vez por mês (#761)

#### Documentação

* desenho e contrato dos pacotes extras de hinos (#775)
* adendo da I-72 com os achados de direitos e do suporte técnico (2026-12-22) (#763)

#### Migração

* a geração dos pacotes migra para o repositório de pacotes: fontes (#771), scripts de montagem e docs (#772), geradores, conversor mscx2json e pipeline de sons (#773), links, créditos e pesquisa de domínio público (#774)

<!-- tezcat: bibliotecamusical v1.3.3 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ✅ **SRP** (Single Responsibility Principle).
* ✅ **OCP** (Open/Closed Principle).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ✅ **DIP** (Dependency Inversion Principle).
* ✅ **Clean Code** (tamanho, nesting, parâmetros).

* 🟢 Score médio **99.8/100** — 762/762 classe(s) aprovada(s).

## [1.3.2] (2026-12-21)

### Mudanças

#### Novidades

* primeiro uso: frase curta da etapa da voz cabe em uma linha (#755)
* primeiro uso: botão Voltar na etapa 3 do assistente (#754)
* Ajustes: troca rápida e notas com texto curto e ícone de informação; dicas de gesto em uma linha (#753)
* Gravador: texto curto em uma linha com ícone de informação (#752)
* primeiro uso: texto curto em uma linha com ícone de informação nas etapas do assistente (#751)
* player e Afinador: laço e textos curtos em uma linha com ícone de informação (#750)
* Ajustes: ajudas de Gravação e Minha música em uma linha com ícone de informação (#749)
* primeiro uso: etapa da voz com texto curto e explicação no ícone de informação (#747)
* primeiro uso: botões da etapa do tom em duas colunas (#746)
* Ajustes: texto curto com ícone de informação na seção Conteúdo (#745)
* primeiro uso: etapa 3 com uma linha por item e explicação no ícone de informação (#744)
* miniplayer: título em uma linha com reticências (#743)

#### Código

* componente LinhaComInfo, frase curta em uma linha com ícone de informação (#748)

#### Documentação

* registra a pendência de automatizar o envio do AAB à Play Store (#756)

<!-- tezcat: bibliotecamusical v1.3.2 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ✅ **SRP** (Single Responsibility Principle).
* ✅ **OCP** (Open/Closed Principle).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ✅ **DIP** (Dependency Inversion Principle).
* ✅ **Clean Code** (tamanho, nesting, parâmetros).

* 🟢 Score médio **99.8/100** — 916/916 classe(s) aprovada(s).

## [1.3.1] (2026-12-21)

### Mudanças

#### Novidades

* sugere o download por escolha e remove o "Baixar tudo" (#741)
* hinário 0b228d0e com a fórmula de compasso (I-68) (#735)

#### Código

* zera os últimos WARN e a duplicação do strict (#731)

#### Documentação

* registra a pendência de publicar no F-Droid (#740)
* registra a ideia I-74, divulgação e distribuição do app (#739)
* registra os links dos vídeos de divulgação no YouTube (#738)
* registra os textos da ficha da Play, o vídeo e a ordem das capturas (#737)
* registra a publicação do índice remoto (#736)
* registra a ideia I-73, partitura no tom transposto (#733)
* alinha README.en e README.es ao README em português (#734)
* alinha a tela Sobre e as docs ao texto da ficha da Play (#732)

<!-- tezcat: bibliotecamusical v1.3.1 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ✅ **SRP** (Single Responsibility Principle).
* ✅ **OCP** (Open/Closed Principle).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ✅ **DIP** (Dependency Inversion Principle).
* ✅ **Clean Code** (tamanho, nesting, parâmetros).

* 🟢 Score médio **99.8/100** — 910/910 classe(s) aprovada(s).

## [1.3.0] (2026-12-20)

### Mudanças

#### Novidades

* ícone novo do app (fase 2 sem a faixa dourada) (#724)
* compassos compostos no clique e na contagem (etapa 3) (#722)
* o tom do instrumento acompanha Ajustes sem reabrir a aba e teste de reaplicarPadraoDeVoz (I-71) (#721)
* explicação da contagem e do clique atrás do ⓘ (I-68) (#712)
* clique durante o hino nos compassos simples (I-68, etapa 2) (#711)
* contagem de entrada antes de tocar (I-68, etapa 1) (#710)

#### Código

* fábrica de interruptores e módulos por assunto (#726)
* extrai InterruptorComAjuda e enxuga PrimeiroUso e reproducaoLaco (#729)
* extras e limpeza do hinário e simulação do ícone em módulos próprios (#728)
* separa idiomas e textos do estado reativo; ganho do solo em módulo próprio (#727)
* opções nomeadas em cliquesDaParte, helpers e teste com it.each (Tezcat) (#725)

#### Documentação

* I-72, páginas de rosto dos hinários dos arranjos da amostra (#720)
* I-72, amostra de 25 hinos do Open Hymnal e correção da contagem (#719)
* I-72, quantitativos por classe e por categoria no relatório 14 (#718)
* I-72, classificação A a E das obras mais firmes (#717)
* I-72, segunda rodada de conferência (tradutores, cívicos, militares, hinos nacionais) (#716)
* I-72, óbitos dos hinos cívicos (Braga, Miguez, Nepomuceno e outros) (#715)
* I-72, relatório da rodada de conferência (2026-12-20) (#714)
* I-72, decisões de 2026-12-20 (licenças, prazo, monofônico, harmonização, Hino Nacional) (#713)

#### Testes

* espera por estado em vez de tempo fixo em 3 testes instáveis (#723)

<!-- tezcat: bibliotecamusical v1.3.0 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ✅ **SRP** (Single Responsibility Principle).
* ✅ **OCP** (Open/Closed Principle).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ✅ **DIP** (Dependency Inversion Principle).
* ⚠️ **Clean Code** (tamanho, nesting, parâmetros) — 3 aviso(s).

* 🟢 Score médio **99.8/100** — 907/907 classe(s) aprovada(s).

## [1.2.0] (2026-12-19)

### Mudanças

#### Novidades

* tela de primeiro uso, Meu tom e minha voz e voz padrão do Só a minha voz (I-71) (#708)
* opção Automático em Ajustes e inglês como reserva (I-71) (#707)

#### Correções

* a busca fixa sobe 1 px por baixo da barra, sem a fresta por onde os hinos apareciam (#706)

#### Documentação

* relatórios da pesquisa de domínio público (12 temas e a triagem da Harpa), com as perguntas em aberto reunidas (#705)
* I-72, acervo de domínio público (síntese de 12 pesquisas) (#704)
* I-64, adendo com a triagem das melodias da Harpa (#703)

<!-- tezcat: bibliotecamusical v1.2.0 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ⚠️ **SRP** (Single Responsibility Principle) — 2 aviso(s).
* ✅ **OCP** (Open/Closed Principle).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ✅ **DIP** (Dependency Inversion Principle).
* ⚠️ **Clean Code** (tamanho, nesting, parâmetros) — 2 aviso(s).

* 🟢 Score médio **99.8/100** — 893/893 classe(s) aprovada(s).

## [1.1.0] (2026-12-18)

### Mudanças

#### Novidades

* a busca da lista de hinos fica fixa abaixo da barra, e os hinos passam por baixo dela (#699)

#### Correções

* a abinha do ⓘ encaixa na pílula sem as pontas passando (#701)

#### Documentação

* I-71, a voz da tela inicial preenche o "Só a minha voz" (#700)
* I-71, configuração inicial (instrumento, tom e idioma), com a revisão do Opus (#698)
* símbolos de depuração do AAB (tentativas e próximo passo) (#697)

<!-- tezcat: bibliotecamusical v1.1.0 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ✅ **SRP** (Single Responsibility Principle).
* ✅ **OCP** (Open/Closed Principle).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ✅ **DIP** (Dependency Inversion Principle).
* ✅ **Clean Code** (tamanho, nesting, parâmetros).

* 🟢 Score médio **99.8/100** — 888/888 classe(s) aprovada(s).

## [1.0.0] (2026-12-18)

### Mudanças

#### Correções

* ícones do Afinador mais visíveis e inicial da voz do solo na caixinha de Vozes (#694)
* a abinha do ⓘ do Reduzir ruído fica mais estreita (1.75rem em vez de 2.75rem) (#693)
* o interruptor do laço se chama Acelerar (Speed up) (#692)

#### Documentação

* registra o flake do e2e do Metrônomo a 240 bpm (9 cliques em vez de 10) (#691)
* o cartão de Ajustes se chama Qualidade do som (não Modo leve) e um link do arquivo morto aponta para o lugar certo (#690)

<!-- tezcat: bibliotecamusical v1.0.0 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ✅ **SRP** (Single Responsibility Principle).
* ✅ **OCP** (Open/Closed Principle).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ✅ **DIP** (Dependency Inversion Principle).
* ✅ **Clean Code** (tamanho, nesting, parâmetros).

* 🟢 Score médio **99.8/100** — 888/888 classe(s) aprovada(s).

## [0.3.48] (2026-12-18)

### Mudanças

#### Novidades

* ajustes do "Subir aos poucos" com os controles do app (I-66) (#685)
* "Só a minha voz" vira uma linha com modal para escolher a voz (I-67) (#686)
* ⓘ do Reduzir ruído vira abinha colada na pílula (#683)
* botão do laço só com o ícone, entre os dois tempos (#684)

#### Correções

* resumo do contexto na linha de tempo, tamanho e codec (#682)

#### Código

* zera os 2 avisos (OCP e duplicação nos testes) (#688)

#### Documentação

* fecha a rodada de ajustes de interface e registra Tezcat e pendências (#687)
* fecha as pendências de e2e resolvidas (rolagem a 320 px, grade do afinador e os dois flakes) (#681)

#### Testes

* confere a 320 px que as abas não rolam para o lado e a grade das 12 tonalidades do afinador (#680)
* espera por condição no "Ouvir" do Afinador e na rolagem suave (flakes) (#679)

<!-- tezcat: bibliotecamusical v0.3.48 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ✅ **SRP** (Single Responsibility Principle).
* ✅ **OCP** (Open/Closed Principle).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ✅ **DIP** (Dependency Inversion Principle).
* ✅ **Clean Code** (tamanho, nesting, parâmetros).

* 🟢 Score médio **99.8/100** — 888/888 classe(s) aprovada(s).

## [0.3.47] (2026-12-17)

### Mudanças

#### Novidades

* instrumento em qualquer das 12 tonalidades (I-61) (#674)
* subir o andamento aos poucos a cada volta do laço (I-66) (#673)

#### Correções

* o botão de troca rápida desvia da faixa "Gravando" em vez de cobri-la (I-49) (#668)
* "Ouvir" para o metrônomo quando não há fone (I-32, I-35) (#669)
* "Só a minha voz" lembra a voz ao marcar Desligado (I-67) (#664)

#### Documentação

* fecha as ideias I-61, I-66, I-69 e I-70 e atualiza as pendências (#676)
* I-70, CI/CD mais rápido e mais enxuto (ideia revisada por um Opus 5) (#670)

#### Testes

* teste de caracterização de timbres mais rápido (#677)
* cobre o zoom com a curva da ligadura acesa (I-12, I-26) (#667)
* testes de componentes Svelte com mount e jsdom (#666)
* o karaokê escolhe portas livres em vez das fixas 5199 e 9340 (#663)

#### Automação

* a variável IOS_HOSPEDADO só desliga o iOS das PRs; a tag continua gerando o .ipa (#675)
* iOS hospedado só com IOS_HOSPEDADO (#672)
* Node sem cache do npm e grupo de concorrência por commit na main (#671)
* conferir a árvore limpa antes de compilar (commit do app sem +) (#665)

<!-- tezcat: bibliotecamusical v0.3.47 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ✅ **SRP** (Single Responsibility Principle).
* ⚠️ **OCP** (Open/Closed Principle) — 1 aviso(s).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ✅ **DIP** (Dependency Inversion Principle).
* ✅ **Clean Code** (tamanho, nesting, parâmetros).

* 🟢 Score médio **99.8/100** — 888/888 classe(s) aprovada(s).

## [0.3.46] (2026-12-17)

### Mudanças

#### Novidades

* botões de Qualidade do som só com a taxa e ajuda atrás do ⓘ (I-69) (#659)
* resultado em Markdown numa caixa de código com botão de copiar (#660)
* "Só a minha voz" com 3 botões (Destacar | Desligado | Omitir), e Desligado volta a todas as vozes sem abrir o cartão (I-67) (#661)

<!-- tezcat: bibliotecamusical v0.3.46 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ✅ **SRP** (Single Responsibility Principle).
* ⚠️ **OCP** (Open/Closed Principle) — 1 aviso(s).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ✅ **DIP** (Dependency Inversion Principle).
* ✅ **Clean Code** (tamanho, nesting, parâmetros).

* 🟢 Score médio **99.8/100** — 868/868 classe(s) aprovada(s).

## [0.3.45] (2026-12-17)

### Mudanças

#### Novidades

* "Só a minha voz" vira acordeão, com Destacar e Tirar sempre à vista (I-67) (#657)
* qualidade do som em 4 níveis, com leve como padrão (I-69) (#656)

#### Automação

* runners locais e code review em runner dedicado (#655)

<!-- tezcat: bibliotecamusical v0.3.45 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ✅ **SRP** (Single Responsibility Principle).
* ⚠️ **OCP** (Open/Closed Principle) — 1 aviso(s).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ✅ **DIP** (Dependency Inversion Principle).
* ✅ **Clean Code** (tamanho, nesting, parâmetros).

* 🟢 Score médio **99.8/100** — 866/866 classe(s) aprovada(s).

## [0.3.44] (2026-12-15)

### Mudanças

#### Novidades

* notas do release em português, inglês e espanhol (#647)

#### Correções

* letras dos hinos 61, 62 e 189 (hinário 7cfb32af) (#648)

#### Manutenção

* bump the tudo group with 2 updates (#653)
* bump gradle-wrapper (#652)
* bump the tudo group with 4 updates (#651)
* bump the tudo group in /src-tauri with 2 updates (#650)
* bump the tudo group in /tools/mscx2json with 2 updates (#649)

<!-- tezcat: bibliotecamusical v0.3.44 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ✅ **SRP** (Single Responsibility Principle).
* ⚠️ **OCP** (Open/Closed Principle) — 1 aviso(s).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ✅ **DIP** (Dependency Inversion Principle).
* ✅ **Clean Code** (tamanho, nesting, parâmetros).

* 🟢 Score médio **99.8/100** — 862/862 classe(s) aprovada(s).

## [0.3.43] (2026-12-08)

### Mudanças

#### Novidades

* coros 1 a 6 (hinos 481 a 486) no hinário e nas partituras (#644)
* atalho "Só a minha voz" com memória por hino (I-67) (#637)

#### Correções

* o CHANGELOG lista todas as mudanças, sem o marcador "… e mais N" (#642)

#### Código

* catraca do Tezcat em --fail-on warn e duplicação zerada (#643)

#### Documentação

* tira o 'tauri android init' (o projeto Android já está no repositório) (#645)
* atualização geral em 2026-12-08 (rc40 a rc42, Tezcat sem dívida, pendências fechadas) (#641)
* I-52 implementada e I-16, I-18, I-51 e I-65 conferidas no aparelho (#636)

#### Manutenção

* bump org.jetbrains.kotlin:kotlin-gradle-plugin (#640)
* bump the tudo group with 8 updates (#638)
* bump taiki-e/install-action (#639)

<!-- tezcat: bibliotecamusical v0.3.43 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ✅ **SRP** (Single Responsibility Principle).
* ✅ **OCP** (Open/Closed Principle).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ✅ **DIP** (Dependency Inversion Principle).
* ✅ **Clean Code** (tamanho, nesting, parâmetros).

* 🟢 Score médio **99.8/100** — 862/862 classe(s) aprovada(s).

## [0.3.42] (2026-12-07)

### Mudanças

#### Novidades

* um assunto por cartão, Notas e oitavas à parte e Troca rápida dentro da Aparência (I-65) (#627)
* intensidade interna dos filtros de ruído, escala 1 a 12 na compilação (I-51) (#626)
* a queda da RAM livre durante o teste, que pega a WebView (LEVE-13b) (#624)

#### Desempenho

* partituras do exemplo comprimidas no binário (APK universal 1,3 MiB menor, I-45) (#625)

#### Código

* aCadaQuadro e consulta de mídia num lugar só (lote 2 das duplicações) (#630)
* apoio comum aos testes de tools/ e hino de duas estrofes no Rust (lote 5 das duplicações) (#634)
* SHA-256 em hex, prng e liberação do diagnóstico em helpers (lote 4) (#632)
* leitura e gravação no aparelho num módulo só (armazenamento.ts) (#633)
* BotaoInfo nos 3 ⓘ, rótulo e grupo segmentado em comum.css e opcoesComAutomatico (#631)

#### Documentação

* rascunho revisado de I-66 (laço progressivo), I-67 (só a minha voz) e I-68 (contagem e clique) (#629)
* pesquisa da I-44, sem tradução em português provada (#628)

<!-- tezcat: bibliotecamusical v0.3.42 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ✅ **SRP** (Single Responsibility Principle).
* ✅ **OCP** (Open/Closed Principle).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ✅ **DIP** (Dependency Inversion Principle).
* ✅ **Clean Code** (tamanho, nesting, parâmetros).

* 🟢 Score médio **99.8/100** — 856/856 classe(s) aprovada(s).

## [0.3.41] (2026-12-07)

### Mudanças

#### Novidades

* repetir um trecho em laço, a tela (I-16, parte 2) (#620)
* motor do laço que repete um trecho, sem tela (I-16, parte 1) (#618)
* pular uma parte inteira no miniplayer e no player (I-18) (#619)
* modo leve sugerido em aparelho com pouca RAM (LEVE-08) (#615)
* mede a memória (RAM total, livre, do app e pressão) (LEVE-13) (#616)

#### Correções

* o piso de ruído alto só invalida resultado negativo (tons a 45 dB saíam inconclusivo) (#617)

#### Documentação

* LEVE-13, o Diagnóstico de som passa a medir a memória (RAM total, livre, do app e pressão) (#614)

#### Manutenção

* zera o último aviso (clone de montagem em tests/lacoDoTrecho.test.ts) (#621)
* esvazia o baseline (0 avisos; a catraca passa a exigir zero) (#613)

<!-- tezcat: bibliotecamusical v0.3.41 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ✅ **SRP** (Single Responsibility Principle).
* ✅ **OCP** (Open/Closed Principle).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ✅ **DIP** (Dependency Inversion Principle).
* ✅ **Clean Code** (tamanho, nesting, parâmetros).

* 🟢 Score médio **99.8/100** — 844/844 classe(s) aprovada(s).

## [0.3.40] (2026-12-07)

### Mudanças

#### Novidades

* cartões na ordem do uso: interface, conteúdo, som, gravação e suporte (#575)
* (Científica) e (Yamaha) viram subtítulo menor sob a numeração das oitavas (#574)

#### Correções

* serde_json 1.0.157 (RUSTSEC-2026-0649 e RUSTSEC-2026-0650) (#599)
* varre a pasta de preparo órfã ao carregar o hinário (#583)
* guarda de tamanho do zip nos manifestos e achar_musescore com lista e Windows (#577)

#### Código

* zera os últimos avisos (aninhamento em linhasDoHino e em Gravador.comecar) (#611)
* rodada 2 B — TS restante (#610)
* rodada 2 C — comandos Tauri, Kotlin e Python (#609)
* tn e funções de notacao recebem objeto (rodada 2 A) (#608)
* lote 8 — Rust (src-tauri e mscx2json), Kotlin e sonda-webkit (#607)

… e mais 32 mudança(s).

<!-- tezcat: bibliotecamusical v0.3.40 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ✅ **SRP** (Single Responsibility Principle).
* ✅ **OCP** (Open/Closed Principle).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ✅ **DIP** (Dependency Inversion Principle).
* ✅ **Clean Code** (tamanho, nesting, parâmetros).

* 🟢 Score médio **99.8/100** — 816/816 classe(s) aprovada(s).

## [0.3.39] (2026-12-06)

### Mudanças

#### Novidades

* Liberar espaço vai para Ajustes e os botões do lote ocupam a largura toda (#566)
* letras S C T B no resumo das vozes (#564)
* botões de largura total e explicações atrás do ⓘ (#565)

#### Correções

* sem puxar para atualizar nem elástico de fim de rolagem (overscroll-behavior e OVER_SCROLL_NEVER) (#568)

#### Desempenho

* escapar escreve direto no buffer, sem alocar por caractere (#567)

#### Documentação

* cada assunto em um só arquivo, com link nas cópias (#563)
* resumo com datas das implementadas e contagens de testes em operacao.md (#562)
* pendências da seção 7 (segunda metade) conferidas com o código e as PRs (#561)
* confere as seções 9 a 11 das pendências (Google Play, aparelho e responsável) (#559)
* confere a seção 12 do roadmap de pendências (480 hinos, iOS e direitos) (#556)

… e mais 7 mudança(s).

<!-- tezcat: bibliotecamusical v0.3.39 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ⚠️ **SRP** (Single Responsibility Principle) — 44 aviso(s).
* ⚠️ **OCP** (Open/Closed Principle) — 49 aviso(s).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ⚠️ **DIP** (Dependency Inversion Principle) — 7 aviso(s).
* ⚠️ **Clean Code** (tamanho, nesting, parâmetros) — 343 aviso(s).

* 🟢 Score médio **98.4/100** — 686/686 classe(s) aprovada(s).

## [0.3.38] (2026-12-06)

### Mudanças

#### Novidades

* cor por zona na faixa afinado (I-50) (#524)
* explicações do Gravador e do Afinador atrás do ⓘ (I-43) (#526)
* créditos do Mutopia e das letras do pacote de exemplo em Ajustes (I-46) (#525)

#### Código

* zera o FAIL de DRY nos testes Rust do pacote (tons e variantes) (#550)
* tira a duplicação dos testes do mscx2json com helpers em testes_apoio (#548)
* tira duplicação de confirmacao, leitura e suavizador (#547)
* extrai a troca de versão repetida em test_bump.py (tira o FAIL de DRY) (#549)
* tira 52 avisos das ferramentas de exemplo, timbres, partituras, sonda e manifesto (#546)
* reduz 45 avisos do Tezcat em TypeScript de src/lib (parte 4) (#545)
* mata avisos do Tezcat nos scripts Python (79 para 59) (#537)

… e mais 18 mudança(s).

<!-- tezcat: bibliotecamusical v0.3.38 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ⚠️ **SRP** (Single Responsibility Principle) — 44 aviso(s).
* ⚠️ **OCP** (Open/Closed Principle) — 49 aviso(s).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ⚠️ **DIP** (Dependency Inversion Principle) — 7 aviso(s).
* ⚠️ **Clean Code** (tamanho, nesting, parâmetros) — 343 aviso(s).

* 🟢 Score médio **98.4/100** — 683/683 classe(s) aprovada(s).

## [0.3.37] (2026-12-06)

### Mudanças

#### Novidades

* índice remoto com verificação ao abrir e botão Atualizar (I-25) (#519)
* hino anterior e seguinte, texto do metrônomo e duplo toque do fone na notificação (I-47) (#517)
* selecionar várias, liberar espaço e pedir persistência do armazenamento (I-39, PR 3) (#520)
* player próprio das gravações no miniplayer, com um único áudio global (I-40) (#521)
* tools/release.py sugere a versão, abre a PR do bump e cria a tag do RC (I-42) (#518)
* cartão Versão e estado com hinário, partituras e botão Copiar (I-27) (#516)

#### Correções

* coros dos hinos 145, 17, 175 e 263 em menos linhas (manifesto 24d768fa) (#514)

#### Documentação

* limpeza (ideias implementadas para archive/), pendências conferidas e decisões do 1 e do coro 445 (#515)
* I-63 player à parte (leve) com playlist e outras obras em domínio público, com a revisão de viabilidade (#513)

#### Automação

* repete o build até 3 vezes (erro de rede ao clonar o swift-rs derrubou o release da rc36) (#511)

<!-- tezcat: bibliotecamusical v0.3.37 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ❌ **SRP** (Single Responsibility Principle) — 6 violação(ões) crítica(s).
* ❌ **OCP** (Open/Closed Principle) — 6 violação(ões) crítica(s).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ❌ **DIP** (Dependency Inversion Principle) — 3 violação(ões) crítica(s).
* ❌ **Clean Code** (tamanho, nesting, parâmetros) — 8 violação(ões) crítica(s).

* 🟢 Score médio **97.4/100** — 640/656 classe(s) aprovada(s), 16 reprovada(s).

## [0.3.36] (2026-12-05)

### Mudanças

#### Correções

* português do grupo D e grafia bem-aventurado (manifesto 309ef6c5) (#509)

<!-- tezcat: bibliotecamusical v0.3.36 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ❌ **SRP** (Single Responsibility Principle) — 3 violação(ões) crítica(s).
* ⚠️ **OCP** (Open/Closed Principle) — 77 aviso(s).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ❌ **DIP** (Dependency Inversion Principle) — 3 violação(ões) crítica(s).
* ❌ **Clean Code** (tamanho, nesting, parâmetros) — 4 violação(ões) crítica(s).

* 🟢 Score médio **97.7/100** — 621/630 classe(s) aprovada(s), 9 reprovada(s).

## [0.3.35] (2026-12-05)

### Mudanças

#### Novidades

* faixa afinado com 20% da trilha, 1,8 rem de altura e linha central (extensão da I-50) (#503)

#### Correções

* palavras que sobraram nos hinos 36, 37, 44, 74, 311 e 411 (manifesto 80e07f26) (#506)
* português do grupo C, palavras quebradas ou erradas em 16 hinos (manifesto 957980c0) (#505)
* português do grupo B, palavras coladas ou partidas (manifesto 2fd941cb) (#502)
* pacotes dos 7 tons regerados com a numeração dos compassos certa (anacruse = 0) (#501)
* coros de 4 linhas em 2 linhas nos hinos 4, 68, 134, 178, 264, 265, 317, 322, 383, 386, 404, 426, 427 e 479 (manifesto 216d175c) (#500)
* a anacruse é o compasso 0 e o número impresso na linha bate com o da partitura de papel (#498)
* português dos títulos 28 e 34 e de "cêu" (manifesto b9921ba9) (#496)
* sem a faixa "Gravando · Parar" na aba Ouvir e o Parar do hino para a gravação junto (#495)

#### Documentação

* LEVE-08 decidido (só sugerir o modo leve; a pessoa liga se quiser) (#504)

… e mais 1 mudança(s).

<!-- tezcat: bibliotecamusical v0.3.35 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ❌ **SRP** (Single Responsibility Principle) — 3 violação(ões) crítica(s).
* ⚠️ **OCP** (Open/Closed Principle) — 77 aviso(s).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ❌ **DIP** (Dependency Inversion Principle) — 3 violação(ões) crítica(s).
* ❌ **Clean Code** (tamanho, nesting, parâmetros) — 4 violação(ões) crítica(s).

* 🟢 Score médio **97.7/100** — 621/630 classe(s) aprovada(s), 9 reprovada(s).

## [0.3.34] (2026-12-05)

### Mudanças

#### Correções

* estrofes 2 e 3 em 2 linhas como a estrofe 1 em 26 hinos; manifesto aponta para o hinário cd21951e (#492)
* textos só para o leitor de tela no Metrônomo e sem "Apagar mesmo?" visível no Gravador (#491)

#### Desempenho

* smplr e fflate sob demanda (LEVE-05b) (#493)

<!-- tezcat: bibliotecamusical v0.3.34 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ❌ **SRP** (Single Responsibility Principle) — 1 violação(ões) crítica(s).
* ⚠️ **OCP** (Open/Closed Principle) — 75 aviso(s).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ❌ **DIP** (Dependency Inversion Principle) — 3 violação(ões) crítica(s).
* ❌ **Clean Code** (tamanho, nesting, parâmetros) — 3 violação(ões) crítica(s).

* 🟢 Score médio **97.8/100** — 623/629 classe(s) aprovada(s), 6 reprovada(s).

## [0.3.33] (2026-12-04)

### Mudanças

#### Correções

* o texto "Tocando Lá" segue a numeração das oitavas (#488)
* Lá3 e Lá4 só informativos no laço e a nota fraca demais para o detector (#484)
* o anel do último hino e o fio do que toca não são mais cortados pelo content-visibility (#482)

#### Desempenho

* idiomas sob demanda, só o escolhido na abertura (LEVE-05a) (#486)

#### Documentação

* estado do plano LEVE (05a feito, 05b pendente, o resto depende de medição) (#487)
* convenções (rem, dry-run, ideias inteiras no roadmap), I-62 (app leve) e pendências do 453, 205 e 348 (#485)

#### Outras mudanças

* comentários da lista em rem, como o resto do CSS (#483)

<!-- tezcat: bibliotecamusical v0.3.33 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ❌ **SRP** (Single Responsibility Principle) — 1 violação(ões) crítica(s).
* ⚠️ **OCP** (Open/Closed Principle) — 75 aviso(s).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ⚠️ **DIP** (Dependency Inversion Principle) — 7 aviso(s).
* ❌ **Clean Code** (tamanho, nesting, parâmetros) — 3 violação(ões) crítica(s).

* 🟢 Score médio **97.8/100** — 624/627 classe(s) aprovada(s), 3 reprovada(s).

## [0.3.32] (2026-12-04)

### Mudanças

#### Novidades

* laço da fase 2 com várias notas (Lá3, Lá4, Lá5, Lá6) (#473)
* ações da gravação guardada só com ícone, na mesma linha (#470)
* manifesto aponta para o hinário f86b9765 (letras e sincronias corrigidas) (#468)

#### Correções

* botões do Lá e da nota na altura dos outros, com o play no fundo (#471)

#### Desempenho

* content-visibility na lista de hinos (LEVE-07a) (#478)
* carrega só as notas do hino e solta o instrumento que a voz deixou (LEVE-01a) (#477)
* suspende o contexto ao parar o hino e o metrônomo (LEVE-03) (#475)
* hinário em $state.raw (LEVE-02) (#476)

#### Documentação

* roteiro de medição no Redmi 12C (#479)
* I-61 (instrumentos em qualquer tonalidade no Afinador) e feedback sobre a I-59 (#474)

… e mais 1 mudança(s).

<!-- tezcat: bibliotecamusical v0.3.32 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ❌ **SRP** (Single Responsibility Principle) — 1 violação(ões) crítica(s).
* ⚠️ **OCP** (Open/Closed Principle) — 75 aviso(s).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ⚠️ **DIP** (Dependency Inversion Principle) — 7 aviso(s).
* ❌ **Clean Code** (tamanho, nesting, parâmetros) — 3 violação(ões) crítica(s).

* 🟢 Score médio **97.8/100** — 623/626 classe(s) aprovada(s), 3 reprovada(s).

## [0.3.31] (2026-12-03)

### Mudanças

#### Novidades

* registra o filtro de ruído que valeu na gravação (I-48) (#465)
* opção para desligar o aviso "Gravação guardada" da tela do hino (#464)
* lista as partes do hino por que a gravação passou (#462)
* fase 2 grava uma nota e confere no detector do Afinador (I-58) (#460)
* texto do microfone em pt, en e es (#456)
* chama o getUserMedia de verdade no simulador (#455)
* Info.ios.plist (microfone e áudio em segundo plano) e sonda do mediaDevices (#451)
* no iOS grava MP4/AAC primeiro (sem Ogg) e cobre o envio pela Web Share (#452)

#### Código

* zera os FAIL de verificar-versoes.py e gravador.test.ts (#461)
* divide a sonda do WKWebView por assunto (Tezcat) (#449)

… e mais 7 mudança(s).

<!-- tezcat: bibliotecamusical v0.3.31 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ⚠️ **SRP** (Single Responsibility Principle) — 44 aviso(s).
* ⚠️ **OCP** (Open/Closed Principle) — 74 aviso(s).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ⚠️ **DIP** (Dependency Inversion Principle) — 7 aviso(s).
* ⚠️ **Clean Code** (tamanho, nesting, parâmetros) — 672 aviso(s).

* 🟢 Score médio **97.8/100** — 624/624 classe(s) aprovada(s).

## [0.3.30] (2026-12-02)

### Mudanças

#### Novidades

* segunda etapa com um trecho do soprano captado pelo microfone (I-57) (#406)
* rolagem proativa por linha de música, com a linha tocada no topo (I-56) (#426)

#### Correções

* mantém no release (R8) os métodos @JavascriptInterface das pontes, inclusive os herdados (#428)
* arrastar a barra de progresso não conta como rolagem manual (a letra esperava 4 s para acompanhar) (#401)
* o texto da tela Sobre passa a citar o Diagnóstico de som como uso do microfone (#400)

#### Código

* reduz os WARN do Tezcat em bump, partituras e timbres (#435)
* zera os FAIL do Tezcat em Partitura.svelte (#445)
* zera o FAIL do Tezcat em normalizar e separa o que se guarda (#441)
* reduz os WARN do Tezcat na página, extraindo o karaokê para funções puras (#443)
* zera os FAIL do Tezcat em contextoPronto e na contagem de métodos (#442)

… e mais 38 mudança(s).

<!-- tezcat: bibliotecamusical v0.3.30 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ⚠️ **SRP** (Single Responsibility Principle) — 42 aviso(s).
* ❌ **OCP** (Open/Closed Principle) — 5 violação(ões) crítica(s).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ⚠️ **DIP** (Dependency Inversion Principle) — 7 aviso(s).
* ❌ **Clean Code** (tamanho, nesting, parâmetros) — 8 violação(ões) crítica(s).

* 🟢 Score médio **97.6/100** — 605/613 classe(s) aprovada(s), 8 reprovada(s).

## [0.3.29] (2026-12-02)

### Mudanças

#### Novidades

* acordeão nos cartões (abrir um fecha os outros) (#392)
* a barra do pêndulo mostra as 3 colcheias de cada tempo pontuado em "só os tempos" (só visual, o som não muda) (#390)

#### Correções

* faixa do relógio do áudio calibrada com um celular real (0,4 a 1,6) e janela de 1 s (#394)
* renomeia o componente para PainelMetronomo.svelte (o build quebrava em macOS e Windows, que não diferenciam maiúsculas: ./metronomo.svelte caía no componente) (#391)

#### Documentação

* I-56, rolagem proativa da partitura no karaokê (#393)
* arquiva os roadmaps das fases 1 e 2 e atualiza o README (#388)

#### Automação

* compila o app para o simulador do iPhone sem assinatura (fase A) (#385)

<!-- tezcat: bibliotecamusical v0.3.29 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ❌ **SRP** (Single Responsibility Principle) — 7 violação(ões) crítica(s).
* ❌ **OCP** (Open/Closed Principle) — 9 violação(ões) crítica(s).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ⚠️ **DIP** (Dependency Inversion Principle) — 8 aviso(s).
* ❌ **Clean Code** (tamanho, nesting, parâmetros) — 21 violação(ões) crítica(s).

* 🟢 Score médio **96.5/100** — 539/562 classe(s) aprovada(s), 23 reprovada(s).

## [0.3.28] (2026-12-02)

### Mudanças

#### Correções

* espera o relógio do áudio partir antes de medir (#386)

<!-- tezcat: bibliotecamusical v0.3.28 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ❌ **SRP** (Single Responsibility Principle) — 7 violação(ões) crítica(s).
* ❌ **OCP** (Open/Closed Principle) — 9 violação(ões) crítica(s).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ⚠️ **DIP** (Dependency Inversion Principle) — 8 aviso(s).
* ❌ **Clean Code** (tamanho, nesting, parâmetros) — 20 violação(ões) crítica(s).

* 🟢 Score médio **96.5/100** — 539/562 classe(s) aprovada(s), 23 reprovada(s).

## [0.3.27] (2026-12-02)

### Mudanças

#### Novidades

* tela em Ajustes que roda o teste e gera o arquivo (#381)
* estado nativo do áudio pela ponte (volume de mídia, mudo, modo, mídia tocando, tipos das saídas) (#380)
* núcleo puro do diagnóstico de som (#379)
* cartão próprio para o botão de troca rápida, com mini-celular (#376)

#### Correções

* a bolinha da barra de progresso anda e dá para arrastá-la (#383)
* avisa quando o áudio não sobe, em vez de ficar mudo em silêncio (#378)

<!-- tezcat: bibliotecamusical v0.3.27 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ❌ **SRP** (Single Responsibility Principle) — 7 violação(ões) crítica(s).
* ❌ **OCP** (Open/Closed Principle) — 9 violação(ões) crítica(s).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ⚠️ **DIP** (Dependency Inversion Principle) — 8 aviso(s).
* ❌ **Clean Code** (tamanho, nesting, parâmetros) — 20 violação(ões) crítica(s).

* 🟢 Score médio **96.5/100** — 539/562 classe(s) aprovada(s), 23 reprovada(s).

## [0.3.26] (2026-12-02)

### Mudanças

#### Novidades

* nos compostos, marcar só os tempos pontuados (6/8 = 2 cliques) (#374)
* controle segmentado e ícone no lugar de "Automático" (#373)
* numeração das oitavas (Lá4 científica ou Lá3 Yamaha), lembrada no aparelho (#372)

<!-- tezcat: bibliotecamusical v0.3.26 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ❌ **SRP** (Single Responsibility Principle) — 5 violação(ões) crítica(s).
* ❌ **OCP** (Open/Closed Principle) — 5 violação(ões) crítica(s).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ⚠️ **DIP** (Dependency Inversion Principle) — 7 aviso(s).
* ❌ **Clean Code** (tamanho, nesting, parâmetros) — 8 violação(ões) crítica(s).

* 🟢 Score médio **96.9/100** — 540/553 classe(s) aprovada(s), 13 reprovada(s).

## [0.3.25] (2026-12-01)

### Mudanças

#### Correções

* inclui o armv7 no build (Galaxy A13 não instalava pelo Play) (#369)

<!-- tezcat: bibliotecamusical v0.3.25 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ❌ **SRP** (Single Responsibility Principle) — 3 violação(ões) crítica(s).
* ❌ **OCP** (Open/Closed Principle) — 4 violação(ões) crítica(s).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ⚠️ **DIP** (Dependency Inversion Principle) — 7 aviso(s).
* ❌ **Clean Code** (tamanho, nesting, parâmetros) — 8 violação(ões) crítica(s).

* 🟢 Score médio **97.0/100** — 542/552 classe(s) aprovada(s), 10 reprovada(s).

## [0.3.24] (2026-12-01)

### Mudanças

#### Novidades

* mostra o site (política de privacidade completa) e o contato na seção Privacidade (#366)

#### Documentação

* I-55, landing page em bibliotecamusical.app (DNS pronto; site no repositório da landing) (#365)

<!-- tezcat: bibliotecamusical v0.3.24 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ❌ **SRP** (Single Responsibility Principle) — 3 violação(ões) crítica(s).
* ❌ **OCP** (Open/Closed Principle) — 4 violação(ões) crítica(s).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ⚠️ **DIP** (Dependency Inversion Principle) — 7 aviso(s).
* ❌ **Clean Code** (tamanho, nesting, parâmetros) — 8 violação(ões) crítica(s).

* 🟢 Score médio **97.0/100** — 542/552 classe(s) aprovada(s), 10 reprovada(s).

## [0.3.23] (2026-12-01)

<!-- tezcat: bibliotecamusical v0.3.23 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ❌ **SRP** (Single Responsibility Principle) — 3 violação(ões) crítica(s).
* ❌ **OCP** (Open/Closed Principle) — 4 violação(ões) crítica(s).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ⚠️ **DIP** (Dependency Inversion Principle) — 7 aviso(s).
* ❌ **Clean Code** (tamanho, nesting, parâmetros) — 8 violação(ões) crítica(s).

* 🟢 Score médio **97.0/100** — 542/552 classe(s) aprovada(s), 10 reprovada(s).

## [0.3.22] (2026-12-01)

### Mudanças

#### Novidades

* chevron, resumo de uma linha com 2º ⓘ e interruptor (toggle) (#358)

<!-- tezcat: bibliotecamusical v0.3.22 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ❌ **SRP** (Single Responsibility Principle) — 3 violação(ões) crítica(s).
* ❌ **OCP** (Open/Closed Principle) — 4 violação(ões) crítica(s).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ⚠️ **DIP** (Dependency Inversion Principle) — 7 aviso(s).
* ❌ **Clean Code** (tamanho, nesting, parâmetros) — 8 violação(ões) crítica(s).

* 🟢 Score médio **97.0/100** — 542/552 classe(s) aprovada(s), 10 reprovada(s).

## [0.3.21] (2026-12-01)

### Mudanças

#### Correções

* ajustes de layout (Mostrar em, Gerenciar, barra de instrumentos do hino) (#355)

<!-- tezcat: bibliotecamusical v0.3.21 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ❌ **SRP** (Single Responsibility Principle) — 3 violação(ões) crítica(s).
* ❌ **OCP** (Open/Closed Principle) — 4 violação(ões) crítica(s).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ⚠️ **DIP** (Dependency Inversion Principle) — 7 aviso(s).
* ❌ **Clean Code** (tamanho, nesting, parâmetros) — 8 violação(ões) crítica(s).

* 🟢 Score médio **97.0/100** — 542/552 classe(s) aprovada(s), 10 reprovada(s).

## [0.3.20] (2026-12-01)

### Mudanças

#### Novidades

* card de Ajustes como resumo, com "Gerenciar instrumentos…" (#347)

<!-- tezcat: bibliotecamusical v0.3.20 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ❌ **SRP** (Single Responsibility Principle) — 2 violação(ões) crítica(s).
* ❌ **OCP** (Open/Closed Principle) — 4 violação(ões) crítica(s).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ⚠️ **DIP** (Dependency Inversion Principle) — 7 aviso(s).
* ❌ **Clean Code** (tamanho, nesting, parâmetros) — 8 violação(ões) crítica(s).

* 🟢 Score médio **97.0/100** — 541/551 classe(s) aprovada(s), 10 reprovada(s).

## [0.3.19] (2026-12-01)

### Mudanças

#### Novidades

* escolha múltipla em Ajustes, troca de instrumento no hino e aviso de atualização (I-54) (#344)

<!-- tezcat: bibliotecamusical v0.3.19 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ❌ **SRP** (Single Responsibility Principle) — 1 violação(ões) crítica(s).
* ❌ **OCP** (Open/Closed Principle) — 4 violação(ões) crítica(s).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ⚠️ **DIP** (Dependency Inversion Principle) — 7 aviso(s).
* ❌ **Clean Code** (tamanho, nesting, parâmetros) — 8 violação(ões) crítica(s).

* 🟢 Score médio **97.0/100** — 542/551 classe(s) aprovada(s), 9 reprovada(s).

## [0.3.18] (2026-12-01)

### Mudanças

#### Novidades

* um pacote por instrumento (tom), com a escolha em Ajustes (I-53) (#341)

#### Correções

* a contagem do temporizador mostra só "Parar · 8 s", sem o "faltam", para o botão estreito não quebrar (#337)

#### Documentação

* I-53, partituras por instrumento (tom) e os 4 pacotes publicados (#340)
* decidido o domínio bibliotecamusical.app (Cloudflare Registrar) (#339)
* preços de domínio e o que foi combinado na conversa (#338)

<!-- tezcat: bibliotecamusical v0.3.18 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ⚠️ **SRP** (Single Responsibility Principle) — 36 aviso(s).
* ❌ **OCP** (Open/Closed Principle) — 4 violação(ões) crítica(s).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ⚠️ **DIP** (Dependency Inversion Principle) — 7 aviso(s).
* ❌ **Clean Code** (tamanho, nesting, parâmetros) — 6 violação(ões) crítica(s).

* 🟢 Score médio **97.0/100** — 542/549 classe(s) aprovada(s), 7 reprovada(s).

## [0.3.17] (2026-11-30)

### Mudanças

#### Novidades

* o Lá e a nota escolhida lado a lado, com legendas (#334)
* o botão de troca rápida aparece também na aba Metrônomo e leva ao Gravador (#333)

#### Documentação

* domínio do app (opções e custo) (#332)
* o que falta na Play Console antes de publicar (#330)

<!-- tezcat: bibliotecamusical v0.3.17 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ⚠️ **SRP** (Single Responsibility Principle) — 34 aviso(s).
* ❌ **OCP** (Open/Closed Principle) — 4 violação(ões) crítica(s).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ⚠️ **DIP** (Dependency Inversion Principle) — 7 aviso(s).
* ❌ **Clean Code** (tamanho, nesting, parâmetros) — 6 violação(ões) crítica(s).

* 🟢 Score médio **97.1/100** — 537/544 classe(s) aprovada(s), 7 reprovada(s).

## [0.3.16] (2026-11-30)

### Mudanças

#### Novidades

* Lá4 · 440 Hz no botão e aviso de fone do Metrônomo só para o leitor de tela (#328)
* tira a mensagem do fone e a dica de alterar andamento (#327)

<!-- tezcat: bibliotecamusical v0.3.16 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ⚠️ **SRP** (Single Responsibility Principle) — 34 aviso(s).
* ❌ **OCP** (Open/Closed Principle) — 4 violação(ões) crítica(s).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ⚠️ **DIP** (Dependency Inversion Principle) — 7 aviso(s).
* ❌ **Clean Code** (tamanho, nesting, parâmetros) — 6 violação(ões) crítica(s).

* 🟢 Score médio **97.1/100** — 537/544 classe(s) aprovada(s), 7 reprovada(s).

## [0.3.15] (2026-11-30)

### Mudanças

#### Novidades

* ícone da notificação com o livro e a nota do app, e imagem grande clara ou escura pelo tema (#323)
* as barras do sistema seguem o tema do app (#322)
* o CHANGELOG lista os commits da versão, além do resumo do Tezcat (#321)
* tira o azul do WebView ao tocar e ao segurar botões, abas e links (#320)
* círculo do hino desligado sem fone e o botão de troca rápida pisca ao tocar nele (#319)

<!-- tezcat: bibliotecamusical v0.3.15 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ⚠️ **SRP** (Single Responsibility Principle) — 33 aviso(s).
* ❌ **OCP** (Open/Closed Principle) — 4 violação(ões) crítica(s).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ⚠️ **DIP** (Dependency Inversion Principle) — 7 aviso(s).
* ❌ **Clean Code** (tamanho, nesting, parâmetros) — 6 violação(ões) crítica(s).

* 🟢 Score médio **97.2/100** — 537/544 classe(s) aprovada(s), 7 reprovada(s).

## [0.3.14] (2026-11-29)

### Mudanças

#### Novidades

* círculo de gravar na pílula do Iniciar e textos do gravar revistos (#316)
* botão principal com Tocar, Pausar e Continuar (#315)

<!-- tezcat: bibliotecamusical v0.3.14 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ⚠️ **SRP** (Single Responsibility Principle) — 33 aviso(s).
* ❌ **OCP** (Open/Closed Principle) — 4 violação(ões) crítica(s).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ⚠️ **DIP** (Dependency Inversion Principle) — 7 aviso(s).
* ❌ **Clean Code** (tamanho, nesting, parâmetros) — 6 violação(ões) crítica(s).

* 🟢 Score médio **97.1/100** — 531/538 classe(s) aprovada(s), 7 reprovada(s).

## [0.3.13] (2026-11-29)

### Mudanças

#### Novidades

* o gravar com este hino vira o círculo da pílula [ Tocar hino | ● ], sem a barra larga embaixo (#312)

#### Correções

* onda 14 (A11Y-002/003/006/007/008/009/010/011) (#311)

#### Documentação

* traz a rodada de 2026-11 (relatórios, plano e evidências) para docs/auditoria/rodada-202611 (#310)

<!-- tezcat: bibliotecamusical v0.3.13 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ⚠️ **SRP** (Single Responsibility Principle) — 33 aviso(s).
* ❌ **OCP** (Open/Closed Principle) — 4 violação(ões) crítica(s).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ⚠️ **DIP** (Dependency Inversion Principle) — 7 aviso(s).
* ❌ **Clean Code** (tamanho, nesting, parâmetros) — 6 violação(ões) crítica(s).

* 🟢 Score médio **97.1/100** — 529/536 classe(s) aprovada(s), 7 reprovada(s).

## [0.3.12] (2026-11-28)

### Mudanças

#### Novidades

* botão de troca rápida arrastável por toque longo, com encaixe em 6 posições e escolha em Ajustes (I-49, fase 3) (#308)
* botão flutuante de troca rápida entre o hino e o Gravador (I-49) (#307)
* gravar com este hino, tocar e gravar num toque (I-49, fase 2: D) (#305)

<!-- tezcat: bibliotecamusical v0.3.12 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ⚠️ **SRP** (Single Responsibility Principle) — 33 aviso(s).
* ❌ **OCP** (Open/Closed Principle) — 4 violação(ões) crítica(s).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ⚠️ **DIP** (Dependency Inversion Principle) — 7 aviso(s).
* ❌ **Clean Code** (tamanho, nesting, parâmetros) — 6 violação(ões) crítica(s).

* 🟢 Score médio **97.1/100** — 525/532 classe(s) aprovada(s), 7 reprovada(s).

## [0.3.11] (2026-11-28)

### Mudanças

#### Novidades

* troca rápida entre o hino e o Gravador, com memória da aba e da rolagem (I-49, fase 1: B) (#304)
* controles de mídia (play/pausa e parar) na notificação do hino e do metrônomo (I-47, etapa 1) (#300)
* gerar-exemplo, gerar-icone-do-app e analisar-timbres simulam por padrão; --aplicar grava (#301)
* gerar-partituras e montar-pacote simulam por padrão; --aplicar grava (#298)
* manifestos e preparar-sons simulam por padrão (--aplicar) (#299)
* módulo aplicar.py, o padrão de simulação com --aplicar para os scripts que gravam (#297)

#### Código

* estado de importação em módulo comum (Tezcat, dup) (#296)
* manifestos e leitura do smplr em módulos comuns (Tezcat, dup) (#295)
* props e rótulos do controle de tamanho em módulo comum (Tezcat, dup) (#294)
* helpers comuns para ponte e avisos, sem duplicação (Tezcat, dup) (#293)

… e mais 11 mudança(s).

<!-- tezcat: bibliotecamusical v0.3.11 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ⚠️ **SRP** (Single Responsibility Principle) — 33 aviso(s).
* ❌ **OCP** (Open/Closed Principle) — 4 violação(ões) crítica(s).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ⚠️ **DIP** (Dependency Inversion Principle) — 7 aviso(s).
* ❌ **Clean Code** (tamanho, nesting, parâmetros) — 6 violação(ões) crítica(s).

* 🟢 Score médio **97.0/100** — 509/516 classe(s) aprovada(s), 7 reprovada(s).

## [0.3.10] (2026-11-27)

<!-- tezcat: bibliotecamusical v0.3.10 | Svelte 5 · SvelteKit -->

### 🔬 Code Quality

* ❌ **SRP** (Single Responsibility Principle) — 1 violação(ões) crítica(s).
* ❌ **OCP** (Open/Closed Principle) — 31 violação(ões) crítica(s).
* ✅ **LSP** (Liskov Substitution Principle).
* ✅ **ISP** (Interface Segregation Principle).
* ⚠️ **DIP** (Dependency Inversion Principle) — 7 aviso(s).
* ❌ **Clean Code** (tamanho, nesting, parâmetros) — 30 violação(ões) crítica(s).

* 🟢 Score médio **96.1/100** — 433/453 classe(s) aprovada(s), 20 reprovada(s).
