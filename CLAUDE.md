# LM LIVE

Web app personale con i risultati di calcio in diretta (dati pubblici ESPN). Una sola pagina statica, pubblicata da GitHub Pages dal ramo `main`: https://montalollo95-bit.github.io/lm-live/

Rispondere in italiano, con parole semplici. Per l'aspetto: mandare prima l'immagine o il video, pubblicare solo dopo il suo ok.

## Costruire
- **Non modificare `index.html` a mano**: lo genera `node sorgenti/grafica.js sorgenti` (dalla cartella principale).
- `grafica.js` parte da `sorgenti/index.prima-grafica.html` e applica sostituzioni `r("vecchio","nuovo")`, ognuna trovata una volta sola; le nuove vanno prima di `fs.writeFileSync('index.html',s);`. Il CSS nuovo va in fondo a `sorgenti/stile.css`.
- Moduli: `flash.js` FlashScore via RapidAPI (`flashscore4`), solo per le partite in schedina che ESPN non ha: la chiave la inserisce l'utente su ogni dispositivo, mai nei file; `veloce.js` ingresso ESPN più rapido (`sports.core.api.espn.com`: minuto e punteggio) usato insieme al tabellone, vince il più avanti; `crono.js` cronologia della partita, `fianco.js` banner e formazioni, `scelte.js` preferiti, ordine dei campionati e schedine, `striscia.js` striscia dei giorni, `calendario.js` calendario, `sincro.js` sincronizzazione, `passa.js` passaggio con link, `aggiorna.js` aggiornamento automatico, `statistiche.js` statistiche, `preferiti.js` rotella dei Preferiti (anche singole partite: `mine.games`, stella in alto nella partita) (ricerca unica di squadre, da ESPN, e campionati; le partite delle squadre stanno sopra a tutto), `flashpref.js` FlashScore nei Preferiti, solo per squadre e campionati scelti che ESPN non ha (una chiamata ogni 5 minuti per tutte; 20 secondi solo se in schedina; niente fuori dai Preferiti), `mappe.js` mappa dei tiri (dal `commentary` del tabellino, si apre dalla riga Tiri) e campo live in fondo a Partita (`plays` del core, solo in corso; mancano in Serie B, C e minori), `flscheda.js` marcatori (solo a partita aperta), Ultime, Testa a testa e Classifica delle partite FlashScore (una richiesta per scheda, solo al tocco, tenuta un'ora; riusa le schede di ESPN; stemmi grandi in `flGrandi`, `flash.js`), `notizie.js` sezione Notizie (solo squadre preferite, confronto fatto sul dispositivo), `dieci.js` uomini in meno (cartellino rosso con il numero degli espulsi, 1, 2… accanto al nome, anche a partita finita; "In 10 dal 18'" nella partita; per FlashScore `red_cards` dell'elenco), `tinte.js` colori delle squadre nella testata della partita aperta, `spinta.js` grafico "Chi spinge di più" in cima a Partita (calcolato dalle `plays` del core; manca in Serie B, C e minori), `classdiretta.js` classifica con i risultati del momento (prima controlla con il calendario della squadra che ESPN non li conti già; se i conti non tornano lascia la classifica normale), `vincita.js` puntata, vincita possibile e festa a schedina presa (`puntata` nella schedina, passa anche dalla sincronizzazione), `suono.js` suono al gol con interruttore nella rotella (solo preferiti, schedine e partita aperta; file in `suoni/`, creati da noi), `arrivano.js` riquadro "Come arrivano" (ultime 5 delle due squadre, solo prima dell'inizio, stessi dati di Ultime; per FlashScore nessuna chiamata in più), `golone.js` al gol la testata della partita aperta diventa "GOAL!" per 7 secondi, solo quando arriva il nome del marcatore, `schede.js` finestre al centro del giocatore (tocco su un nome nelle Formazioni) e della squadra (tocco sullo stemma: prossime 5 e ultime 5, casa o aereo), solo ESPN, `loghi*.js*` loghi.
- Notizie: `.github/workflows/notizie.yml` avvia ogni mezz'ora circa `sorgenti/raccogli-notizie.js`, che salva titoli e testi di TuttoMercatoWeb (consentito citando fonte e autore) nel ramo `notizie`, sempre sostituito: `notizie.json` (elenco) e `a/<codice>.json` (un articolo, solo testo). ANSA vieta la raccolta automatica: non usarla. L'utente non vuole le notizie dentro la partita.
- Notizie, catena: ogni raccolta ha un secondo lavoro che aspetta 25 minuti e avvia la successiva (GitHub salta gli orari programmati). Un solo giro alla volta.
- Avvisi gol: `avvisi/` è il servizio per Cloudflare (Worker + Durable Object, piano gratuito; chiavi create da solo), `sorgenti/avvisi.js` l'interruttore nella rotella dei Preferiti e `sw.js` riceve le notifiche. Compare solo quando in `avvisi.js` c'è l'indirizzo `AVVISI` del servizio pubblicato. Solo partite ESPN; al servizio non vanno mai le giocate.
- Ogni costruzione scrive `const VERS` (ora in secondi): in fondo alla pagina si legge "Versione giorno, ora".
- Controllo della sintassi: `node -e "const s=require('fs').readFileSync('index.html','utf8');for(const m of s.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(m[1])"`
- Prova in locale: `python3 -m http.server 4173`, larghezze 375 e 1280.

## Pubblicare
La pagina cambia solo quando le modifiche arrivano su `main`. Dopo il push controllare che la pagina online sia identica a `index.html` e dire all'utente l'ora della versione. I telefoni aperti si aggiornano da soli entro circa un minuto.

## Dati ESPN
- `https://site.api.espn.com/apis/site/v2/sports/soccer/<lega>/scoreboard?dates=AAAAMMGG` (un giorno solo, niente intervalli) e `/summary?event=<id>` (`keyEvents`, `rosters`).
- ESPN rifiuta i browser senza finestra: zero partite in quel caso non è un errore dell'app.
- Alcune partite non hanno eventi; il motivo dei cartellini a volte manca.

## Scelte da rispettare
- Niente giallo e niente nero (giallo solo per il cartellino e nei loghi); caratteri piccoli; compatta sul telefono, senza spazi vuoti.
- Una partita per riga, anche su PC. Nessun cerchio bianco attorno a loghi e pulsanti. Niente bianco dietro i risultati finiti. Niente barre di scorrimento grigie.
- Minuto in diretta rosso con testo bianco in grassetto. Al gol tutta la riga diventa rossa, "GOAL" lampeggia veloce al posto del nome di chi ha segnato e poi resta il pallone accanto al numero di chi ha segnato; il punteggio non si sposta. Pallone: `stemmi/pallone.png` (immagine scelta e mandata dall'utente), non cambiarlo né ridisegnarlo.
- Sul telefono le sezioni stanno in una barra in basso con le icone e il logo è piccolo; sul computer restano in alto. La barra è piena (nulla si intravede sotto) e lascia spazio alla lineetta dell'iPhone: servono `viewport-fit=cover` e `env(safe-area-inset-bottom)`.
- Risultato con i soli numeri, senza riquadri o quadrati intorno (provati e rifiutati); stemmi grandi nelle righe. Il cartellino degli espulsi sta accanto al risultato, centrato sulla linea dei numeri, anche in diretta (scelto dall'utente vedendo le immagini).
- Non sbiadire il nome di chi perde, niente colori delle squadre sulle righe, niente marcatori nell'elenco: proposte rifiutate.
- Niente conto alla rovescia sulle partite: proposto e rifiutato.
- Niente schedina a schermo pieno (c'è già Selezionate), statistiche personali, riassunto della serata: proposte e rifiutate, non riproporle.
- Niente "partita in evidenza" in cima all'elenco: proposta e rifiutata.
- Testata della partita aperta: modello mandato dall'utente (diagonali, luci dello stadio `stadio-testata.webp`, campionato in oro: unica eccezione al "niente giallo"). Nessun alone dietro o attorno agli stemmi (tolto su richiesta). Squadre bianche in argento, filo bianco netto attorno agli stemmi per quelli scuri.
- Colori: fuori tutto blu notte (sfondo con lo stadio, barra in basso, giorni, riquadri dei campionati, riepilogo e vincita), non schiarirlo; righe e finestre in argento caldo (`--arg`, `--piano`) con scritte scure, mai blu scuro dentro le finestre. Riga in diretta bianca. Righe celesti, bianche, vetro e argento freddo: provate e rifiutate. Tutto nel blocco "Stile notte" in fondo a `stile.css`.
- Niente tabella marcatori e assist in Classifica: proposta e rifiutata.
- Formazioni su campo verticale, in una scheda propria.
- Spostare un campionato nell'ordine sposta solo quello.
- Loghi mancanti: cercarli e salvarli in `stemmi/`, sfondo trasparente.

## Da fare
- Niente in sospeso. I loghi di Coppa del Golfo, SAFF, Challenge Cup scozzese e Copa Bolivia mancano, ma all'utente non interessano: non cercarli e non riproporli.

ESPN: gli indirizzi `…/teams` e `…/teams/<id>` di site.api non sono permessi dal browser (niente CORS), anche se da terminale rispondono. Si usano quelli di `sports.core` e `…/schedule?fixture=true`. Nelle prove con risposte simulate, controllare sempre con `curl -H 'Origin: …'` che ci sia `access-control-allow-origin`: Playwright lo aggiunge da solo e nasconde il problema.
- Finestre: X senza cerchio, titoli con lettere di forma normale (`font-stretch:100%`), anche nomi dei campionati e delle schedine (scelto dall'utente). Nell'articolo titolo e pulsante "Apri articolo" restano fermi, scorre solo il testo.
- Classifica in diretta, verificato dal vivo il 29/12/2026: ESPN non conta le partite in corso nella classifica; la gara in corso sta solo in `schedule?fixture=true`, non in `schedule`.
- Sigle (scelte dall'utente): HT all'intervallo, FT a fine partita, solo D.T.S. dopo i supplementari, FT con "rigori" ai rigori; nelle righe e nella partita aperta. Nella testata niente riquadri: minuto e HT rossi con alone scuro, FT e D.T.S. bianchi; fascia centrale scura larga, colori delle squadre ai lati.
- Partite in corso (scelto dall'utente): in Partite e Preferiti restano nel loro campionato, nell'ordine dell'utente; il riquadro Live compare solo con il pulsante rosso LIVE premuto. Minuti e HT nelle righe a 14px.
- Partite da giocare (scelto dall'utente): trattino al posto dei minuti e ora al centro, nera come il risultato. Lo stesso per Rinviata e Annullata. Risultato con il trattino e i numeri vicini (2 - 0).
- Schedine: la copia salvata di una partita in corso invecchia. Se ha più di 90 secondi il minuto non si mostra (esce LIVE); aprendo Selezionate si chiede subito l'ingresso rapido.
- Schermata di avvio (`avvio.js`, cartella `avvio/`, scelta dall'utente: stadio con logo): `apple-touch-startup-image` per l'iPhone, poi la stessa immagine dentro l'app (solo dall'icona su iPhone, mai dopo "Aggiorna") finché partite e stemmi sono pronti; si dissolve prima il logo, poi lo stadio, in 1,2 s. Niente lampi: le immagini PNG vanno create fotografando `#avvio` a schermo intero, così combaciano al punto. Se cambia `stadio.webp` o `marchio.webp`, rifarle tutte.
- Niente lampi (chiesto dall'utente): l'app non si ricarica mai mentre la si guarda; la versione nuova si prende quando va in secondo piano (`aggiorna.js`). In `index.html` prima vengono fondo blu e schermata di avvio, poi tutto lo stile (`avvio.css`, `caratteri.css` senza foglio di Google), altrimenti l'iPhone mostra un attimo la pagina bianca.
- `sw.js`: si apre subito l'ultima copia salvata (accorcia il nero dell'iPhone all'avvio) e intanto si scarica la nuova, che l'app prende andando in secondo piano o con "Aggiorna". Dopo una pubblicazione la prima apertura può mostrare ancora la versione vecchia.
- Immagine di avvio: il 30/12/2026 l'iPhone dell'utente (1320x2868) non la mostrava neanche con l'icona rifatta; causa non ancora trovata.
