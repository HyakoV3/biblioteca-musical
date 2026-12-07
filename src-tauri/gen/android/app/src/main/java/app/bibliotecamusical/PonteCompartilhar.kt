package app.bibliotecamusical

import android.util.Base64
import android.webkit.JavascriptInterface
import java.io.File
import java.io.FileOutputStream

/**
 * Ponte para compartilhar uma gravação do Gravador, exposta à WebView como `window.BmCompartilhar`. O JavaScript entrega o áudio em pedaços
 * (base64: `comecar`, `parte`..., `enviar`); aqui ele vira um arquivo no cache do app e abre a folha de compartilhamento do sistema, que mostra
 * os apps mais usados da pessoa (WhatsApp etc.). Só escreve dentro de `cache/compartilhar` (o nome é saneado) e não lê nada do aparelho.
 * Os métodos chegam em uma thread da WebView; só abrir a folha passa para a thread principal (e a ponte espera o resultado).
 * Cada envio usa uma subpasta própria (`cache/compartilhar/<instante>/`), e só pastas com mais de uma hora são apagadas: o app de destino
 * (WhatsApp etc.) pode ainda estar lendo o arquivo de um envio anterior. O JavaScript envia um de cada vez.
 */
class PonteCompartilhar(private val atividade: MainActivity) {
    private val pasta = PastaDeEnvios(atividade)
    private var saida: FileOutputStream? = null
    private var arquivo: File? = null
    private var mime = "audio/*"

    /** O contexto do último envio chegou à área de transferência? O JavaScript lê depois de `enviarComTexto` (`getCopiouContexto`) para só avisar "copiado" quando foi mesmo. */
    @Volatile @get:JavascriptInterface var copiouContexto = false
        private set

    /** Apaga TODAS as cópias de gravações enviadas que ficaram no cache (o JavaScript chama ao "Apagar todas" do Gravador). Não mexe no envio em andamento. */
    @JavascriptInterface
    @Synchronized
    fun limparTudo(): Boolean = pasta.limparTudo(arquivo?.parentFile)

    /** Começa um novo arquivo, numa subpasta nova. Envios com mais de uma hora são apagados (a pasta não cresce). Devolve false se não deu para criar. */
    @JavascriptInterface
    @Synchronized
    fun comecar(nome: String, tipo: String): Boolean {
        cancelar()
        return try {
            val f = pasta.novoArquivo(nome)
            saida = FileOutputStream(f)
            arquivo = f
            mime = mimeValido(tipo)
            true
        } catch (e: Exception) {
            android.util.Log.w("bm", "compartilhar: não criou o arquivo", e)
            cancelar()
            false
        }
    }

    @JavascriptInterface
    @Synchronized
    fun parte(base64: String): Boolean {
        val s = saida ?: return false
        return try {
            s.write(Base64.decode(base64, Base64.DEFAULT))
            true
        } catch (e: Exception) {
            android.util.Log.w("bm", "compartilhar: falhou ao gravar um pedaço", e)
            cancelar()
            false
        }
    }

    /** Fecha o arquivo e abre a folha de compartilhamento. Devolve false se algo falhou antes de abrir. */
    @JavascriptInterface
    fun enviar(titulo: String): Boolean = enviarComTexto(titulo, "")

    /** Igual a `enviar`, com um texto (o contexto da gravação, em Markdown) que vai junto do áudio, abaixo dele; também é copiado (ver `copiouContexto`). */
    @JavascriptInterface
    @Synchronized
    fun enviarComTexto(titulo: String, texto: String): Boolean {
        val f = fecharArquivo() ?: return false
        return try {
            val folha = montarFolha(atividade, DadosEnvio(f, mime, titulo, texto))
            val resultado = abrirFolha(atividade, folha)
            if (resultado.abriu) copiouContexto = resultado.copiou
            if (!resultado.abriu) cancelar() else arquivo = null // aberta: o arquivo fica para o app de destino ler
            resultado.abriu
        } catch (e: Exception) {
            android.util.Log.w("bm", "compartilhar: não preparou o envio", e)
            false
        }
    }

    /** Fecha o arquivo e devolve-o se está pronto para enviar; se não (falhou ao fechar, sumiu ou está vazio), cancela o envio e devolve null. */
    private fun fecharArquivo(): File? {
        val f = arquivo
        val fechou = fecharSaida(saida)
        if (fechou) saida = null
        if (!fechou || f == null || !f.exists() || f.length() == 0L) {
            cancelar()
            return null
        }
        return f
    }

    /** Descarta o envio em andamento: fecha o arquivo e apaga o que já foi escrito. Chamada pelo JavaScript quando algo falha depois de `comecar`. */
    @JavascriptInterface
    @Synchronized
    fun cancelar() {
        try {
            saida?.close()
        } catch (_: Exception) {
        }
        saida = null
        arquivo?.let { it.parentFile?.deleteRecursively() }
        arquivo = null
    }
}
