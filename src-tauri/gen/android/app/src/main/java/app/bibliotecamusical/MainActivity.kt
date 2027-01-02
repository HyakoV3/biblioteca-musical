package app.bibliotecamusical

import android.content.res.Configuration
import android.os.Build
import android.os.Bundle
import android.view.View
import android.webkit.WebView
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsControllerCompat

class MainActivity : TauriActivity() {
  private var compartilhar: PonteCompartilhar? = null
  private var webView: WebView? = null

  /** Conta os avisos de pressão de memória durante o diagnóstico de som (`PonteDaMemoria`); removido em `onDestroy` se o teste não chegou a pará-lo. */
  val monitorDeMemoria = MonitorDeMemoria(this)

  /** A atividade está em segundo plano (entre `onPause` e `onResume`): só então a WebView pode ser pausada de novo quando o áudio acaba. */
  @Volatile
  private var emSegundoPlano = false

  override fun onCreate(savedInstanceState: Bundle?) {
    // De ponta a ponta sem o `enableEdgeToEdge` do androidx.activity: ele chama `Window.setStatusBarColor`, `setNavigationBarColor` e o modo de recorte `SHORT_EDGES`, que o Android 15 descontinuou (aviso da Play Console).
    // As barras transparentes, o recorte da câmera e as películas de contraste vêm do TEMA (`res/values*/themes.xml`). No Android 15+ (targetSdk 35+) a exibição de ponta a ponta já é o padrão e a chamada
    // abaixo, também descontinuada lá, nem roda; ela vale para as versões anteriores.
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.VANILLA_ICE_CREAM) WindowCompat.setDecorFitsSystemWindows(window, false)
    // A cor dos ícones das barras já na abertura, pelo modo do aparelho (o que o `enableEdgeToEdge` fazia); sem isto os ícones ficariam brancos sobre o fundo claro até a página carregar.
    // Depois o JavaScript a troca pelo tema do app (`PonteTema`, `window.BmTema`).
    val noturno = (resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES
    WindowInsetsControllerCompat(window, window.decorView).apply {
      isAppearanceLightStatusBars = !noturno
      isAppearanceLightNavigationBars = !noturno
    }
    super.onCreate(savedInstanceState)
  }

  // A ponte do serviço de reprodução (I-22): `window.BmServico`, usada pelo JavaScript para ligar e desligar o serviço em primeiro plano.
  override fun onWebViewCreate(webView: WebView) {
    this.webView = webView
    // O processo da WebView (o "renderizador") perde prioridade quando a tela não está à vista, e o som sintetizado, que é calculado na hora, falha ou estala. Com `waivedWhenNotVisible = false` ele
    // mantém a prioridade de "importante" mesmo escondido. (Só existe a partir do Android 8; antes, nada a fazer.)
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) webView.setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, false)
    // Quando o serviço de áudio acaba com o app ainda em segundo plano, garante que a WebView esteja pausada (senão o JavaScript e a renderização gastariam bateria à toa).
    MidiaDoServico.aoOcioso = { runOnUiThread { pausarSeOcioso() } }
    // Sem o brilho/elástico de fim de rolagem nem o gesto de puxar para atualizar: no app não há o que recarregar, e o efeito só atrapalha (o CSS `overscroll-behavior` cobre o resto).
    webView.overScrollMode = View.OVER_SCROLL_NEVER
    registrarPontes(webView)
  }

  private fun registrarPontes(webView: WebView) {
    webView.addJavascriptInterface(PonteServico(this, webView), "BmServico")
    // A ponte de compartilhar uma gravação (Gravador): `window.BmCompartilhar`, abre a folha de compartilhamento do sistema.
    val outra = PonteCompartilhar(this)
    PastaDeEnvios(this).limparAntigos() // cópias de gravações enviadas numa sessão anterior não ficam no cache sem prazo
    compartilhar = outra
    webView.addJavascriptInterface(outra, "BmCompartilhar")
    // A ponte do tema: `window.BmTema`, a cor dos ícones das barras do sistema e o fundo da janela.
    webView.addJavascriptInterface(PonteTema(this), "BmTema")
    // A ponte do silêncio: `window.BmSilencio`, a opção de silenciar o celular enquanto o Gravador grava (Não Perturbe).
    webView.addJavascriptInterface(PonteSilencio(this), "BmSilencio")
  }

  // O WryActivity pausa a WebView em `onPause` (ao ir para segundo plano ou bloquear a tela), e é assim que fica: o app NÃO a religa de imediato. Antes ele chamava `webView.onResume()` aqui
  // com o áudio ligado, para o som não cair; esse "pausa e volta" a cada bloqueio ou desbloqueio da tela estalava o som, e sem ele o estalo diminuiu bastante (teste do responsável, APK
  // 2952dc6, 2026-11-23). Quem segura o som com a tela bloqueada é o serviço em primeiro plano (`ServicoAudio`) com a prioridade do renderizador (`onWebViewCreate`).
  override fun onPause() {
    super.onPause()
    emSegundoPlano = true
  }

  override fun onResume() {
    emSegundoPlano = false
    super.onResume()
  }

  /** O áudio acabou: se o app segue em segundo plano, garante que a WebView esteja pausada (hoje ela já foi pausada em `onPause`; isto é só uma segurança). */
  private fun pausarSeOcioso() {
    if (emSegundoPlano && !(MidiaDoServico.tocando || MidiaDoServico.gravando || MidiaDoServico.metronomo)) webView?.onPause()
  }

  override fun onDestroy() {
    MidiaDoServico.aoOcioso = null
    monitorDeMemoria.parar()
    webView = null
    AvisosDoServico.soltar()
    compartilhar?.cancelar() // a Activity foi destruída no meio de um envio: não deixa o arquivo aberto
    compartilhar = null
    // Fechar o app de vez (não uma recriação por rotação) leva a WebView, e com ela o som: o serviço e a notificação não ficam sobrando.
    if (isFinishing) stopService(android.content.Intent(this, ServicoAudio::class.java))
    super.onDestroy()
  }
}
