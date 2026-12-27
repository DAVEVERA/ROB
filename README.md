# ROB

Drie levende robots in Three.js. Statische site, losse ES modules, geen bouwstap.

## Lokaal draaien

```
npx serve .
```

Open de pagina via een server. Dubbelklikken op `index.html` werkt niet.

## Eigen tekens in de buik

Zie `tekens/LEESMIJ.txt`.

## Portfolio op de televisies

`portfolio.js` zegt welke site op welk scherm staat (0 tot en met 5) en waar het beeld stilstaat. De beelden staan in `portfolio/`: een lange strook van 720 breed, hoogstens 4096 hoog.

Site vernieuwd? Vervang de strook en pas zo nodig de stops aan. `null` als beeld zet het scherm terug op zijn eigen programma:

```js
toneel.robot.tvs.zet(0, null);
```

## Live zetten

Elke push naar `main` gaat via Vercel live. Alleen een `.md` gewijzigd? Dan slaat Vercel de deploy over.

## Bestanden

* `vendor/three-0.187.0-b.js`: Three.js, alleen de onderdelen die de site gebruikt. Nieuw onderdeel of nieuwe versie nodig? Bouw het bestand opnieuw onder een nieuwe naam, want het staat een jaar in de cache.
* `schaduw.txt`: vooraf berekende schaduw, een teken per punt. Past alleen bij de huidige vorm van de robots.
