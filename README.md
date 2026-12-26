# ROB

Drie levende robots in Three.js. Statische site, losse ES modules, geen bouwstap.

## Lokaal draaien

```
npx serve .
```

Open de pagina via een server. Dubbelklikken op `index.html` werkt niet.

## Eigen tekens in de buik

Zie `tekens/LEESMIJ.txt`.

## Televisies

Zes schermen links van de robot (`tvs.js`), nummer 0 tot en met 5. Een eigen beeld, video of canvas op een scherm:

```js
toneel.robot.tvs.zet(0, afbeelding);  // vult het glas, randen vallen weg (verhouding ongeveer 4:3)
toneel.robot.tvs.zet(0, null);        // terug naar het eigen programma
```

## Live zetten

Elke push naar `main` gaat via Vercel live. Alleen een `.md` gewijzigd? Dan slaat Vercel de deploy over.

## Bestanden

* `vendor/three-0.187.0-b.js`: Three.js, alleen de onderdelen die de site gebruikt. Nieuw onderdeel of nieuwe versie nodig? Bouw het bestand opnieuw onder een nieuwe naam, want het staat een jaar in de cache.
* `schaduw.txt`: vooraf berekende schaduw, een teken per punt. Past alleen bij de huidige vorm van de robots.
