package app.bibliotecamusical

import android.webkit.JavascriptInterface

/**
 * A parte da ponte `window.BmServico` que liga e desliga a gravação e o metrônomo no serviço, separada de `PonteServico` (que a herda: o JavaScript
 * chama tudo no mesmo objeto). Dona do `ControleDoServico`, que a `PonteServico` também usa. Os métodos chegam em uma thread da WebView, então tudo
 * o que mexe no Android passa para a thread principal.
 */
open class PonteDeGravacaoEMetronomo(atividade: MainActivity) : PonteDaMemoria(atividade) {
    protected val controle = ControleDoServico(atividade)

    /** A segunda linha da notificação com o metrônomo (andamento e compasso, já formatados pelo JavaScript); texto limitado a 40 caracteres. */
    @JavascriptInterface
    fun textoDoMetronomo(texto: String) {
        atividade.runOnUiThread {
            val novo = texto.take(40)
            if (MidiaDoServico.textoMetronomo == novo) return@runOnUiThread
            MidiaDoServico.textoMetronomo = novo
            if (MidiaDoServico.ativo && (MidiaDoServico.metronomo || MidiaDoServico.metronomoPausado)) controle.ligar("")
        }
    }

    /** O Gravador começou a gravar: o serviço (agora também com o tipo microfone) mantém a gravação viva com a tela bloqueada ou o app em segundo plano. */
    @JavascriptInterface
    fun iniciarGravacao() {
        atividade.runOnUiThread {
            MidiaDoServico.gravando = true
            controle.ligar("")
            if (MidiaDoServico.gravando) Silencio.aplicar(atividade) // o serviço pode ter recusado e zerado a gravação: aí não há o que silenciar
        }
    }

    /** O metrônomo ligou: o serviço (tipo mídia, wake lock sem limite) mantém o clique vivo com a tela bloqueada ou o app em segundo plano. */
    @JavascriptInterface
    fun iniciarMetronomo() {
        atividade.runOnUiThread {
            MidiaDoServico.metronomo = true
            MidiaDoServico.metronomoPausado = false
            MidiaDoServico.hinoPausado = false // um som de cada vez: o metrônomo que começa tira o hino pausado da notificação
            controle.ligar("")
        }
    }

    @JavascriptInterface
    fun pararMetronomo() {
        atividade.runOnUiThread {
            MidiaDoServico.metronomo = false
            MidiaDoServico.metronomoPausado = false
            controle.desligarSeOcioso()
        }
    }

    @JavascriptInterface
    fun pararGravacao() {
        atividade.runOnUiThread {
            MidiaDoServico.gravando = false
            Silencio.restaurar(atividade) // o aparelho volta como estava, mesmo que o serviço fique de pé por um hino ou pelo metrônomo
            controle.desligarSeOcioso()
        }
    }
}
