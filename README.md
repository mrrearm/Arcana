<p align="center">
  <img src="./public/assets/aistudio/file_00000000aa74824693352516ab24b798_3ca57c47.png" alt="Logo Arcana" width="140" />
</p>

<h1 align="center">Arcana — Lettura dei Tarocchi e Guida alla Cartomanzia</h1>

<p align="center">
  Studio interattivo in italiano per consultare i Tarocchi, scoprire il significato di ogni carta e imparare i segreti della cartomanzia attraverso tutti i 78 Arcani.
</p>

## Funzionalità principali

- **Tavolo di Lettura interattivo**: quattro stese tradizionali (*Carta del Giorno*, *Passato · Presente · Futuro*, *Mente · Cuore · Azione*, *Croce Semplice*), estrazione dal mazzo mescolato, rotazione dritta/rovesciata, spiegazione simbolica per posizione, bilancio degli elementi, dignità elementali e diario locale delle letture.
- **Guida completa ai 78 Arcani**: 22 Arcani Maggiori e 56 Arcani Minori con ricerca istantanea, filtri per seme ed elemento, rotazione dal vivo dritta/rovesciata, anatomia simbolica e tracciamento di studio.
- **Segreti del Mestiere**: cinque laboratori interattivi (*Viaggio del Matto*, *Dignità Elementali*, *Carte Rovesciate*, *Arte della Domanda*, *Dialogo tra Carte*).
- **Palestra di Allenamento**: quiz di interpretazione e flashcard simboliche.

## Pubblicazione su GitHub Pages

Il progetto è pronto per GitHub in **due modalità**:

### Metodo 1 — Versione HTML statica già pronta (cartella `docs/`)
La cartella `docs/` contiene già `index.html` e tutte le risorse statiche compilate con percorsi relativi:
1. Carica il progetto su GitHub.
2. Vai in **Settings → Pages**.
3. In **Build and deployment**, scegli **Deploy from a branch**, seleziona il branch `main` e la cartella `/docs`.
4. Salva: il sito sarà online in pochi istanti senza bisogno di alcuna configurazione aggiuntiva.

*(In alternativa puoi caricare anche solo il contenuto della cartella `docs/` nella radice di un repository GitHub Pages.)*

### Metodo 2 — Deploy automatico con GitHub Actions
È incluso il workflow `.github/workflows/deploy.yml`:
1. Vai in **Settings → Pages**.
2. Imposta **Source** su **GitHub Actions**.
3. Ogni `push` sul branch `main` compilerà e pubblicherà automaticamente l’app.

## Sviluppo locale

```bash
npm install
npm run dev
```

Per rigenerare la versione HTML statica per GitHub nella cartella `docs/`:

```bash
npm run build:github
```
