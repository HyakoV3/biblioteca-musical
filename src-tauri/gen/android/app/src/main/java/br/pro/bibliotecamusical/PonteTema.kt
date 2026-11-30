package br.pro.bibliotecamusical

import android.graphics.Color
import android.graphics.drawable.ColorDrawable
import android.os.Build
import android.webkit.JavascriptInterface
import androidx.core.view.WindowInsetsControllerCompat

/**
 * Ponte do tema, exposta à WebView como `window.BmTema`. O app roda de ponta a ponta (as barras do sistema são transparentes e o JavaScript pinta por baixo), mas a cor dos ÍCONES
 * das barras (relógio e bateria, gestos ou botões) o sistema escolheria pelo modo do aparelho, não pelo tema do app. O JavaScript diz se o fundo é escuro e qual é a cor;
 * aqui os ícones ficam claros sobre fundo escuro (e escuros sobre claro) e a janela ganha o mesmo fundo (sem lampejo ao girar a tela ou voltar ao app).
 * O método chega em uma thread da WebView; mexer na janela passa para a thread principal.
 */
class PonteTema(private val atividade: MainActivity) {
    /** `fundo` é `#rrggbb`; um valor que não seja cor é ignorado. */
    @JavascriptInterface
    fun definir(escuro: Boolean, fundo: String) {
        val cor = try { Color.parseColor(fundo) } catch (_: IllegalArgumentException) { return }
        atividade.runOnUiThread {
            val janela = atividade.window
            janela.setBackgroundDrawable(ColorDrawable(cor))
            // Sem a película que o Android põe atrás da navegação de 3 botões: o fundo do app aparece até a borda.
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) janela.isNavigationBarContrastEnforced = false
            WindowInsetsControllerCompat(janela, janela.decorView).apply {
                isAppearanceLightStatusBars = !escuro
                isAppearanceLightNavigationBars = !escuro
            }
        }
    }
}
