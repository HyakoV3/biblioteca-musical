[Português](README.md) · **English** · [Español](README.es.md)

# Biblioteca Musical

A free, open-source app for musicians in training: study hymns by listening to each voice (soprano, alto, tenor and bass) while following the lyrics. Built with **Tauri 2 + Svelte 5 (SvelteKit) + TypeScript + Rust**, with a native **Kotlin** bridge on Android (iOS is in preparation, with no native Swift bridge yet). The main target is **Android**; the desktop build works for development.

> **Notice:** **unofficial** project, with no connection to the Christian Congregation in Brazil (Congregação Cristã no Brasil). The app is not sold and cannot be used to sell content.

**Status:** under development, in closed testing with musicians (version 0.3.42). There is no store release yet. Want to help? See [`CONTRIBUTING.en.md`](CONTRIBUTING.en.md); for security flaws, [`SECURITY.en.md`](SECURITY.en.md).

> The in-depth documents under `docs/` are written in Portuguese, the project's working language. The files linked below point to them.

## About the content

This repository contains **code only**.

- **Exception:** the **5 public-domain hymns** of the example package (`src-tauri/exemplo/`), with the provenance of each one in [`docs/licencas-de-terceiros.md`](docs/licencas-de-terceiros.md) and the [package guide, in Portuguese](docs/pacote-de-exemplo.md).
- **Outside the repository:** no other real hymn is here. Lyrics, scores and audio stay outside Git (in the ignored `content/` folder) and may only be distributed with permission from whoever holds the rights. The transcriber's, Enéias Ramos, is recorded in [`docs/licencas-de-terceiros.md`](docs/licencas-de-terceiros.md); the permission of the authors of the lyrics and music, and of the edition, is not.
- **Outside the app:** the hymnal and the scores are not inside it. The user downloads them once in Settings (the first launch offers the hymnal download) and they stay on the device.
- **Verification:** the download is checked by size and SHA-256, with a progress bar (90% for the download, the rest for the check and the installation). The packages carry the SHA-256 in their name (`hinario-<sha8>.json`, `partituras-<sha8>.zip`); see [`docs/pacote-do-hinario.md`](docs/pacote-do-hinario.md) and [`docs/pacote-de-partituras.md`](docs/pacote-de-partituras.md).
- **Tests:** the files in `tools/mscx2json/tests/fixtures/` are **fictional**.
- **Data format:** [`docs/FORMATO.md`](docs/FORMATO.md).

The code was written from scratch: no code or file from other apps was copied.

## Features

- **Listen:** the whole hymn or just one part, with volume, instrument and tempo per voice, and key transposition.
- **Read:** lyrics with karaoke and the score with the measure that is sounding highlighted (the score is optional, downloaded in Settings).
- **Search:** by number, title, authorship, verse or key, with the **Continue where you left off** shortcut.
- **Practice:** tuner (gives the pitch and tells you the note you play), metronome and recorder, all of which keep going with the screen locked.
- **Sound:** synthesized on the device by default, with an optional pack of recorded instruments and audio output control ([`docs/pacote-de-sons.md`](docs/pacote-de-sons.md), [`docs/saida-de-audio.md`](docs/saida-de-audio.md)).
- **For everyone:** light, dark and high-contrast modes, in Portuguese, Spanish and English, with 44 px touch targets ([`docs/design-tokens.md`](docs/design-tokens.md), [`docs/TRADUCOES.md`](docs/TRADUCOES.md)).

All the details are in [`docs/funcionalidades.md`](docs/funcionalidades.md) (in Portuguese).

## Score converter

`tools/mscx2json` (Rust) converts MuseScore files (`.mscx`) into the app's format (`hinario.json`). Whoever uses their own content does the conversion on their machine and publishes the file for the app to download (see [`docs/pacote-do-hinario.md`](docs/pacote-do-hinario.md)).

## Roadmap

What has already been **delivered** is in [`docs/roadmap-implementadas.md`](docs/roadmap-implementadas.md). What is **still missing** (tests with musicians, publishing, CI/CD, review, the full content, rights and iOS) is in [`docs/roadmap-pendencias.md`](docs/roadmap-pendencias.md), and future ideas are in [`docs/roadmap-ideas.md`](docs/roadmap-ideas.md). These docs are in Portuguese.

## Development

Requirements: Rust, Node.js and the [Tauri dependencies](https://tauri.app/start/prerequisites/) (on Linux: webkit2gtk and rsvg2).

```bash
npm install
npm run tauri dev            # desktop
npm run tauri android init   # once
npm run tauri android dev    # Android
npm run check                # types (svelte-check, includes tests/)
npm test                     # logic tests (Vitest), fictional or public-domain data only
npm run test:e2e             # karaoke in a real Chrome (needs Chrome or Chromium)
```

The converter and reader tests in Rust: `cargo test` in `tools/mscx2json` and `cargo test --lib` in `src-tauri`.

Install: [Android](docs/android.en.md) · [iPhone](docs/ios.en.md).

Closed-test APK: [`docs/apk-de-teste.en.md`](docs/apk-de-teste.en.md) (how to install it; how it is built, signed and delivered is in the Portuguese [`docs/apk-de-teste.md`](docs/apk-de-teste.md)).

To contribute (what a PR needs and what CI demands): [`CONTRIBUTING.en.md`](CONTRIBUTING.en.md).

## License

[MIT](LICENSE): applies to the code. It does not apply to hymnal content. Third-party licenses: [`docs/licencas-de-terceiros.md`](docs/licencas-de-terceiros.md).
