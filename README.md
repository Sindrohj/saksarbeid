# Saksarbeid: fra sak til PR med Claude Code

Fire arbeidsganger for Claude Code, for arbeid som kommer som saker fra et saksystem (for eksempel Azure DevOps)
og leveres som PR som en kollega går gjennom. Claude gjør arbeidet, og du er porten: ingenting sendes til
saksystemet eller repoet på nett før du har sett teksten og sagt ja.

| Kommando | Når | Hva den gjør |
|---|---|---|
| `/sak <saksnummer>` | En sak er tildelt deg | Tar saken i seks steg fram til en PR som er klar for review |
| `/review-pr <PR-nummer>` | Du er satt som reviewer | Leser saken først, og ser etter det forfatteren ikke ser selv |
| `/review-svar <PR-nummer>` | Noen har kommentert PR-en din | Retter, kontrollerer på nytt og svarer i trådene |
| `/hastefeil <beskrivelse>` | Noe er nede | Minste rettelse, med test og review likevel |

## Flyten i `/sak`

1. **Forstå:** les saken, og skriv akseptkriteriene som ting som kan testes. *Stopper og venter på deg.*
2. **Avklar:** det uklare stilles som spørsmål i saken. Ingenting bygges på gjetning.
3. **Planlegg:** les koden, finn hva endringen berører, og del i bolker. *Stopper og venter på ja.*
4. **Bygg:** én bolk om gangen på en gren med saksnummeret, testen først.
5. **Kontroller:** testpakke, bygg og lint, og en gjennomgang av endringen med friske øyne. *Stopper.*
6. **Send:** PR koblet til saken, etter at du har sett teksten.

Underveis fører Claude et saksnotat i `.saker/<saksnummer>.md` i repoet. Det gjør at en ny økt kan fortsette der
den forrige slapp, og PR-teksten skrives fra det. Notatene holdes utenfor git (`.git/info/exclude`).

## Samme sjekk kjøres én gang

PR-teksten sier hva som er kontrollert, hvordan, og på hvilken commit, og hva som ikke er kontrollert. Revieweren
leser det i stedet for å gjøre det om igjen, og bruker tiden på det forfatteren ikke ser selv: om løsningen
treffer saken, og hva som mangler. `/review-pr` jobber slik, og sjekker først at commiten det vises til, fortsatt
er den siste.

Det virker best når tester, bygg og lint også er krav på hovedgrenen i saksystemet, så ingen trenger å kjøre dem
for hånd.

## Du trenger

- Claude Code.
- Git.
- Valgfritt: en måte for Claude å lese saker og PR-er på. Uten det limer du inn saken selv. Se «Kobling til
  saksystemet» under.

## Installer på Windows

I PowerShell:

```powershell
git clone https://github.com/Sindrohj/saksarbeid.git "$env:USERPROFILE\saksarbeid"
New-Item -ItemType Directory -Force "$env:USERPROFILE\.claude\skills" | Out-Null
Copy-Item -Recurse -Force "$env:USERPROFILE\saksarbeid\skills\*" "$env:USERPROFILE\.claude\skills\"
```

Den første linja henter pakka. De to neste lager mappa for dine egne skills hvis den mangler, og kopierer de fire
mappene dit. Start Claude Code på nytt, og skriv `/sak` for å se at den står i menyen.

Uten git: åpne <https://github.com/Sindrohj/saksarbeid>, velg «Code» og «Download ZIP», pakk ut, og kopier
mappene under `skills` til `%USERPROFILE%\.claude\skills\`.

På macOS og Linux er det samme `~/.claude/skills/`.

### For hele teamet

Kopier i stedet mappene under `skills` til `.claude/skills/` i repoet dere jobber i, og sjekk dem inn. Da får alle
de samme arbeidsgangene, og forfatter og reviewer kontrollerer på samme måte.

## Sett opp repoet

1. Lim innholdet i [`maler/CLAUDE-tillegg.md`](maler/CLAUDE-tillegg.md) inn i `CLAUDE.md` i repoet, og fyll ut
   kontrollkommandoen, grenmønsteret og språket. Skillene leser det derfra.
2. Valgfritt, og teamets valg: legg [`maler/pull_request_template.md`](maler/pull_request_template.md) i
   `.azuredevops/` på hovedgrenen. Da får alle PR-er i Azure Repos den samme formen.

## Kobling til saksystemet

Skillene bruker det som finnes, i denne rekkefølgen:

1. **Verktøy for saksystemet koblet til Claude Code.** For Azure DevOps har Microsoft en egen MCP-tjener, beskrevet
   på <https://learn.microsoft.com/en-us/azure/devops/mcp-server/mcp-server-overview>.
2. **Kommandolinja.** For Azure DevOps er det Azure CLI med utvidelsen `azure-devops`, med kommandoer som
   `az boards work-item show` og `az repos pr create`.
3. **Du limer inn.** Virker alltid, og krever ingenting.

Hva som kan installeres og kobles til på en jobbmaskin, bestemmer arbeidsgiveren. Det samme gjelder hva av saker
og kode som kan gis til Claude.

## Oppdater

```powershell
git -C "$env:USERPROFILE\saksarbeid" pull
Copy-Item -Recurse -Force "$env:USERPROFILE\saksarbeid\skills\*" "$env:USERPROFILE\.claude\skills\"
```

For å fjerne oppsettet sletter du mappene `sak`, `review-pr`, `review-svar` og `hastefeil` under
`%USERPROFILE%\.claude\skills\`.

## Tilpass

Hver skill er én tekstfil, `skills/<navn>/SKILL.md`. Endre stegene så de passer måten dere jobber på. Det som
gjelder ett repo (kontrollkommando, grenmønster, det revieweren har funnet før), hører hjemme i `CLAUDE.md` i det
repoet og ikke i skillen.

## Status

Første utgave, 2026-12-16. Filene er skrevet og lest gjennom, men arbeidsgangene er ikke prøvd på en ekte sak ennå,
ikke på Windows og ikke mot et ekte Azure DevOps. Regn med å justere etter de første sakene.
