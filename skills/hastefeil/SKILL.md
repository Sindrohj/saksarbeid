---
name: hastefeil
description: Rett en feil som haster, med minst mulig endring og uten å hoppe over test og review. Bruk når brukeren sier at noe er nede, feiler i produksjon eller må rettes med en gang, eller skriver /hastefeil <beskrivelse eller saksnummer>.
argument-hint: <beskrivelse eller saksnummer>
---

# Hastefeil

Feilen: $ARGUMENTS

Det haster, og derfor gjøres det enkelt og i riktig rekkefølge. Ingenting skrives utenfor denne maskinen før
brukeren har sett nøyaktig tekst og sagt ja. Du endrer ikke noe i produksjon selv.

## 1. Vurder å rulle tilbake

Spør først om feilen kom med en nylig endring. Er det tryggere og raskere å rulle den tilbake enn å rette
framover, sier du det. Brukeren velger.

## 2. Gjenskap feilen

- Finn ut nøyaktig hva som skjer, og hva som skulle skjedd. Les logger og feilmeldinger brukeren gir deg.
- Gjenskap feilen lokalt, og skriv testen som viser den. Klarer du ikke å gjenskape den, sier du det og hva du
  mangler.
- Finn årsaken før du endrer noe. En rettelse av et symptom kommer tilbake.

## 3. Gjør den minste rettelsen

- Lag en gren fra hovedgrenen, etter mønsteret i `CLAUDE.md`.
- Endre bare det som må til for at testen skal gå. Ingen opprydding, ingen forbedringer på veien.

## 4. Kontroller

- Kjør hele kontrollen fra `CLAUDE.md`, den samme som kjører på PR-en. Det haster ikke så mye at den hoppes over.
- Les diffen en gang til: er det noe der som ikke trengs for rettelsen?

## 5. Send, med to par øyne

- Skriv PR-teksten: hva som feilet, årsaken, rettelsen, hva som er kontrollert og på hvilken commit, og hva som
  ikke er kontrollert. Merk i tittelen at det haster.
- Vis tittel og tekst. Etter ja: push og opprett PR-en. En kollega går gjennom den også når det haster.

## 6. Følg opp

Foreslå en sak for det som ble lagt til side: den egentlige årsaken hvis rettelsen var et plaster, oppryddingen,
og hvordan feilen kunne vært oppdaget før. Brukeren bestemmer om saken opprettes.
