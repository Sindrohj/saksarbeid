# Formatet på `data.js`

`data.js` er én fil med én tilordning. Innholdet mellom `=` og `;` er gyldig JSON:

```js
window.SAKSSIDE = {
  "hentet": "2026-01-15 09:40",
  "navn": "Saksarbeid",
  "om": "Sakene dine fra saksystemet, hvem som har ballen, og hva som er neste steg.",
  "repo": "navn-på-repoet",
  "kilde": {
    "navn": "Azure DevOps",
    "sporring": "Tildelt meg, ikke lukket",
    "saklenke": "https://dev.azure.com/<organisasjon>/<prosjekt>/_workitems/edit/{nr}",
    "prlenke": "https://dev.azure.com/<organisasjon>/<prosjekt>/_git/<repo>/pullrequest/{nr}"
  },
  "leveres": {"hvor": "Azure Repos", "mot": "main", "krav": ["Bygg og tester må gå", "Godkjenning fra en annen enn forfatteren"]},
  "kontroll": "<kontrollkommandoen fra CLAUDE.md>",
  "saker": [
    {
      "nr": "4127", "tittel": "Eksporten til CSV mangler en kolonne", "type": "Feil",
      "gang": "sak", "steg": 6, "hos": "du", "siden": "2026-01-14",
      "gren": "sak/4127-csv-kolonne", "siste_commit": "4e1a9c2",
      "trenger": "Kontrollen er ferdig. PR-en opprettes i ditt navn, så du leser teksten før den sendes.",
      "kontrollert": {
        "commit": "4e1a9c2",
        "hva": "Hva som er endret og hvorfor, i to til fire setninger.",
        "punkter": [["Akseptkriterium: eksporten har kolonnen", "Ny test: Eksport_tar_med_kolonnen"], ["Hele kontrollen", "412 av 412 tester"]],
        "ikke": ["Eksport av mer enn 50 000 rader"],
        "se_paa": ["Om tiden skal stå i lokal tid eller UTC"]
      }
    },
    {"pr": "812", "tittel": "Ny validering av organisasjonsnummer", "gang": "review-pr", "steg": 1, "hos": "du", "siden": "2026-01-14"}
  ]
};
```

Fila åpnes rett fra disken, og da kan nettleseren laste et skript, men ikke hente JSON. Derfor er det en `.js`-fil.

## Feltene øverst

| Felt | Må med | Hva |
|---|---|---|
| `hentet` | Ja | Når du leste sakene, i lokal tid: `ÅÅÅÅ-MM-DD TT:MM` |
| `saker` | Ja | Lista over saker og PR-er. Kan være tom |
| `navn`, `om` | Nei | Overskriften og linja under |
| `repo` | Nei | Navnet på repoet. Står på skiltet øverst |
| `kilde` | Nei | Hvor sakene kommer fra. `saklenke` og `prlenke` er mønstre der `{nr}` byttes med nummeret. Uten dem vises ingen lenker |
| `leveres` | Nei | Hvor PR-ene går, mot hvilken gren, og kravene på grenen hvis du har lest dem |
| `kontroll` | Nei | Kontrollkommandoen fra `CLAUDE.md`. Mangler den, sier siden fra som et avvik |
| `sjekker` | Nei | Egne sjekker til fanen «Oppsett»: `{"navn": "...", "tilstand": "ok", "tekst": "..."}`, der tilstanden er `ok`, `avvik` eller `ukjent` |

## Feltene for hver sak

| Felt | Må med | Hva |
|---|---|---|
| `nr` | Én av dem | Saksnummeret, som tekst |
| `pr` | Én av dem | PR-nummeret, som tekst. En sak med PR har begge |
| `tittel` | Ja | Tittelen, som den står i saksystemet |
| `gang` | Ja | Arbeidsgangen: `sak`, `review-pr`, `review-svar` eller `hastefeil` |
| `hos` | Ja | Hvem som har ballen: `du`, `claude` eller `teamet`. Se tabellen under |
| `steg` | Nei | Steget saken står på, som et helt tall fra 1. Ett høyere enn antall steg betyr at alle er gjort |
| `siden` | Nei | Datoen saken kom dit den står nå, `ÅÅÅÅ-MM-DD`. Vet du den ikke, bruker du datoen saken sist ble endret |
| `type` | Nei | Typen i saksystemet, for eksempel Feil eller Brukerhistorie |
| `gren` | Nei | Grenen arbeidet ligger på |
| `siste_commit` | Nei | Siste commit på grenen, kort form. Siden sammenligner den med `kontrollert.commit` |
| `bolk` | Nei | For eksempel `bolk 2 av 3` |
| `trenger` | Nei | Én eller to setninger om hva saken trenger nå. Står øverst under tittelen |
| `notat` | Nei | Kort utdyping, for eksempel planen i to setninger |
| `venter` | Nei | Hva saken venter på, for eksempel `review fra en kollega`. Brukes når `hos` er `teamet` |
| `kontrollert` | Nei | Det som er kontrollert, fra saksnotatet: `commit`, `hva`, `punkter` (par av hva og hvordan), `ikke` og `se_paa` |
| `ferdig` | Nei | Datoen saken ble ferdig. Da regnes den ikke som åpen lenger |

Utelat felt du ikke har lest. Ikke sett inn tomme tekster eller gjetninger.

## Hvilken bane saken hører hjemme i

`du` er det som trenger et svar, et ja eller et første blikk fra brukeren. `claude` er det brukeren alt har sagt ja
til, der resten er arbeid du gjør når brukeren starter deg. `teamet` er det som venter på noen andre.

| Situasjon | `gang` | `steg` | `hos` |
|---|---|---|---|
| Saken er tildelt, og ikke startet | `sak` | 1 | `du` |
| Du har lest saken, og brukeren skal bekrefte | `sak` | 1 | `du` |
| Spørsmål brukeren må svare på eller sende | `sak` | 2 | `du` |
| Spørsmål er sendt, og svaret kommer fra en annen | `sak` | 2 | `teamet` |
| Planen venter på ja | `sak` | 3 | `du` |
| Planen er godkjent, og bygging gjenstår | `sak` | 4 | `claude` |
| Byggingen er ferdig, og kontrollen gjenstår | `sak` | 5 | `claude` |
| Kontrollen er ferdig, og PR-en er ikke sendt | `sak` | 6 | `du` |
| PR-en er sendt og venter på review | `sak` | 7 | `teamet` |
| Det er kommet kommentarer på brukerens PR | `review-svar` | 1 | `claude` |
| Forslag til svar venter på ja | `review-svar` | 2 | `du` |
| Brukeren er satt som reviewer | `review-pr` | 1 | `du` |
| Noe er nede | `hastefeil` | steget det står på | `du` |
| Saken er lukket, eller PR-en er fullført | som før | som før | sett `ferdig` |

Ta med saker som ble ferdige de siste dagene, og utelat eldre. Rekkefølgen i lista har ingen betydning, for siden
sorterer selv.
