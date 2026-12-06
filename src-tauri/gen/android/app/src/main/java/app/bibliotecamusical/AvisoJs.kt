package app.bibliotecamusical

import android.webkit.WebView
import java.lang.ref.WeakReference

/** O script que chama `window.<funcao>(argumento)` só se a função estiver definida. */
internal fun scriptJs(funcao: String, argumento: String) = "window.$funcao && window.$funcao($argumento)"

/** Roda o script na WebView (na thread dela), se ela ainda existir. */
internal fun executarJs(fraca: WeakReference<WebView>, script: String) {
    fraca.get()?.let { wv -> wv.post { wv.evaluateJavascript(script, null) } }
}

/** Chama `window.<funcao>()` na WebView (na thread dela), se ela ainda existir e a função estiver definida. */
internal fun avisarJs(fraca: WeakReference<WebView>, funcao: String) = executarJs(fraca, scriptJs(funcao, ""))
