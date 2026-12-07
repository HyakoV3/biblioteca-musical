package app.bibliotecamusical

import android.webkit.JavascriptInterface

/**
 * A parte da ponte `window.BmServico` que mede a memória do aparelho para o diagnóstico de som (LEVE-13), separada de `PonteDoAparelho` (que ela herda; `PonteDeGravacaoEMetronomo` herda desta):
 * o JavaScript chama tudo no mesmo objeto `BmServico`. Os métodos chegam em uma thread da WebView.
 */
open class PonteDaMemoria(atividade: MainActivity) : PonteDoAparelho(atividade) {
    /** A memória do aparelho em JSON (RAM total, livre, limiar, pouca memória, RAM baixa e o PSS do app, que SUBCONTA: a WebView é outro processo). */
    @JavascriptInterface
    fun memoria(): String {
        return MemoriaDoAparelho.leitura(atividade)
    }

    /** Começa a contar os avisos de pressão de memória (zera a contagem). Quem chama TEM de chamar `pararMonitorDeMemoria`. */
    @JavascriptInterface
    fun iniciarMonitorDeMemoria() {
        atividade.monitorDeMemoria.comecar()
    }

    /** Para de contar (remove o ouvinte) e devolve quantos avisos de pressão chegaram desde o início. */
    @JavascriptInterface
    fun pararMonitorDeMemoria(): Int {
        return atividade.monitorDeMemoria.parar()
    }
}
