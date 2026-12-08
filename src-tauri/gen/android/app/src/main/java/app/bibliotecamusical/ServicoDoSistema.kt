package app.bibliotecamusical

import android.content.Context

/** Abre um serviço do sistema (`ActivityManager`, `AudioManager`…); se o aparelho recusar, registra no log e devolve null, para quem chama seguir só com o que deu para ler. */
internal inline fun <reified T : Any> servicoDoSistema(contexto: Context, nome: String): T? =
    try {
        contexto.getSystemService(nome) as T
    } catch (e: Exception) {
        android.util.Log.w("bm", "não deu para abrir o ${T::class.java.simpleName}", e)
        null
    }
