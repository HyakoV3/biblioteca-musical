[Português](apk-de-teste.md) · **English** · [Español](apk-de-teste.es.md)

# Closed-test APK

> This page translates only the guide for testers and a summary for publishers. The full record (how the APK is built and signed, the release history and the checks after each merge) is in Portuguese in [`apk-de-teste.md`](apk-de-teste.md).

## For testers

The app is **independent and unofficial** (it has no connection with the Christian Congregation in Brazil) and is already on Google Play; this APK is for testing outside the store, and it can still make mistakes. To install it:

1. **Install the APK** as in [`android.en.md`](android.en.md) (download the newest `.apk` from Releases, for example `bibliotecamusical-1.6.0.apk`, allow installation from outside the store and **update over the top, without uninstalling**).
2. **Before uninstalling for any reason,** remember that it deletes the saved recordings and the downloaded packages (the app does not back up recordings): first share, with the Recorder's **Share** button, the ones you want to keep.
3. **Check the version** in Settings, on the "Version and status" card (the version appears next to the title; when open, the **Copy status** button copies the text to paste into your report), and say which one it is when reporting a problem.
4. **To report:** tell the person who gave you the link what you did, what you expected and what happened, and the version. Do not send personal data.

The app already opens with **5 example hymns** (public domain, with lyrics and scores) so you can see how it works. On the first launch it offers to **download the hymnal** (about 4 MB); the scores and the recorded sounds are optional, in Settings, "Content". Once downloaded, everything works offline.

## For publishers

APKs are published through the GitHub Release. The content (hymnal and scores) **does not ship inside the APK**: the app downloads it from the `HyakoV3/biblioteca-musical-pacotes` repository. The transcriber's permission to distribute that content is recorded in [`licencas-de-terceiros.md`](licencas-de-terceiros.md); it **does not cover** the authors of the lyrics and music or the edition of the hymnal. Before any open publication (store or final tag), those rights have to be settled.

A build can, if needed, carry a `hinario.json` **inside the binary** (the history in the Portuguese page covers how). The content **never goes into Git**: only the file's path is given at build time.
