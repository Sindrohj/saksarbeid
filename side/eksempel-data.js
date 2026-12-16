// Oppdiktede saker, så siden viser noe før /saker har skrevet data.js. Ingen sak, PR, commit eller gren her finnes.
// Formatet er det samme som i data.js, og er beskrevet i skills/saker/dataformat.md.
(() => {
  // datoer regnes fra i dag, i lokal tid, så eksempelet ikke eldes
  const to = n => String(n).padStart(2, '0');
  const dato = d => `${d.getFullYear()}-${to(d.getMonth() + 1)}-${to(d.getDate())}`;
  const forDagerSiden = n => { const d = new Date(); d.setDate(d.getDate() - n); return dato(d); };
  const naa = new Date();
  window.SAKSSIDE = {
    eksempel: true,
    hentet: `${dato(naa)} ${to(naa.getHours())}:${to(naa.getMinutes())}`,
    navn: 'Saksarbeid',
    om: 'Sakene dine fra saksystemet, hvem som har ballen, og hva som er neste steg.',
    repo: 'Eksempel',
    kilde: {navn: 'Azure DevOps', sporring: 'Tildelt meg, denne sprinten', saklenke: '', prlenke: ''},
    leveres: {hvor: 'Azure Repos', mot: 'main', krav: ['Bygg og tester må gå', 'Godkjenning fra en annen enn forfatteren', 'Koblet sak']},
    kontroll: 'Hele testpakka, bygg og lint, med samme kommando som kjører på PR-en',
    saker: [
      {
        nr: '4127', tittel: 'Eksporten til CSV mangler kolonnen «Sist endret»', type: 'Feil',
        gang: 'sak', steg: 6, hos: 'du', siden: forDagerSiden(1), gren: 'sak/4127-csv-sist-endret', siste_commit: '4e1a9c2',
        trenger: 'Kontrollen er ferdig. PR-en opprettes i ditt navn, så du leser teksten før den sendes.',
        kontrollert: {
          commit: '4e1a9c2',
          hva: 'Eksporten bygget kolonnene fra en egen, fast liste som ikke ble oppdatert da «Sist endret» kom inn i visningen. Nå bruker eksporten den samme kolonnedefinisjonen som visningen.',
          punkter: [
            ['Akseptkriterium: eksporten har kolonnen «Sist endret» med dato og klokkeslett', 'Ny test: Eksport_tar_med_sist_endret'],
            ['Akseptkriterium: kolonnene kommer i samme rekkefølge som i visningen', 'Ny test: Eksport_folger_visningens_rekkefolge'],
            ['Hele testpakka, bygg og lint', '412 av 412 tester, med samme kommando som kjører på PR-en'],
            ['Påvirkning: utskrift og Excel-eksport bruker den samme kolonnedefinisjonen', 'Dekket av testene som fantes fra før, alle går'],
            ['Gjennomgang av endringen med friske øyne', 'To funn, begge rettet: manglende test for tom liste, og et felt som ikke ble brukt'],
          ],
          ikke: ['Eksport av mer enn 50 000 rader. Testdataene har 2 000'],
          se_paa: ['Om «Sist endret» skal stå i lokal tid eller UTC. Saken sier ikke noe. Valgt: lokal tid, som i visningen'],
        },
      },
      {
        pr: '812', tittel: 'Ny validering av organisasjonsnummer',
        gang: 'review-pr', steg: 1, hos: 'du', siden: forDagerSiden(1),
        trenger: 'En kollega har satt deg som reviewer.',
        notat: 'PR-en sier hva som er kontrollert: testpakka og en gjennomgang på commit 9f3c2aa. Ikke kontrollert: hva som skjer når registeret ikke svarer.',
      },
      {
        nr: '4119', tittel: 'Varsel på e-post når en søknad får ny status', type: 'Brukerhistorie',
        gang: 'sak', steg: 3, hos: 'du', siden: forDagerSiden(2),
        trenger: 'Planen er klar og venter på ja fra deg. Det er billigst å endre retning her, før noe er bygget.',
        notat: 'Tre bolker: hendelsen når status endres, e-postmalen med utsending, og en innstilling per bruker. Berører statusmotoren, varslingstjenesten og brukerinnstillingene. Bolk 1 og 2 sendes som én PR, bolk 3 for seg.',
      },
      {
        nr: '4131', tittel: 'Saksbehandler kan filtrere sakslista på status', type: 'Brukerhistorie',
        gang: 'sak', steg: 2, hos: 'du', siden: forDagerSiden(1),
        trenger: 'To spørsmål må avklares før noe bygges. Du velger om du svarer selv eller spør i saken.',
        notat: 'Saken sier ikke om filteret skal huskes til neste besøk, eller om arkiverte saker skal kunne velges.',
      },
      {
        nr: '4102', tittel: 'Vedlegg kan lastes opp som PDF på søknaden', type: 'Brukerhistorie',
        gang: 'sak', steg: 4, hos: 'claude', bolk: 'bolk 2 av 3', gren: 'sak/4102-vedlegg-pdf',
        trenger: 'Bolk 1 er ferdig og kontrollert. Neste er bolk 2: lagring og virussjekk.',
      },
      {
        nr: '4090', pr: '801', tittel: 'Sakslista sorterer dato som tekst', type: 'Feil',
        gang: 'review-svar', steg: 1, hos: 'claude', gren: 'sak/4090-datosortering',
        trenger: 'Revieweren har lagt inn tre kommentarer: én må rettes, og to er spørsmål.',
      },
      {
        nr: '4098', pr: '806', tittel: 'Innlogging feiler etter passordbytte', type: 'Feil',
        gang: 'sak', steg: 7, hos: 'teamet', siden: forDagerSiden(4), gren: 'sak/4098-innlogging-passordbytte',
        venter: 'review fra en kollega',
      },
      {nr: '4081', tittel: 'Feil tegnsett i PDF-kvitteringen', type: 'Feil', gang: 'sak', steg: 7, hos: 'teamet', ferdig: forDagerSiden(4)},
    ],
  };
})();
