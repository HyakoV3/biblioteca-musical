//! Crédito, licença e risco de direitos por obra (opcionais): registro de procedência dos hinos de pacotes extras (docs/FORMATO.md,
//! "Pacotes extras de hinos"). Tudo aqui é extra: o que vem malformado é descartado na leitura, sem recusar o hinário nem o hino.

use serde::{Deserialize, Deserializer, Serialize};

/// Tamanho máximo de cada texto de crédito (letra, música, tradução, edição).
const MAX_CREDITO: usize = 200;
/// Tamanho máximo da licença de uma obra.
const MAX_LICENCA_OBRA: usize = 80;
/// Tamanho máximo da licença do pacote.
const MAX_LICENCA_PACOTE: usize = 300;

/// A avaliação de direitos da obra. Valor desconhecido é descartado (o campo some, o hino fica).
#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "lowercase")]
pub enum Risco {
    Baixo,
    Medio,
    Alto,
}

/// Procedência de uma obra: quem fez a letra, a música, a tradução, de que edição vem, sob qual licença e o risco avaliado.
#[derive(Debug, Clone, Default, Serialize, Deserialize, PartialEq)]
pub struct Creditos {
    #[serde(
        default,
        deserialize_with = "tolerante",
        skip_serializing_if = "Option::is_none"
    )]
    pub letra: Option<String>,
    #[serde(
        default,
        deserialize_with = "tolerante",
        skip_serializing_if = "Option::is_none"
    )]
    pub musica: Option<String>,
    #[serde(
        default,
        deserialize_with = "tolerante",
        skip_serializing_if = "Option::is_none"
    )]
    pub traducao: Option<String>,
    #[serde(
        default,
        deserialize_with = "tolerante",
        skip_serializing_if = "Option::is_none"
    )]
    pub edicao: Option<String>,
    #[serde(
        default,
        deserialize_with = "tolerante",
        skip_serializing_if = "Option::is_none"
    )]
    pub licenca: Option<String>,
    #[serde(
        default,
        deserialize_with = "tolerante",
        skip_serializing_if = "Option::is_none"
    )]
    pub risco: Option<Risco>,
}

/// Lê um campo extra sem nunca falhar: valor de tipo errado vira `None` (o campo é descartado, não o hinário).
pub(super) fn tolerante<'de, D, T>(d: D) -> Result<Option<T>, D::Error>
where
    D: Deserializer<'de>,
    T: serde::de::DeserializeOwned,
{
    let v = serde_json::Value::deserialize(d)?;
    Ok(serde_json::from_value(v).ok())
}

/// O texto aparado, ou `None` se ficou vazio ou passa de `max` caracteres.
pub(super) fn texto_curto(t: Option<String>, max: usize) -> Option<String> {
    t.map(|s| s.trim().to_string())
        .filter(|s| !s.is_empty() && s.chars().count() <= max)
}

impl Creditos {
    /// Apara os textos, descarta os vazios ou longos demais; `true` se não sobrou nada.
    pub(super) fn limpar(&mut self) -> bool {
        self.letra = texto_curto(self.letra.take(), MAX_CREDITO);
        self.musica = texto_curto(self.musica.take(), MAX_CREDITO);
        self.traducao = texto_curto(self.traducao.take(), MAX_CREDITO);
        self.edicao = texto_curto(self.edicao.take(), MAX_CREDITO);
        self.licenca = texto_curto(self.licenca.take(), MAX_LICENCA_OBRA);
        *self == Creditos::default()
    }
}

/// A licença do pacote (`hinario.licenca`): texto aparado de até 300 caracteres.
pub(super) fn licenca_do_pacote(t: Option<String>) -> Option<String> {
    texto_curto(t, MAX_LICENCA_PACOTE)
}
