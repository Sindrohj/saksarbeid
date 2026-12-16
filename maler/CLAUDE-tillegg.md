## Saksarbeid

<!-- Lim dette inn i CLAUDE.md i repoet, og fyll ut det som står i vinkelparenteser.
     Skillene /sak, /review-pr, /review-svar, /hastefeil og /saker leser det herfra. -->

- **Saksystem:** Azure DevOps, organisasjon `<organisasjon>`, prosjekt `<prosjekt>`.
- **Mine saker:** `<spørringen som gir sakene dine, for eksempel: tildelt meg og ikke lukket>`. Brukes av `/saker`.
- **Sakssiden:** `<mappa der pakka saksarbeid ligger>/side`. `/saker` skriver `data.js` dit.
- **Hovedgren:** `main`. Grener for saker heter `sak/<saksnummer>-kort-navn`.
- **Kontroll:** `<kommandoen som kjører testpakke, bygg og lint>`. Det er den samme som kjører på PR-en.
- **Språk:** commit-meldinger og PR-tekst skrives på `<norsk eller engelsk>`. Commit-meldinger slutter med
  `#<saksnummer>`.
- **Aldri** commit eller push til hovedgrenen. Ingenting sendes til saksystemet eller repoet på nett før jeg har
  sett teksten og sagt ja.
- **Saksnotater** ligger i `.saker/` og skal ikke med i commit (står i `.git/info/exclude`).

### Det kontrollen skal ta

<!-- Fylles på over tid: når en reviewer finner noe som burde vært tatt før PR-en ble sendt, føres det her. -->

- (ingenting ennå)
