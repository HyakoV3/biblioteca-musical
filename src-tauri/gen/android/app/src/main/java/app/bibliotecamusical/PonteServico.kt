package app.bibliotecamusical

import android.os.SystemClock
import android.webkit.JavascriptInterface
import android.webkit.WebView
import java.lang.ref.WeakReference

/**
 * Ponte entre o JavaScript do app e o serviço de reprodução (I-22), exposta à WebView como `window.BmServico`. O app só carrega conteúdo
 * local, e a ponte só aceita um título de hino (texto) e o pedido de ligar ou desligar o serviço; não lê nada do aparelho.
 * Os métodos chegam em uma thread da WebView, então tudo o que mexe no Android passa para a thread principal.
 * Os métodos que consultam ou ajustam o aparelho (fone, tela, estado do áudio) vêm de `PonteDoAparelho`, que também aparece em `window.BmServico`.
 */
class PonteServico(atividade: MainActivity, webView: WebView) : PonteDoAparelho(atividade) {
    private val controle = ControleDoServico(atividade)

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
        AvisosDoServico.aoIrPara = { ms -> avisarJsComNumero(fraca, "__bmIrParaPelaNotificacao", ms / 1000.0) }
    }

    @JavascriptInterface
    fun iniciar(titulo: String) {
        atividade.runOnUiThread {
            ServicoAudio.tocando = true
            ServicoAudio.hinoPausado = false
            ServicoAudio.metronomoPausado = false
            ServicoAudio.esquecerProgresso() // outro hino: o progresso do anterior não vale; o JavaScript manda o novo logo em seguida
            controle.ligar(titulo)
        }
    }

    /**
     * O progresso do hino para a barra da notificação: a posição e a duração, em milissegundos. O JavaScript manda ao começar, pausar, saltar e mudar o andamento; entre uma chamada e outra
     * o Android anda a bolinha sozinho. Valores absurdos (negativos, ou posição além do fim) são limitados em `SessaoDeMidia`.
     */
    @JavascriptInterface
    fun progresso(posicaoMs: Long, duracaoMs: Long) {
        atividade.runOnUiThread {
            ServicoAudio.posicaoMs = posicaoMs
            ServicoAudio.duracaoMs = duracaoMs
            ServicoAudio.posicaoEm = SystemClock.elapsedRealtime()
            ServicoAudio.aoMudarProgresso?.invoke()
        }
    }

    /** Se o hino que toca tem anterior e seguinte na lista (I-47): a notificação mostra ou esconde esses botões. Sem mudança, não refaz a notificação. */
    @JavascriptInterface
    fun navegacao(anterior: Boolean, proximo: Boolean) {
        atividade.runOnUiThread {
            if (ServicoAudio.temAnterior == anterior && ServicoAudio.temProximo == proximo) return@runOnUiThread
            ServicoAudio.temAnterior = anterior
            ServicoAudio.temProximo = proximo
            if (ServicoAudio.ativo) controle.ligar("")
        }
    }

    /** A segunda linha da notificação com o metrônomo (andamento e compasso, já formatados pelo JavaScript); texto limitado a 40 caracteres. */
    @JavascriptInterface
    fun textoDoMetronomo(texto: String) {
        atividade.runOnUiThread {
            val novo = texto.take(40)
            if (ServicoAudio.textoMetronomo == novo) return@runOnUiThread
            ServicoAudio.textoMetronomo = novo
            if (ServicoAudio.ativo && (ServicoAudio.metronomo || ServicoAudio.metronomoPausado)) controle.ligar("")
        }
    }

    @JavascriptInterface
    fun parar() {
        atividade.runOnUiThread {
            ServicoAudio.tocando = false
            ServicoAudio.hinoPausado = false
            ServicoAudio.esquecerProgresso()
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
            when (quem) {
                "hino" -> {
                    ServicoAudio.tocando = false
                    ServicoAudio.hinoPausado = true
                }
                "metronomo" -> {
                    ServicoAudio.metronomo = false
                    ServicoAudio.metronomoPausado = true
                }
            }
            controle.desligarSeOcioso()
        }
    }

    /** O Gravador começou a gravar: o serviço (agora também com o tipo microfone) mantém a gravação viva com a tela bloqueada ou o app em segundo plano. */
    @JavascriptInterface
    fun iniciarGravacao() {
        atividade.runOnUiThread {
            ServicoAudio.gravando = true
            controle.ligar("")
        }
    }

    /** O metrônomo ligou: o serviço (tipo mídia, wake lock sem limite) mantém o clique vivo com a tela bloqueada ou o app em segundo plano. */
    @JavascriptInterface
    fun iniciarMetronomo() {
        atividade.runOnUiThread {
            ServicoAudio.metronomo = true
            ServicoAudio.metronomoPausado = false
            ServicoAudio.hinoPausado = false // um som de cada vez: o metrônomo que começa tira o hino pausado da notificação
            controle.ligar("")
        }
    }

    @JavascriptInterface
    fun pararMetronomo() {
        atividade.runOnUiThread {
            ServicoAudio.metronomo = false
            ServicoAudio.metronomoPausado = false
            controle.desligarSeOcioso()
        }
    }

    @JavascriptInterface
    fun pararGravacao() {
        atividade.runOnUiThread {
            ServicoAudio.gravando = false
            controle.desligarSeOcioso()
        }
    }
}

/** Chama `window.<funcao>(numero)` na WebView (na thread dela), se ela ainda existir e a função estiver definida. */
private fun avisarJsComNumero(fraca: WeakReference<WebView>, funcao: String, numero: Double) {
    fraca.get()?.let { wv ->
        wv.post { wv.evaluateJavascript("window.$funcao && window.$funcao($numero)", null) }
    }
}

/** Chama `window.<funcao>()` na WebView (na thread dela), se ela ainda existir e a função estiver definida. */
private fun avisarJs(fraca: WeakReference<WebView>, funcao: String) {
    fraca.get()?.let { wv ->
        wv.post { wv.evaluateJavascript("window.$funcao && window.$funcao()", null) }
    }
}
