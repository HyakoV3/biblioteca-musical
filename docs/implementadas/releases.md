# Releases: histórico de bump e tag

Os pré-lançamentos (`-rcN`) entregues, movidos de `roadmap-pendencias.md` em 2026-12-06. A tabela de versões, tamanhos e somas está em [`../apk-de-teste.md`](../apk-de-teste.md).

Voltar ao índice: [`../roadmap-implementadas.md`](../roadmap-implementadas.md). O que **falta** está em [`../roadmap-pendencias.md`](../roadmap-pendencias.md).

## Entregues

- [x] **Release 0.3.17-rc18 no ar.** O `v0.3.18-rc19` saiu em 2026-12-01 (`gh api` em `releases/tags/v0.3.18-rc19`), e hoje o último é o `v0.3.29-rc29`. Eram a falta do `v0.3.18-rc19` com o fix da contagem do Afinador (#337) e o que vier junto.
- [x] **4. rc33** (**feito**: #489, tag `v0.3.33-rc33`, release conferido, linha em `apk-de-teste.md` no #490): bump, PR, CI verde nos 4 checks, tag anotada `v0.3.33-rc33`, conferir o release baixando (SHA256SUMS, versionName, apksigner) e linha em `apk-de-teste.md`.
- [x] **Bump e tag do rc35, rc36, rc37, rc38 e rc39** (feitos; a rc37 com o hinário `24d768fa`, pela primeira vez via `tools/release.py` (a rc38 (bump #551, tag `v0.3.38-rc38`) e a rc39 (bump #569, tag `v0.3.39-rc39`, 2026-12-06) saíram pelo mesmo comando, sem hinário novo); rc36 com o hinário `309ef6c5`, o `.ipa` anexado à mão depois de uma falha de rede no job do iOS).
- [x] **rc40, rc41 e rc42** (2026-12-07, todas por `tools/release.py`, sem hinário novo: o manifesto segue no `24d768fa`): a rc40 (bump #612, tag `v0.3.40-rc40`, commit `fc69f88`), que estava segurada desde 2026-12-06, saiu com as PRs #570 a #611 (a ordem nova dos Ajustes e as rodadas do Tezcat); a rc41 (bump #622, tag `v0.3.41-rc41`, commit `e203dc8`) com as PRs #613 a #623 (I-16, I-18, LEVE-08, LEVE-13, o piso de ruído do Diagnóstico); a rc42 (bump #635, tag `v0.3.42-rc42`, commit `43feeaf`) com as PRs #624 a #634 (I-45, I-51, I-65, LEVE-13b e os lotes de duplicação). As três com APK, AAB e `.ipa` sem assinatura no release; as somas estão em [`../apk-de-teste.md`](../apk-de-teste.md).
