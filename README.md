# Saksarbeid: fra sak til PR med Claude Code

For arbeid som kommer som saker fra et saksystem (for eksempel Azure DevOps) og leveres som PR som en kollega går
gjennom. Pakka har to deler:

- **Sakssiden:** en side i nettleseren som viser sakene dine, hvem som har ballen, og hva som er neste steg.
- **Fem arbeidsganger for Claude Code:** faste steg fra sak til PR, for review og for hastefeil.

Claude gjør arbeidet, og du er porten: ingenting sendes til saksystemet eller repoet på nett før du har sett
teksten og sagt ja.

## Sakssiden

Siden har fire faner:

| Fane | Hva den svarer på |
|---|---|
| **Nå** | Hva gjør jeg nå? Saken som står for tur øverst, med grunnen, stegene og det som er kontrollert. Under står resten av køen din, og det Claude kan fortsette på |
| **Arbeid** | Hvor står alt? Alle sakene og PR-ene, med en bane som viser om ballen er hos deg, Claude eller teamet |
| **Arbeidsganger** | Hvordan gjøres det? De faste stegene Claude følger |
| **Oppsett** | Er noe galt? Avvik, som en PR som har ventet lenge på review, og hvor sakene kommer fra |

Du snakker med Claude gjennom siden slik: hver sak har en knapp som kopierer kommandoen, for eksempel `/sak 4127`.
Den limer du inn i Claude Code. Siden leser bare. Den sender ingenting noe sted, og henter ingenting fra nettet.

`/saker` i Claude Code henter sakene dine og åpner siden. Den oppdaterer seg selv når Claude skriver nye data. Før
du har kjørt `/saker`, viser siden et eksempel med oppdiktede saker, så du ser hvordan den virker.

## Arbeidsgangene

| Kommando | Når | Hva den gjør |
|---|---|---|
| `/saker` | Du vil se hva som ligger hos deg | Henter sakene og PR-ene dine, og viser dem på sakssiden |
| `/sak <saksnummer>` | En sak er tildelt deg | Tar saken i seks steg fram til en PR som er klar for review |
| `/review-pr <PR-nummer>` | Du er satt som reviewer | Leser saken først, og ser etter det forfatteren ikke ser selv |
| `/review-svar <PR-nummer>` | Noen har kommentert PR-en din | Retter, kontrollerer på nytt og svarer i trådene |
| `/hastefeil <beskrivelse>` | Noe er nede | Minste rettelse, med test og review likevel |

### Flyten i `/sak`

1. **Forstå:** les saken, og skriv akseptkriteriene som ting som kan testes. *Stopper og venter på deg.*
2. **Avklar:** det uklare stilles som spørsmål i saken. Ingenting bygges på gjetning.
3. **Planlegg:** les koden, finn hva endringen berører, og del i bolker. *Stopper og venter på ja.*
4. **Bygg:** én bolk om gangen på en gren med saksnummeret, testen først.
5. **Kontroller:** testpakke, bygg og lint, og en gjennomgang av endringen med friske øyne. *Stopper.*
6. **Send:** PR koblet til saken, etter at du har sett teksten.

Underveis fører Claude et saksnotat i `.saker/<saksnummer>.md` i repoet. Det gjør at en ny økt kan fortsette der
den forrige slapp, og både PR-teksten og sakssiden bygger på det. Notatene holdes utenfor git.

### Samme sjekk kjøres én gang

PR-teksten sier hva som er kontrollert, hvordan, og på hvilken commit, og hva som ikke er kontrollert. Revieweren
leser det i stedet for å gjøre det om igjen, og bruker tiden på det forfatteren ikke ser selv: om løsningen
treffer saken, og hva som mangler. `/review-pr` jobber slik, og sjekker først at commiten det vises til, fortsatt
er den siste.

Det virker best når tester, bygg og lint også er krav på hovedgrenen i saksystemet, så ingen trenger å kjøre dem
for hånd.

## Du trenger

- Claude Code.
- Git.
- En nettleser.
- Valgfritt: en måte for Claude å lese saker og PR-er på. Uten det limer du inn sakene selv. Se «Kobling til
  saksystemet» under.

## Installer på Windows

I PowerShell:

```powershell
git clone https://github.com/Sindrohj/saksarbeid.git "$env:USERPROFILE\saksarbeid"
New-Item -ItemType Directory -Force "$env:USERPROFILE\.claude\skills" | Out-Null
Copy-Item -Recurse -Force "$env:USERPROFILE\saksarbeid\skills\*" "$env:USERPROFILE\.claude\skills\"
Start-Process "$env:USERPROFILE\saksarbeid\side\index.html"
```

Linje for linje: hent pakka, lag mappa for dine egne skills hvis den mangler, kopier de fem arbeidsgangene dit, og
åpne sakssiden i nettleseren. Siden viser eksempelet til du har skrevet `/saker`.

Skriv `/sak` i Claude Code for å se at kommandoene står i menyen. Står de ikke der, start Claude Code på nytt.

Uten git: åpne <https://github.com/Sindrohj/saksarbeid>, velg «Code» og «Download ZIP», pakk ut til
`%USERPROFILE%\saksarbeid`, og kopier mappene under `skills` til `%USERPROFILE%\.claude\skills\`.

På macOS og Linux er det samme `~/saksarbeid` og `~/.claude/skills/`.

### For hele teamet

Kopier i stedet mappene under `skills` til `.claude/skills/` i repoet dere jobber i, og sjekk dem inn. Da får alle
de samme arbeidsgangene, og forfatter og reviewer kontrollerer på samme måte. Sakssiden har hver sin, for den
viser dine saker.

## Sett opp repoet du jobber i

1. Lim innholdet i [`maler/CLAUDE-tillegg.md`](maler/CLAUDE-tillegg.md) inn i `CLAUDE.md` i repoet, og fyll ut
   saksystemet, kontrollkommandoen, grenmønsteret, språket og hvor sakssiden ligger. Arbeidsgangene leser det derfra.
2. Valgfritt, og teamets valg: legg [`maler/pull_request_template.md`](maler/pull_request_template.md) i
   `.azuredevops/` på hovedgrenen. Da får alle PR-er i Azure Repos den samme formen.

## Kobling til saksystemet

Arbeidsgangene bruker det som finnes, i denne rekkefølgen:

1. **Verktøy for saksystemet koblet til Claude Code.** For Azure DevOps har Microsoft en egen MCP-tjener, beskrevet
   på <https://learn.microsoft.com/en-us/azure/devops/mcp-server/mcp-server-overview>.
2. **Kommandolinja.** For Azure DevOps er det Azure CLI med utvidelsen `azure-devops`, med kommandoer som
   `az boards query`, `az boards work-item show`, `az repos pr list` og `az repos pr create`.
3. **Du limer inn.** Virker alltid, og krever ingenting.

Hva som kan installeres og kobles til på en jobbmaskin, bestemmer arbeidsgiveren. Det samme gjelder hva av saker
og kode som kan gis til Claude.

## Tilpass

Åpne Claude Code i mappa `saksarbeid`, og si hva du vil endre: andre steg, en ny arbeidsgang, andre baner, andre
grenser for når noe blir rødt, eller et annet utseende. [`CLAUDE.md`](CLAUDE.md) her forklarer oppbygningen og
reglene for Claude, så endringene holder seg ryddige.

Det som oftest tilpasses, står øverst i filene:

- `side/side.js`: banene, hvor mange dager noe kan vente før det blir rødt, og hvor ofte siden ser etter nye data.
- `side/stil.css`: farger og skrifter.
- `side/ganger.js` og `skills/<navn>/SKILL.md`: stegene i hver arbeidsgang. De to skal si det samme.

Det som gjelder ett repo (kontrollkommando, grenmønster, det revieweren har funnet før), hører hjemme i `CLAUDE.md`
i det repoet og ikke i pakka.

## Oppdater

```powershell
git -C "$env:USERPROFILE\saksarbeid" pull
Copy-Item -Recurse -Force "$env:USERPROFILE\saksarbeid\skills\*" "$env:USERPROFILE\.claude\skills\"
```

Har du tilpasset pakka, commit endringene lokalt først, så fletter `git pull` dem sammen med det nye.

For å fjerne oppsettet sletter du mappene `sak`, `saker`, `review-pr`, `review-svar` og `hastefeil` under
`%USERPROFILE%\.claude\skills\`, og mappa `saksarbeid`.

## Det som blir på maskinen

Sakene dine skrives til `side/data.js` og ingen andre steder. Fila står i `.gitignore`, og siden gjør ingen kall
til nettet. Saksnotatene i `.saker/` i arbeidsrepoet holdes også utenfor git.

## Status

Andre utgave, 2026-12-16.

- **Prøvd:** sakssiden i Chrome og Firefox på Linux, med eksempelet og med datafiler skrevet for hånd: alle fire
  faner, kopiering, oppdatering når fila endres, feilmeldinger når fila er feil, og at tekst fra sakene aldri blir
  til HTML.
- **Ikke prøvd:** noe på Windows, heller ikke PowerShell-linjene over. Arbeidsgangene er ikke kjørt på en ekte sak,
  og `/saker` er ikke kjørt mot et ekte Azure DevOps. Regn med å justere etter de første sakene.
