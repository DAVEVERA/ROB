# ROB

Drie levende robots in Three.js. Statische site, losse ES modules, geen bouwstap.

## Lokaal draaien

```
npx serve .
```

Open de pagina via een server. Dubbelklikken op `index.html` werkt niet.

## Eigen tekens in de buik

Zie `tekens/LEESMIJ.txt`.

## Het projectiescherm

Tik op de afstandsbediening die rechts van de robot hangt. De grote robot pakt hem en drukt op de knop,
waarna het projectiescherm van boven uitrolt en het portfolio toont.

Op het doek verschijnt eerst een overzicht met alle zes de projecten; tik er een aan om hem te bekijken.
Daarna sleep of scroll je over het doek om door de pagina te gaan, `‹ ›` springt naar een andere site,
het kruisje met de pijlen zet hem schermvullend en de pijl naar buiten opent de echte website. `Overzicht`
brengt je terug. Op een smal scherm staat het overzicht ook als lijst onder in beeld, want geprojecteerd
is het daar te klein om te lezen.

Toetsen: `←` `→` andere site, `↑` `↓` scrollen, `F` schermvullend, `Escape` een stap terug.
`portfolio.js` en `galerie.js` bepalen welke sites er getoond worden; de beelden staan in `portfolio/`
als lange stroken van 720 breed.

## Live zetten

Elke push naar `main` gaat via Vercel live. Alleen een `.md` gewijzigd? Dan slaat Vercel de deploy over.

## Bestanden

* `vendor/three-0.187.0-b.js`: Three.js, alleen de onderdelen die de site gebruikt. Nieuw onderdeel of nieuwe versie nodig? Bouw het bestand opnieuw onder een nieuwe naam, want het staat een jaar in de cache.
* `schaduw.txt`: vooraf berekende schaduw, een teken per punt. Past alleen bij de huidige vorm van de robots.
