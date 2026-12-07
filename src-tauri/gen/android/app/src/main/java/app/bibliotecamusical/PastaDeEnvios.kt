package app.bibliotecamusical

import java.io.File

/**
 * A pasta `cache/compartilhar` dos envios de gravação (ver `PonteCompartilhar`): cada envio ganha uma subpasta própria (`<instante>/`) e só pastas com
 * mais de uma hora são apagadas, porque o app de destino (WhatsApp etc.) pode ainda estar lendo o arquivo de um envio anterior.
 */
internal class PastaDeEnvios(private val atividade: MainActivity) {
    private val umaHora = 60L * 60 * 1000

    private fun pasta() = File(atividade.cacheDir, "compartilhar")

    /** Apaga os envios com mais de uma hora. Chamada ao abrir o app (o cache pode ter ficado de uma sessão anterior que não chegou a começar outro envio). */
    @Synchronized
    fun limparAntigos() {
        try {
            val agora = System.currentTimeMillis()
            pasta().listFiles()?.forEach { if (agora - it.lastModified() > umaHora) it.deleteRecursively() }
        } catch (e: Exception) {
            android.util.Log.w("bm", "compartilhar: não limpou os envios antigos", e)
        }
    }

    /** Apaga TODAS as cópias que ficaram no cache, menos a pasta `emAndamento` (o envio em curso). Devolve false se algo não pôde ser apagado. */
    @Synchronized
    fun limparTudo(emAndamento: File?): Boolean {
        return try {
            var tudo = true
            pasta().listFiles()?.forEach { if (it != emAndamento && !it.deleteRecursively()) tudo = false }
            tudo
        } catch (e: Exception) {
            android.util.Log.w("bm", "compartilhar: não limpou as cópias enviadas", e)
            false
        }
    }

    /** Cria a subpasta do envio (nomeada pelo instante) e devolve o arquivo dentro dela, com o nome saneado. */
    @Synchronized
    fun novoArquivo(nome: String): File {
        val raiz = pasta()
        raiz.mkdirs()
        limparAntigos()
        val dir = File(raiz, System.currentTimeMillis().toString())
        dir.mkdirs()
        return File(dir, nomeSaneado(nome))
    }
}
