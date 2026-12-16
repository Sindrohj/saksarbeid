---
name: review-pr
description: Gå gjennom en kollegas PR som reviewer. Les saken først, bruk det PR-en sier er kontrollert i stedet for å gjøre det om igjen, og se etter det forfatteren ikke ser selv. Bruk når brukeren ber om review eller gjennomgang av en PR eller pull request, eller skriver /review-pr <nummer>.
argument-hint: <PR-nummer>
---

# Review av andres PR

PR-en: $ARGUMENTS

Brukeren er satt som reviewer. Du gjør forarbeidet. Brukeren bestemmer hva som blir kommentarer, og stemmer selv.
Du godkjenner aldri en PR, og du stemmer ikke.

## 1. Les saken før koden

- Hent PR-en og saken den løser, med det som finnes: verktøy for saksystemet hvis de er koblet til, ellers
  kommandolinja (for Azure Repos `az repos pr show --id <nummer>`), ellers ber du brukeren lime inn.
- Skriv i to setninger hva endringen skulle gjøre, og hvilke akseptkriterier saken har. Det er dette PR-en måles mot.

## 2. Les hva som alt er kontrollert

- Les PR-teksten: hva forfatteren har kontrollert, hvordan, og på hvilken commit.
- Sjekk at den commiten er den siste i PR-en. Er det kommet commits etterpå, gjelder kontrollen ikke for dem.
- Se om de automatiske kontrollene på PR-en (bygg, tester, lint) er grønne.
- Det som er kontrollert på samme commit, kjører du ikke på nytt. Sier PR-en ingenting om hva som er kontrollert,
  skriver du det som et funn og behandler alt som ukontrollert.

## 3. Se etter det forfatteren ikke ser selv

Les hele diffen, og koden rundt der det trengs for å forstå den. Se etter:

- **Treffer den saken?** Gå gjennom hvert akseptkriterium. Løser endringen det saken ba om, og ikke noe annet?
- **Hva mangler?** Feilhåndtering, kanttilfeller, tomme og store datamengder, og tester som faktisk ville feilet
  uten endringen.
- **Hva kan den ødelegge andre steder?** Alt som bruker det som er endret: kall, delte typer, kontrakter mot andre
  systemer, databaseskjema.
- **Sikkerhet.** Inndata som ikke kontrolleres, tilgangsstyring, hemmeligheter i koden, og personopplysninger i
  logger.
- **Det som er vanskelig å angre.** Migreringer, sletting av data og endringer i grensesnitt andre bruker.
- **Lesbarhet.** Følger den mønstrene i resten av koden?

## 4. Kjør bare det som trengs

- Kjør selv det som ikke er kontrollert, og det som koster mye hvis det er feil.
- Hent grenen i et eget arbeidstre (`git worktree add`), så brukerens eget arbeid ikke forstyrres. Rydd det bort
  etterpå.

## 5. Skriv funnene

Sorter dem i tre: må rettes, bør rettes og spørsmål. Hvert funn har fil og linje, hva som er galt, hvorfor det
betyr noe, og et forslag. Skill tydelig mellom det du har vist (med en test, en kjøring eller en linje i koden) og
det du mistenker. Skriv funn det går an å handle på, og dropp smak og behag.

## 6. Stopp

Vis funnene til brukeren, og si hva du ikke har sett på. Brukeren velger hvilke som legges inn som kommentarer,
og i hvilken form. Legg dem inn bare etter ja, og bare med teksten brukeren har sett.
