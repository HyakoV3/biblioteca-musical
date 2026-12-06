//! A tranca do conteúdo: uma importação ou remoção de cada vez (ver `trancar`).

use std::sync::{Mutex, MutexGuard};

static TRANCA: Mutex<()> = Mutex::new(());

/// Uma importação ou remoção de cada vez. Os comandos `async` do Tauri rodam em paralelo, e todas essas operações usam os mesmos
/// nomes de arquivo de preparo (`hinario.json.tmp`, `partituras/<tom>.novo`): duas ao mesmo tempo se atropelariam e quebrariam o "tudo
/// ou nada". Quem chama segura a guarda até acabar de trocar os arquivos. Não pode ser pega de novo na mesma thread (não é
/// reentrante): por isso `carregar`, que pode chamar `importar` pelo `semear`, não a segura.
pub(crate) fn trancar() -> MutexGuard<'static, ()> {
    // Se uma thread caiu (panic) com a tranca, não há estado a recuperar: só os arquivos, que cada operação refaz.
    TRANCA.lock().unwrap_or_else(|e| e.into_inner())
}

/// Como `trancar`, mas sem esperar: `None` se outra operação está com a tranca. Serve à varredura das pastas de preparo órfãs (`pacote::varrer_preparos`, chamada ao
/// carregar o hinário): uma instalação em andamento segura a tranca e o preparo dela não é sobra, então a varredura desiste e fica para a próxima carga, em vez de
/// segurar o carregamento atrás de uma instalação.
pub(crate) fn tentar_trancar() -> Option<MutexGuard<'static, ()>> {
    match TRANCA.try_lock() {
        Ok(guarda) => Some(guarda),
        Err(std::sync::TryLockError::Poisoned(e)) => Some(e.into_inner()),
        Err(std::sync::TryLockError::WouldBlock) => None,
    }
}
