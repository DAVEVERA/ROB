# ROB

Een levend industrieel robot-binnenterrein in Three.js: de grote robot met een asymmetrische 6-schermenkop, zijn broertjes Draadje (4-schermenkop) en Broertje (3-schermenkop), het vliegende derde broertje in de borsthangar achter het MNRV-schild, een zwerm van 5 extra mini-vliegrobotjes, twee werkende garageboxen (`01` en `02`) en realistische elektrische BMW-voertuigen. Statische site, losse ES modules, geen bouwstap.

## Lokaal draaien

```
npx serve .
```

Open de pagina via een server. Dubbelklikken op `index.html` werkt niet.

## Interactie

* Tik op het **MNRV-borstschild** om de borsthangar open te klappen en het vliegende derde broertje te lanceren (of terug te roepen).
* Tik op **garagebox `01`** of de **zwarte BMW X5** om Draadje te laten instappen, rondrijden of terug de box in te parkeren.
* Tik op **garagebox `02`** of de **BMW M-Sport Go-Kart** om Broertje te laten racen met wapperende BMW-vlag of weer te stallen.
* Tik op een van de **5 vliegende zwermrobotjes** voor een salto met stoomwolkje.
* Tik op de **vrije vloer** om de grote robot er zelf naartoe te laten lopen.
* Tik of sleep aan een van de **schermen**, de **kabels**, de **maag-kern** of een van de **kleine robots** (die ook zelf op de grote robot klimmen en samen met de vliegende zwerm reparaties uitvoeren).

## Eigen tekens in de buik

Zie `tekens/LEESMIJ.txt`.

## Live zetten

Elke push naar `main` gaat via Vercel live. Alleen een `.md` gewijzigd? Dan slaat Vercel de deploy over.

## Bestanden

* `vendor/three-0.187.0-b.js`: Three.js, alleen de onderdelen die de site gebruikt. Nieuw onderdeel of nieuwe versie nodig? Bouw het bestand opnieuw onder een nieuwe naam, want het staat een jaar in de cache.
* `schaduw.txt`: vooraf berekende schaduw, een teken per punt. Past alleen bij de huidige vorm van de robots.
* `schermkop.js`: asymmetrische multi-schermenkoppen met gevarieerde verticale en horizontale schermen voor de grote robot (`6`), Draadje (`4`) en Broertje (`3`).
* `anatomie.js`: precisie-anatomie voor de grote robot (gelede 3-teen voeten, knie- en scheenpantser, taille-kaders, onderarm-manchetten en handknokkels).
* `terrein.jpg`: fotorealistisch industrieel binnenterrein dat via camera-projectie, 3D-uitgesneden garageboxen en perspectiefvloer het decor vormt.
* `omgeving.js`: verweerd industrieel binnenterrein, fabrieksgevels, buitentrap en werkende garageboxen `01` en `02` met gemotoriseerde stalen roldeuren.
* `voertuigen.js`: elektrische BMW X5 SUV (met dubbele chroom-nieren, LED angel-eye koplampen, opengaande deuren en stuur/wielen) en BMW M-Sport Go-Kart (met M-strepen, slicks, koperen naven en wapperende vlag).
* `zwerm.js`: Boids-zwerm van 5 extra mini-vliegrobotjes die in formatie vliegen, voertuigen begeleiden en samen met Maatje, Draadje en Broertje repareren.
