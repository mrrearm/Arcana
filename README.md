<p align="center">
  <img src="./public/assets/aistudio/file_00000000aa74824693352516ab24b798_3ca57c47.png" alt="Logo Arcana by Ray D" width="150" />
</p>

<h1 align="center">Arcana by Ray D — Lettura dei Tarocchi e Guida alla Cartomanzia</h1>

<p align="center">
  Applicazione Web (HTML per GitHub Pages) e Android (APK) in italiano per consultare i Tarocchi, imparare i segreti della cartomanzia ed esportare ogni lettura in un elegante documento PDF.
</p>

## Novità e Funzionalità

- **Pagina di Presentazione in stile gotico-esoterico dorato** con bottone diretto per scaricare l’APK Android.
- **Tavolo di Lettura interattivo**: quattro stese (*Carta del Giorno*, *Passato · Presente · Futuro*, *Mente · Cuore · Azione*, *Croce Semplice*), spiegazione simbolica per posizione, bilancio elementale, dignità elementali e diario personale.
- **Esportazione PDF della lettura (Web HTML + APK Android)**: impaginazione A4 stile pergamena dorata, caratteri e accenti italiani perfetti senza tagli di testo, firma finale *«Lettura App Arcana by Ray D»*.
- **Protezione Safe Area su smartphone**: rispetta automaticamente la barra di stato/batteria in alto e i pulsanti di navigazione Android in basso.
- **Guida completa ai 78 Arcani**, **5 Laboratori sui Segreti della Cartomanzia**, **Quiz e Flashcard**.

## Pubblicazione su GitHub Pages (Web HTML)

### Opzione A — Deploy automatico con GitHub Actions (consigliata)
Il workflow `.github/workflows/deploy.yml` usa **Node.js 22** e non richiede `package-lock.json`:
1. Carica il progetto su GitHub (branch `main`).
2. Vai in **Settings → Pages** e imposta **Source** su **GitHub Actions**.
3. Ogni aggiornamento su `main` pubblicherà automaticamente il sito.

### Opzione B — Cartella statica `docs/` pronta all’uso
1. Vai in **Settings → Pages**.
2. Scegli **Deploy from a branch**, branch `main`, cartella `/docs`.

## Compilazione automatica dell’App Android (APK) su GitHub

Il workflow `.github/workflows/build-apk.yml` genera automaticamente il file **`Arcana-by-Ray-D.apk`** con:
- icona ufficiale Arcana by Ray D;
- padding nativo delle barre di sistema (`WindowInsets` + `fitsSystemWindows`) per non sovrapporsi mai alla barra batteria in alto e ai pulsanti di navigazione in basso;
- salvataggio diretto dei PDF esportati nella cartella `Download` dello smartphone.

Per attivarlo:
1. Vai nella scheda **Actions** del tuo repository GitHub e avvia **Compila APK Android (Arcana by Ray D)** (oppure fai un push su `main`).
2. Al termine troverai `Arcana-by-Ray-D.apk` sia negli **Artifacts** sia nella sezione **Releases**, collegata automaticamente al pulsante **«Scarica l’App Android (APK)»** della pagina di presentazione.

## Comandi locali

```bash
npm install
npm run dev          # Avvio locale su porta 3000
npm run build        # Build di produzione in dist/
npm run build:github # Rigenera la versione HTML statica in docs/
```
