[Português](README.md) · [English](README.en.md) · **Español**

# Biblioteca Musical

Aplicación gratuita y de código abierto para músicos en entrenamiento: estudiar himnos escuchando cada voz (soprano, contralto, tenor y bajo) y siguiendo la letra. Hecha con **Tauri 2 + Svelte 5 (SvelteKit) + TypeScript + Rust**, con puente nativo en **Kotlin** en Android (iOS está en preparación, aún sin puente nativo en Swift). El objetivo principal es **Android**; el escritorio sirve para desarrollar.

> **Aviso:** proyecto **no oficial**, sin vínculo con la Congregación Cristiana en Brasil (Congregação Cristã no Brasil). La app no se vende y no puede usarse para vender contenido.

**Estado:** en desarrollo, en prueba cerrada con músicos (versión 0.3.40). Todavía no hay versión publicada en una tienda. ¿Quiere ayudar? Vea [`CONTRIBUTING.es.md`](CONTRIBUTING.es.md); para fallas de seguridad, [`SECURITY.es.md`](SECURITY.es.md).

> Los documentos detallados de `docs/` están escritos en portugués, el idioma de trabajo del proyecto. Los archivos enlazados abajo apuntan a ellos.

## Sobre el contenido

Este repositorio contiene **solo código**.

- **Excepción:** los **5 himnos de dominio público** del paquete de ejemplo (`src-tauri/exemplo/`), con la procedencia de cada uno en [`docs/licencas-de-terceiros.md`](docs/licencas-de-terceiros.md) y la [guía del paquete, en portugués](docs/pacote-de-exemplo.md).
- **Fuera del repositorio:** ningún otro himno real está aquí. Letras, partituras y audios quedan fuera de Git (en la carpeta `content/`, que se ignora) y solo deben distribuirse con autorización de quien tiene los derechos. La del transcriptor, Enéias Ramos, está registrada en [`docs/licencas-de-terceiros.md`](docs/licencas-de-terceiros.md); la de los autores de las letras y de la música, y la de la edición, no.
- **Fuera de la app:** el himnario y las partituras no vienen dentro de ella. La persona los descarga una vez en Ajustes (el primer acceso ofrece la descarga del himnario) y quedan en el aparato.
- **Verificación:** la descarga se verifica por tamaño y SHA-256, con una barra de avance (90% la descarga, el resto la verificación y la instalación). Los paquetes llevan el SHA-256 en el nombre (`hinario-<sha8>.json`, `partituras-<sha8>.zip`); vea [`docs/pacote-do-hinario.md`](docs/pacote-do-hinario.md) y [`docs/pacote-de-partituras.md`](docs/pacote-de-partituras.md).
- **Pruebas:** los archivos de `tools/mscx2json/tests/fixtures/` son **ficticios**.
- **Formato de los datos:** [`docs/FORMATO.md`](docs/FORMATO.md).

El código se escribió desde cero: no se copió código ni archivos de otras aplicaciones.

## Funciones

- **Escuchar:** el himno completo o solo una parte, con volumen, instrumento y tempo por voz, y transposición de tono.
- **Leer:** letra con karaoke y partitura con el compás que está sonando resaltado (la partitura es opcional, descargada en Ajustes).
- **Buscar:** por número, título, autoría, verso o tono, con el atajo **Continuar donde lo dejaste**.
- **Practicar:** afinador (da el tono y dice la nota que usted toca), metrónomo y grabador, que siguen con la pantalla bloqueada.
- **Sonido:** sintetizado en el aparato por defecto, con un paquete opcional de instrumentos grabados y control de la salida de audio ([`docs/pacote-de-sons.md`](docs/pacote-de-sons.md), [`docs/saida-de-audio.md`](docs/saida-de-audio.md)).
- **Para todos:** claro, oscuro y alto contraste, en portugués, español e inglés, con áreas táctiles de 44 px ([`docs/design-tokens.md`](docs/design-tokens.md), [`docs/TRADUCOES.md`](docs/TRADUCOES.md)).

Todos los detalles están en [`docs/funcionalidades.md`](docs/funcionalidades.md) (en portugués).

## Conversor de partituras

`tools/mscx2json` (Rust) convierte archivos de MuseScore (`.mscx`) al formato de la app (`hinario.json`). Quien use contenido propio hace la conversión en su máquina y publica el archivo para que la app lo descargue (vea [`docs/pacote-do-hinario.md`](docs/pacote-do-hinario.md)).

## Hoja de ruta

Lo que ya se **entregó** está en [`docs/roadmap-implementadas.md`](docs/roadmap-implementadas.md). Lo que **falta** (pruebas con músicos, publicación, CI/CD, revisión, el contenido completo, los derechos e iOS) está en [`docs/roadmap-pendencias.md`](docs/roadmap-pendencias.md), y las ideas futuras, en [`docs/roadmap-ideas.md`](docs/roadmap-ideas.md). Estos documentos están en portugués.

## Desarrollo

Requisitos: Rust, Node.js y las [dependencias de Tauri](https://tauri.app/start/prerequisites/) (en Linux: webkit2gtk y rsvg2).

```bash
npm install
npm run tauri dev            # escritorio
npm run tauri android init   # una vez
npm run tauri android dev    # Android
npm run check                # tipos (svelte-check, incluye tests/)
npm test                     # pruebas de la lógica (Vitest), solo con datos ficticios o de dominio público
npm run test:e2e             # karaoke en un Chrome de verdad (necesita Chrome o Chromium)
```

Las pruebas del conversor y del lector en Rust: `cargo test` en `tools/mscx2json` y `cargo test --lib` en `src-tauri`.

Instalar: [Android](docs/android.es.md) · [iPhone](docs/ios.es.md).

APK de prueba cerrada: [`docs/apk-de-teste.es.md`](docs/apk-de-teste.es.md) (cómo instalarlo; cómo se genera, firma y entrega está en el [`docs/apk-de-teste.md`](docs/apk-de-teste.md) en portugués).

Para contribuir (qué necesita la PR y qué exige el CI): [`CONTRIBUTING.es.md`](CONTRIBUTING.es.md).

## Licencia

[MIT](LICENSE): vale para el código. No se aplica al contenido de himnarios. Licencias de terceros: [`docs/licencas-de-terceiros.md`](docs/licencas-de-terceiros.md).
