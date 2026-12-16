---
name: review-svar
description: Ta imot kommentarene på en PR du har sendt, rett det som skal rettes, kjør kontrollen på nytt og svar i trådene. Bruk når brukeren sier at det har kommet review-kommentarer, at en PR er sendt tilbake eller må rettes etter review, eller skriver /review-svar <nummer>.
argument-hint: <PR-nummer>
---

# Svar på review

PR-en: $ARGUMENTS

En kollega har kommentert PR-en. Målet er at hver kommentar får et tydelig svar, og at det PR-en sier er
kontrollert, fortsatt stemmer etterpå.

Ingenting sendes før brukeren har sett nøyaktig tekst og sagt ja: verken svar i tråder, push eller endringer i
PR-teksten.

## 1. Les alt først

- Hent alle kommentartrådene med det som finnes: verktøy for saksystemet hvis de er koblet til, ellers ber du
  brukeren lime dem inn. Les også saksnotatet i `.saker/<saksnummer>.md` hvis det finnes.
- Les alle kommentarene før du endrer noe. To kommentarer kan peke på samme årsak.
- Del dem i fire: må rettes, bør rettes, spørsmål, og de du er uenig i.

## 2. Legg fram hva du vil gjøre

- Vis inndelingen, og for hver kommentar hva du foreslår: rette, svare eller ta opp.
- Der du er uenig, sier du det og foreslår et svar med begrunnelse. Du retter ikke i stillhet noe du mener er feil
  å rette, og du lar ikke være å rette uten å si hvorfor.
- **Stopp.** Vent på ja fra brukeren. Bruker brukeren sakssiden, oppdaterer du saken der først, slik skillen
  `saker` beskriver under «Oppdater én sak».

## 3. Rett

- Rett det som skal rettes, på den samme grenen. Én commit per kommentar der det faller naturlig.
- Ikke skriv om historikken (ingen force-push) etter at review har startet, med mindre teamet gjør det slik.
- Hold deg til kommentarene. Annet du ser underveis, nevner du for brukeren.

## 4. Kontroller på nytt

- Kjør hele kontrollen fra `CLAUDE.md`, den samme som kjører på PR-en.
- Oppdater «Kontrollert på commit» i saksnotatet og i PR-teksten, så den peker på den nye commiten. Det som ikke
  er kontrollert på nytt, flyttes til «Ikke kontrollert».

## 5. Svar i trådene

- Skriv et kort svar til hver tråd: hva som er gjort, og i hvilken commit. På spørsmål svarer du på spørsmålet.
- Vis svarene samlet. Send dem og push etter ja.
- Følg teamets skikk for hvem som lukker en tråd. Er du i tvil, lar du revieweren lukke sine egne.

## 6. Ta lærdommen

Fant revieweren noe kontrollen burde tatt? Foreslå én konkret endring så det tas neste gang: en test, en
lint-regel, eller en linje under «Saksarbeid» i `CLAUDE.md`. Brukeren bestemmer om den skal inn.
