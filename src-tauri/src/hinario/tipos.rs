//! Os tipos do pacote de conteúdo (ver `hinario.rs` e docs/FORMATO.md): o que o `hinario.json` tem e o que a interface recebe.

use super::creditos::{Creditos, tolerante};
use super::extras::{Compassos, Sincronia};
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct InfoHinario {
    pub id: String,
    pub nome: String,
    /// Idioma do conteúdo (título e letra), como código BCP 47: "pt-BR", "es", "en".
    /// Opcional: sem ele, a interface não marca o idioma do texto dos hinos.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub idioma: Option<String>,
    /// Só num pacote extra de hinos: `[inicio, fim]`, a faixa de números reservada ao pacote (docs/FORMATO.md). Ignorado no hinário principal.
    /// Opcional na leitura (um valor malformado é descartado); quem instala um pacote extra a exige.
    #[serde(
        default,
        deserialize_with = "tolerante",
        skip_serializing_if = "Option::is_none"
    )]
    pub faixa: Option<[u32; 2]>,
    /// A licença do pacote, em uma ou duas frases (até 300 caracteres), mostrada nos créditos. Opcional.
    #[serde(
        default,
        deserialize_with = "tolerante",
        skip_serializing_if = "Option::is_none"
    )]
    pub licenca: Option<String>,
    /// Se os hinos do pacote têm número na tela. Ausente (ou malformado) = `true`: o padrão é o do hinário principal. `false` esconde o número
    /// (continua sendo a chave técnica); o app antigo ignora o campo e mostra o número.
    #[serde(
        default,
        deserialize_with = "tolerante",
        skip_serializing_if = "Option::is_none"
    )]
    pub numerado: Option<bool>,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct Hino {
    pub numero: u32,
    pub titulo: String,
    /// O nome do hino por idioma da interface (`pt`, `en`, `es`), opcional; `titulo` é o padrão e a reserva.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub titulos: Option<std::collections::BTreeMap<String, String>>,
    /// Crédito como aparece na partitura (letrista e/ou compositor), ex.: "Fulana de Tal".
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub autoria: Option<String>,
    /// Procedência da obra (letra, música, tradução, edição, licença e risco), opcional; o que vem malformado é descartado na leitura.
    #[serde(
        default,
        deserialize_with = "tolerante",
        skip_serializing_if = "Option::is_none"
    )]
    pub creditos: Option<Creditos>,
    #[serde(default)]
    pub tonalidade: Option<String>,
    #[serde(default)]
    pub letra: Vec<String>,
    #[serde(default)]
    pub partitura: Option<String>,
    /// Andamento em batidas por minuto (padrão 90 na interface).
    #[serde(default)]
    pub andamento: Option<u32>,
    /// Notas de cada voz para **uma passada normal** do hino, tocadas por um sintetizador (não há gravações).
    #[serde(default)]
    pub vozes: Vec<Voz>,
    /// Última passada, quando o hino termina de forma diferente (o "final"): as mesmas vozes, na mesma ordem.
    /// A interface toca (N-1) passadas normais e esta por último.
    #[serde(rename = "final", default, skip_serializing_if = "Option::is_none")]
    pub passada_final: Option<PassadaFinal>,
    /// Introdução (do começo da partitura até o fim da nota marcada com `*`): as mesmas vozes, na mesma ordem, com o tempo
    /// começando em 0. A interface a toca sozinha ("Introdução") e antes da 1ª vez em "Tocar o hino todo".
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub introducao: Option<Introducao>,
    /// Tempo de cada sílaba da letra, para o karaokê (opcional). Se os VALORES estiverem malformados (tempo negativo, `de >= ate`), é descartada
    /// na leitura: o hino continua importando, só sem karaokê. Um erro de TIPO (texto onde devia haver número) recusa o hinário inteiro.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub sincronia: Option<Sincronia>,
    /// Em que instante cada compasso da partitura começa, em cada fluxo de notas, para destacar o compasso que toca (I-12, fase B). Se os VALORES
    /// estiverem malformados, é descartado na leitura: o hino continua importando, só sem o destaque. Um erro de TIPO recusa o hinário inteiro.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub compassos: Option<Compassos>,
    /// Fórmula de compasso `[numerador, denominador]` (a 1ª escrita na partitura), só para o clique e a contagem tratarem 6/8, 9/8 e 12/8 como
    /// compostos (I-68). Se for inválida (zero, denominador que não é potência de 2 ou maior que 16, numerador maior que 32), é descartada na leitura,
    /// sem recusar o hino. Um erro de TIPO recusa o hinário inteiro.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub formula: Option<[u32; 2]>,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct PassadaFinal {
    pub vozes: Vec<Voz>,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct Introducao {
    pub vozes: Vec<Voz>,
}

/// Evento de nota: `[inicio_em_batidas, duracao_em_batidas, nota_midi]`.
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct Nota(pub f32, pub f32, pub u8);

impl Nota {
    /// Tempo finito e não negativo, duração finita e positiva, MIDI de 0 a 127.
    pub(super) fn valida(&self) -> bool {
        self.0.is_finite() && self.0 >= 0.0 && self.1.is_finite() && self.1 > 0.0 && self.2 <= 127
    }
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct Voz {
    pub nome: String,
    pub notas: Vec<Nota>,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct Hinario {
    pub versao: u32,
    pub hinario: InfoHinario,
    pub hinos: Vec<Hino>,
}

/// Resposta enviada à interface: o hinário, se ele é o pacote de exemplo e de quais hinos há partitura instalada.
#[derive(Debug, Serialize)]
pub struct Pacote {
    pub hinario: Hinario,
    pub exemplo: bool,
    /// Por tom (instrumento), os números dos hinos com partitura (SVG) importada, em ordem. Sem nenhum pacote `.zip` importado, vazio (ver `pacote.rs`).
    pub partituras: std::collections::BTreeMap<String, Vec<u32>>,
    /// Por que as partituras não puderam ser listadas (pasta ilegível), como erro traduzível (ver `erro`); `None` se tudo certo. O hinário abre mesmo assim, sem partituras.
    pub partituras_erro: Option<String>,
}
