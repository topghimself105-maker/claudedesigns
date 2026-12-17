# Personal OS

Je eigen dashboard met doorzichtige glazen vensters over een klassiek schilderij:
- **Claude Code en Codex naast elkaar**: echte terminals op je eigen computer.
- **Pipeline**: je leads per fase en nieuwe leads per week.
- **Trading journal**: je trades met win rate, gemiddelde win, equity-curve en je journal-velden.
- Vensters verslepen, vergroten, sluiten; de indeling wordt onthouden. Zoom rechtsboven, licht/donker via "Theme".

## Installeren (eenmalig)
1. Installeer **Node.js** (LTS) via nodejs.org.
2. Installeer de AI-terminals die je naast elkaar wilt:
   - Claude Code: `npm install -g @anthropic-ai/claude-code`
   - Codex: `npm install -g @openai/codex`
3. Open een terminal in deze map en run: `npm install`

## Starten
`npm start` en open daarna **http://localhost:4369** in je browser (druk F11 voor volledig scherm).
De terminals starten in je gebruikersmap. Een andere map? Start dan met `OS_WORKDIR=C:\pad\naar\map npm start`
(op Windows in PowerShell: `$env:OS_WORKDIR="C:\pad\naar\map"; npm start`).

## Het schilderij
Het schilderij uit het voorbeeld is *De Sabijnse maagdenroof* van Nicolas Poussin (1634–35, Louvre). Dat is publiek domein.
1. Download het van Wikimedia Commons: zoek op "Poussin L'Enlèvement des Sabines (1634-5)" en kies "Originele bestand".
2. Sleep de afbeelding op het dashboard. Hij wordt meteen en blijvend als achtergrond gebruikt.
Elke andere afbeelding (JPG, PNG of WebP) kan ook.

## Je eigen gegevens
- `data/pipeline.json`: je fases, leads en het aantal nieuwe leads per week.
- `data/trades.json`: je trades, met de velden uit je journal.
Beide bevatten nu **voorbeelddata** (in het dashboard gelabeld). Vervang ze door je eigen gegevens, zet `"sample": false` en ververs de pagina.

## Veiligheid
De server luistert alleen op je eigen computer (127.0.0.1) en accepteert alleen verzoeken van zijn eigen pagina.
Andere websites kunnen dus geen terminal op je computer openen. Zet de poort niet open naar internet.
