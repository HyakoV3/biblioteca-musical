package app.bibliotecamusical

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import androidx.core.content.FileProvider
import java.io.File
import java.io.FileOutputStream
import java.util.concurrent.FutureTask
import java.util.concurrent.TimeUnit

// Os passos do envio de uma gravação (arquivo, folha de compartilhamento, área de transferência), separados da `PonteCompartilhar`, que só guarda o estado do envio em andamento.

/** Copia o contexto para a área de transferência (thread principal), porque o WhatsApp ignora o `EXTRA_TEXT` com áudio. Devolve se copiou; falhar não impede o envio. */
private fun copiarContexto(contexto: Context, texto: String): Boolean {
    if (texto.isBlank()) return false
    return try {
        (contexto.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager).setPrimaryClip(ClipData.newPlainText("contexto", texto))
        true
    } catch (e: Exception) {
        android.util.Log.w("bm", "compartilhar: não copiou o contexto", e)
        false
    }
}

/** Deixa só letras, números e `._-` no nome do arquivo (até 80 caracteres); vazio vira "gravacao". */
internal fun nomeSaneado(nome: String): String = nome.replace(Regex("[^A-Za-z0-9._-]"), "_").take(80).ifEmpty { "gravacao" }

/** Só aceita um tipo MIME no formato `tipo/subtipo`; qualquer outra coisa vira o tipo genérico de áudio. */
internal fun mimeValido(tipo: String): String = if (tipo.matches(Regex("[a-z]+/[a-z0-9.+-]+"))) tipo else "audio/*"

/** Fecha o arquivo em escrita. Devolve false se o fechamento falhou (quem chama cancela o envio). */
internal fun fecharSaida(saida: FileOutputStream?): Boolean =
    try {
        saida?.close()
        true
    } catch (e: Exception) {
        false
    }

/** O que vai na folha de compartilhamento: o arquivo, o tipo MIME, o título da folha e o texto que acompanha o áudio. */
internal class DadosEnvio(val arquivo: File, val mime: String, val titulo: String, val texto: String)

/** Monta a folha de compartilhamento do sistema para o arquivo (com o texto abaixo do áudio, se houver). */
internal fun montarFolha(atividade: MainActivity, dados: DadosEnvio): FolhaPronta {
    val uri = FileProvider.getUriForFile(atividade, "${atividade.packageName}.fileprovider", dados.arquivo)
    val envio = Intent(Intent.ACTION_SEND).apply {
        type = dados.mime
        putExtra(Intent.EXTRA_STREAM, uri)
        if (dados.texto.isNotBlank()) putExtra(Intent.EXTRA_TEXT, dados.texto.take(4000))
        addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
    }
    return FolhaPronta(Intent.createChooser(envio, dados.titulo.take(80)), dados.texto)
}

/** A folha montada e o texto que, além de ir com o áudio, também é copiado para a área de transferência. */
internal class FolhaPronta(val intent: Intent, val texto: String)

/** O resultado de abrir a folha: se abriu e, nesse caso, se o contexto foi copiado para a área de transferência. */
internal class ResultadoDaFolha(val abriu: Boolean, val copiou: Boolean)

/** Abre a folha na thread principal e espera o resultado de verdade (`startActivity` falha ali). */
internal fun abrirFolha(atividade: MainActivity, folha: FolhaPronta): ResultadoDaFolha {
    val abrir = FutureTask<ResultadoDaFolha> {
        try {
            atividade.startActivity(folha.intent)
            ResultadoDaFolha(true, copiarContexto(atividade, folha.texto))
        } catch (e: Exception) {
            android.util.Log.w("bm", "compartilhar: não abriu a folha", e)
            ResultadoDaFolha(false, false)
        }
    }
    atividade.runOnUiThread(abrir)
    return abrir.get(5, TimeUnit.SECONDS)
}
