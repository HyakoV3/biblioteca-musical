[Português](apk-de-teste.md) · [English](apk-de-teste.en.md) · **Español**

# APK de prueba cerrada

> Esta página traduce solo la guía para quien prueba y un resumen para quien publica. El registro completo (cómo se genera y firma el APK, el historial de versiones y las verificaciones después de cada merge) está en portugués en [`apk-de-teste.md`](apk-de-teste.md).

## Para quien va a probar

La app es **independiente y no oficial** (no tiene vínculo con la Congregación Cristiana en Brasil) y ya está en Google Play; este APK es para probar fuera de la tienda, y todavía puede fallar. Para instalarla:

1. **Instale el APK** como en [`android.es.md`](android.es.md) (descargue el `.apk` más nuevo de Releases, por ejemplo `bibliotecamusical-1.5.0.apk`, permita la instalación desde fuera de la tienda y **actualice encima, sin desinstalar**).
2. **Antes de desinstalar, por cualquier motivo,** recuerde que eso borra las grabaciones guardadas y los paquetes descargados (la app no hace copia de seguridad de las grabaciones): comparta antes, con el botón **Compartir** del Grabador, las que quiera conservar.
3. **Compruebe la versión** en Ajustes, en la tarjeta "Versión y estado" (la versión aparece junto al título; abierta, el botón **Copiar el estado** copia el texto para pegarlo en el reporte), e indíquela al reportar un problema.
4. **Para reportar:** cuente a quien le pasó el enlace qué hizo, qué esperaba y qué ocurrió, y la versión. No envíe datos personales.

La app ya abre con **5 himnos de ejemplo** (dominio público, con letra y partitura) para que vea cómo funciona. En el primer acceso ofrece **descargar el himnario** (cerca de 4 MB); las partituras y los sonidos grabados son opcionales, en Ajustes, "Contenido". Una vez descargados, todo funciona sin conexión.

## Para quien publica

Los APK salen por el Release de GitHub. El contenido (himnario y partituras) **no va dentro del APK**: la app lo descarga del repositorio `HyakoV3/biblioteca-musical-pacotes`. La autorización del transcriptor para distribuir ese contenido está registrada en [`licencas-de-terceiros.md`](licencas-de-terceiros.md); **no cubre** a los autores de las letras y de la música ni la edición del himnario. Antes de cualquier publicación abierta (tienda o tag final), esos derechos deben decidirse.

Una compilación puede, si hace falta, llevar un `hinario.json` **dentro del binario** (el historial de la página en portugués cuenta cómo). El contenido **nunca entra en Git**: solo se informa la ruta del archivo en el momento de compilar.
