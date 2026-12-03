# Add project specific ProGuard rules here.
# You can control the set of applied configuration files using the
# proguardFiles setting in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# If your project uses WebView with JS, uncomment the following
# and specify the fully qualified class name to the JavaScript interface
# class:
#-keepclassmembers class fqcn.of.javascript.interface.for.webview {
#   public *;
#}

# Uncomment this to preserve the line number information for
# debugging stack traces.
#-keepattributes SourceFile,LineNumberTable

# If you keep the line number information, uncomment this to
# hide the original source file name.
#-renamesourcefileattribute SourceFile

# As pontes do JavaScript (`window.BmServico`, `BmCompartilhar`, `BmTema`): a WebView as encontra por reflexão, pelo NOME do método. Sem esta regra o R8
# do release pode renomear ou remover os métodos `@JavascriptInterface`, inclusive os herdados (`PonteDoAparelho` -> `PonteServico`), e o JS deixa de achá-los.
-keepattributes JavascriptInterface
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
-keep class app.bibliotecamusical.PonteDoAparelho { *; }
