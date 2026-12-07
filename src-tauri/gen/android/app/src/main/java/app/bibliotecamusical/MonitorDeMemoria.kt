package app.bibliotecamusical

import android.content.ComponentCallbacks2
import android.content.Context
import android.content.res.Configuration

/**
 * Conta os avisos de pressão de memória do sistema (`onTrimMemory` e `onLowMemory`) entre `comecar` e `parar`, para o diagnóstico de som (LEVE-13): a pressão no momento do estalo é o que interessa.
 * Registrado no contexto do APLICATIVO (o `WryActivity` gerado só repassa esses avisos ao Rust e não se edita) e sempre removido em `parar`, que a ponte e o `onDestroy` da atividade chamam.
 * Os avisos chegam na thread principal; a contagem é `@Volatile` porque a ponte a lê em outra.
 */
class MonitorDeMemoria(private val contexto: Context) : ComponentCallbacks2 {
    @Volatile
    private var ativo = false

    @Volatile
    private var avisos = 0

    /** Zera a contagem e passa a ouvir. Chamar de novo sem `parar` só zera de novo (não registra duas vezes). */
    @Synchronized
    fun comecar() {
        avisos = 0
        if (ativo) return
        contexto.applicationContext.registerComponentCallbacks(this)
        ativo = true
    }

    /** Deixa de ouvir e devolve quantos avisos chegaram desde `comecar` (0 se nunca começou). Pode ser chamado várias vezes. */
    @Synchronized
    fun parar(): Int {
        if (ativo) contexto.applicationContext.unregisterComponentCallbacks(this)
        ativo = false
        return avisos
    }

    override fun onTrimMemory(level: Int) {
        avisos++
    }

    @Suppress("OVERRIDE_DEPRECATION")
    override fun onLowMemory() {
        avisos++
    }

    override fun onConfigurationChanged(newConfig: Configuration) {}
}
