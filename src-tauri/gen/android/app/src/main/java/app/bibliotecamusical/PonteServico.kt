package app.bibliotecamusical

import android.os.SystemClock
import android.webkit.JavascriptInterface
import android.webkit.WebView
import java.lang.ref.WeakReference

/**
 * Ponte entre o JavaScript do app e o serviço de reprodução (I-22), exposta à WebView como `window.BmServico`. O app só carrega conteúdo
 * local, e a ponte só aceita um título de hino (texto) e o pedido de ligar ou desligar o serviço; não lê nada do aparelho.
 * Os métodos chegam em uma thread da WebView, então tudo o que mexe no Android passa para a thread principal.
 * Os métodos que consultam ou ajustam o aparelho (fone, tela, estado do áudio) vêm de `PonteDoAparelho`, e os da gravação e do metrônomo de `PonteDeGravacaoEMetronomo`:
 * as duas também aparecem em `window.BmServico` (a herança põe tudo no mesmo objeto).
 */
class PonteServico(atividade: MainActivity, webView: WebView) : PonteDeGravacaoEMetronomo(atividade) {
    init {
        // A notificação do serviço tem o botão "Parar": o toque avisa o JavaScript, que para o hino de verdade (`reproducao.parar()`). O campo é
        // estático e sobrevive à Activity, então só guarda uma referência FRACA da WebView; a `MainActivity` o limpa em `onDestroy` (`AvisosDoServico.soltar`).
        val fraca = WeakReference(webView)
        AvisosDoServico.aoPararGravacao = { avisarJs(fraca, "__bmGravacaoParadaPelaNotificacao") }
        AvisosDoServico.aoPararMetronomo = { avisarJs(fraca, "__bmMetronomoParadoPelaNotificacao") }
        AvisosDoServico.aoFalharMetronomo = { avisarJs(fraca, "__bmServicoDoMetronomoFalhou") }
        AvisosDoServico.aoFalhar = { avisarJs(fraca, "__bmServicoDeGravacaoFalhou") }
        AvisosDoServico.aoParar = { avisarJs(fraca, "__bmParadoPelaNotificacao") }
        AvisosDoServico.aoAlternar = { avisarJs(fraca, "__bmAlternadoPelaNotificacao") }
        AvisosDoServico.aoAnterior = { avisarJs(fraca, "__bmHinoAnteriorPelaNotificacao") }
        AvisosDoServico.aoProximo = { avisarJs(fraca, "__bmHinoProximoPelaNotificacao") }
        AvisosDoServico.aoIrPara = { ms -> executarJs(fraca, scriptJs("__bmIrParaPelaNotificacao", (ms / 1000.0).toString())) }
    }

    @JavascriptInterface
    fun iniciar(titulo: String) {
        atividade.runOnUiThread {
            MidiaDoServico.tocando = true
            MidiaDoServico.hinoPausado = false
            MidiaDoServico.metronomoPausado = false
            MidiaDoServico.esquecerProgresso() // outro hino: o progresso do anterior não vale; o JavaScript manda o novo logo em seguida
            controle.ligar(titulo)
        }
    }

    /** O progresso do hino para a barra da notificação (posição e duração, em ms): o JavaScript manda ao começar, pausar, saltar e mudar o andamento; entre uma chamada e outra o Android anda a bolinha sozinho. Valores absurdos são limitados em `SessaoDeMidia`. */
    @JavascriptInterface
    fun progresso(posicaoMs: Long, duracaoMs: Long) {
        atividade.runOnUiThread {
            MidiaDoServico.posicaoMs = posicaoMs
            MidiaDoServico.duracaoMs = duracaoMs
            MidiaDoServico.posicaoEm = SystemClock.elapsedRealtime()
            MidiaDoServico.aoMudarProgresso?.invoke()
        }
    }

    /** Se o hino que toca tem anterior e seguinte na lista (I-47): a notificação mostra ou esconde esses botões. Sem mudança, não refaz a notificação. */
    @JavascriptInterface
    fun navegacao(anterior: Boolean, proximo: Boolean) {
        atividade.runOnUiThread {
            if (MidiaDoServico.temAnterior == anterior && MidiaDoServico.temProximo == proximo) return@runOnUiThread
            MidiaDoServico.temAnterior = anterior
            MidiaDoServico.temProximo = proximo
            if (MidiaDoServico.ativo) controle.ligar("")
        }
    }

    @JavascriptInterface
    fun parar() {
        atividade.runOnUiThread {
            MidiaDoServico.tocando = false
            MidiaDoServico.hinoPausado = false
            MidiaDoServico.esquecerProgresso()
            controle.desligarSeOcioso()
        }
    }

    /**
     * Hino ou metrônomo foram pausados (I-47): o serviço e a notificação ficam, sem som e com o botão "Tocar". `quem` é "hino" ou "metronomo"
     * (qualquer outro valor é ignorado). Parar de vez é `parar` ou `pararMetronomo`.
     */
    @JavascriptInterface
    fun pausar(quem: String) {
        atividade.runOnUiThread {
            marcarPausa(quem)
            controle.desligarSeOcioso()
        }
    }

    private fun marcarPausa(quem: String) {
        when (quem) {
            "hino" -> {
                MidiaDoServico.tocando = false
                MidiaDoServico.hinoPausado = true
            }
            "metronomo" -> {
                MidiaDoServico.metronomo = false
                MidiaDoServico.metronomoPausado = true
            }
        }
    }
}
