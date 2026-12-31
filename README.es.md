[Português](README.md) · [English](README.en.md) · **Español**

# Biblioteca Musical

Aplicación gratuita y de código abierto para músicos en entrenamiento: estudiar himnos escuchando cada voz (soprano, contralto, tenor y bajo) y siguiendo la letra. Hecha con **Tauri 2 + Svelte 5 (SvelteKit) + TypeScript + Rust**, con puente nativo en **Kotlin** en Android (iOS está en preparación, aún sin puente nativo en Swift). El objetivo principal es **Android**; el escritorio sirve para desarrollar.

> **Aviso:** proyecto **no oficial**, sin vínculo con la Congregación Cristiana en Brasil (Congregação Cristã no Brasil). La app no se vende y no puede usarse para vender contenido.

**Estado:** en desarrollo activo y disponible en [Google Play](https://play.google.com/store/apps/details?id=app.bibliotecamusical) (el sitio web es [bibliotecamusical.app](https://bibliotecamusical.app)). La versión de la tienda puede ir un paso por detrás de la más reciente aquí en GitHub (versión 1.5.0); vea las [versiones](https://github.com/HyakoV3/biblioteca-musical/releases). ¿Quiere ayudar? Vea [`CONTRIBUTING.es.md`](CONTRIBUTING.es.md); para fallas de seguridad, [`SECURITY.es.md`](SECURITY.es.md).

> Los documentos detallados de `docs/` están escritos en portugués, el idioma de trabajo del proyecto. Los archivos enlazados abajo apuntan a ellos.

## Sobre el contenido

Este repositorio contiene **solo código**.

- **Excepción:** los **5 himnos de dominio público** del paquete de ejemplo (`src-tauri/exemplo/`), con la procedencia de cada uno en [`docs/licencas-de-terceiros.md`](docs/licencas-de-terceiros.md) y la [guía del paquete, en portugués](https://github.com/HyakoV3/biblioteca-musical-pacotes/blob/main/docs/pacote-de-exemplo.md).
- **Fuera del repositorio:** ningún otro himno real está aquí. Letras, partituras y audios quedan fuera de Git (en la carpeta `content/`, que se ignora) y solo deben distribuirse con autorización de quien tiene los derechos. La del transcriptor, Enéias Ramos, está registrada en [`docs/licencas-de-terceiros.md`](docs/licencas-de-terceiros.md); la de los autores de las letras y de la música, y la de la edición, no.
- **Fuera de la app:** el himnario y las partituras no vienen dentro de ella. La persona los descarga una vez en Ajustes (el primer acceso ofrece la descarga del himnario) y quedan en el aparato.
- **Verificación:** la descarga se verifica por tamaño y SHA-256, con una barra de avance (90% la descarga, el resto la verificación y la instalación). Los paquetes llevan el SHA-256 en el nombre (`hinario-<sha8>.json`, `partituras-<sha8>.zip`); vea [`docs/pacotes.md`](docs/pacotes.md) y [`docs/pacotes.md`](docs/pacotes.md).
- **Pruebas:** los archivos de `src-tauri/tests/fixtures/` son **ficticios**.
- **Formato de los datos:** [`docs/FORMATO.md`](docs/FORMATO.md).

El código se escribió desde cero: no se copió código ni archivos de otras aplicaciones.

## Funciones

- **Escuchar:** el himno completo o solo una parte, con volumen, instrumento y tempo por voz, y transposición de tono. «Solo mi voz» resalta una voz u omite la suya; se puede repetir un tramo (con «Acelerar») y oír la cuenta de entrada y el clic durante el himno.
- **Leer:** letra con karaoke y partitura con el compás que está sonando resaltado (la partitura es opcional, descargada en Ajustes).
- **Buscar:** por número, título, autoría, verso o tono, con el atajo **Continuar donde lo dejaste**.
- **Practicar:** afinador (da el tono y dice la nota que usted toca, con el tono de su instrumento), metrónomo y grabador, que siguen con la pantalla bloqueada.
- **Sonido:** sintetizado en el aparato por defecto, con un paquete opcional de instrumentos grabados y control de la salida de audio ([`docs/pacotes.md`](docs/pacotes.md), [`docs/saida-de-audio.md`](docs/saida-de-audio.md)).
- **Para todos:** claro, oscuro y alto contraste, en portugués, español e inglés, con áreas táctiles de 44 px ([`docs/design-tokens.md`](docs/design-tokens.md), [`docs/TRADUCOES.md`](docs/TRADUCOES.md)).

Todos los detalles están en [`docs/funcionalidades.md`](docs/funcionalidades.md) (en portugués).

## Paquetes y conversor de partituras

La generación de paquetes vive en el [repositorio de paquetes](https://github.com/HyakoV3/biblioteca-musical-pacotes): el conversor `mscx2json` (Rust, de archivos de MuseScore `.mscx` al `hinario.json` de la app), los generadores de partituras y de sonidos, las fuentes de dominio público y la guía paso a paso para publicar. Aquí quedan solo el formato ([`docs/FORMATO.md`](docs/FORMATO.md)), el paquete de ejemplo embebido y lo que la app verifica al descargar (vea [`docs/pacotes.md`](docs/pacotes.md)).

## Hoja de ruta

Lo que ya se **entregó** está en [`docs/roadmap-implementadas.md`](docs/roadmap-implementadas.md). Lo que **falta** (pruebas con músicos, publicación, CI/CD, revisión, el contenido completo, los derechos e iOS) está en [`docs/roadmap-pendencias.md`](docs/roadmap-pendencias.md), y las ideas futuras, en [`docs/roadmap-ideas.md`](docs/roadmap-ideas.md). Estos documentos están en portugués.

## Desarrollo

Requisitos: Rust, Node.js y las [dependencias de Tauri](https://tauri.app/start/prerequisites/) (en Linux: webkit2gtk y rsvg2).

```bash
npm install
npm run tauri dev            # escritorio
npm run tauri android dev    # Android
```

Pruebas y verificaciones (tipos, Vitest, e2e, Python y Rust): la lista completa, la que corre el CI, está en [`CONTRIBUTING.es.md`](CONTRIBUTING.es.md#antes-de-abrir-la-pr).

Instalar: [Android](docs/android.es.md) · [iPhone](docs/ios.es.md).

APK de prueba cerrada: [`docs/apk-de-teste.es.md`](docs/apk-de-teste.es.md) (cómo instalarlo; cómo se genera, firma y entrega está en el [`docs/apk-de-teste.md`](docs/apk-de-teste.md) en portugués; el zip lleva el commit en el nombre).

Para contribuir (qué necesita la PR y qué exige el CI): [`CONTRIBUTING.es.md`](CONTRIBUTING.es.md).

## Licencia

[MIT](LICENSE): vale para el código. No se aplica al contenido de himnarios. Licencias de terceros: [`docs/licencas-de-terceiros.md`](docs/licencas-de-terceiros.md).
