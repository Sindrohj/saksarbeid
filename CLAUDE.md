# Saksarbeid: for Claude i denne mappa

Dette er pakka `saksarbeid`: fem arbeidsganger for Claude Code, og sakssiden som viser brukerens saker i
nettleseren. Brukeren åpner Claude Code her for å tilpasse pakka til seg og teamet sitt. Les `README.md` for hva
pakka gjør sett fra brukeren.

## Hva som ligger her

| Sti | Hva |
|---|---|
| `skills/<navn>/SKILL.md` | Arbeidsgangene: `sak`, `review-pr`, `review-svar`, `hastefeil` og `saker` |
| `skills/saker/dataformat.md` | Formatet på `data.js`, og reglene for hvilken bane en sak hører hjemme i |
| `side/index.html` | Sakssiden. Åpnes rett fra disken |
| `side/side.js` | Alt siden gjør. Det som oftest tilpasses, står øverst |
| `side/stil.css` | Utseendet. Farger og skrifter står øverst |
| `side/ganger.js` | Arbeidsgangene slik siden viser dem |
| `side/eksempel-data.js` | Oppdiktede saker som vises til `data.js` finnes |
| `side/data.js` | Brukerens saker, skrevet av `/saker`. Holdes utenfor git |
| `maler/` | Avsnitt til `CLAUDE.md` i arbeidsrepoet, og PR-mal for Azure Repos |

## Slik henger det sammen

- Skillene brukes fra `~/.claude/skills/`. Mappene under `skills/` her er kilden. Etter en endring her kopierer du
  mappa dit på nytt, ellers bruker Claude Code den gamle utgaven. Si fra til brukeren før du kopierer.
- `/saker` leser sakene og saksnotatene, og skriver `side/data.js`. Siden laster fila som et skript, kontrollerer
  den, og ser etter en ny utgave med noen sekunders mellomrom.
- Siden leser bare. Knappene kopierer en kommando, som `/sak 4127`, og brukeren limer den inn i Claude Code.
- `/sak` fører et notat per sak i `.saker/` i arbeidsrepoet. Det er kilden til steg, bolk og det som er kontrollert.

## Når du endrer siden

- Ingen byggesteg, ingen pakker og ingenting hentet fra nettet. Siden skal virke som tre filer åpnet fra disken.
- All tekst fra `data.js` settes inn gjennom `esc()`. Lenker lages bare med `lenke()`.
- Nytt felt i dataene føres tre steder: `skills/saker/dataformat.md`, `sjekkData()` i `side.js`, og
  `side/eksempel-data.js` så det synes i eksempelet.
- Endres stegene i en skill, endres de også i `side/ganger.js`. Tallene i dataene (`steg`) viser til dem.
- Reglene for utseendet står øverst i `stil.css`. De viktigste: gult betyr «ligger hos deg» og ingenting annet,
  rødt betyr galt eller ventet lenge, og skiller er tynne streker og luft, ikke kort.
- Siden skal vise det som fører til en handling. Legg ikke til tall og felt som ingen gjør noe med.

## Kontroller før du sier at det virker

- Åpne `side/index.html#eksempel` i nettleseren, og gå gjennom de fire fanene. `#eksempel` viser de oppdiktede
  sakene også når `data.js` finnes.
- Har maskinen Node: `node --check side/side.js`.
- Etter en endring i dataformatet: skriv `/saker`, og se at siden viser sakene og ikke «Kan ikke vise sakene».
- Si hva du ikke fikk prøvd.

## Det som blir på maskinen

- `side/data.js` inneholder brukerens saker. Den står i `.gitignore`, og skal aldri i en commit.
- Repoet er klonet fra en offentlig kilde. Commit tilpasninger lokalt, og push ikke.
- Oppdateringer hentes med `git pull`. Kommer det en konflikt med en lokal tilpasning, viser du brukeren begge
  utgavene og lar brukeren velge.
