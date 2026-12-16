// Arbeidsgangene siden viser. Stegene følger overskriftene i skillene under skills/.
// Endres stegene i en skill, endres de her også. «arg» sier om kommandoen tar saksnummeret (nr) eller PR-nummeret (pr).
// Et steg kan starte med et kort navn og kolon. Navnet brukes da som navn på hvor langt en sak er kommet.
window.SAKSSIDE_GANGER = [
  {
    id: 'sak', kommando: '/sak', arg: 'nr', navn: 'Fra sak til PR', naar: 'En sak er tildelt deg',
    steg: [
      'Forstå: Les saken, og skriv akseptkriteriene som ting som kan testes',
      'Avklar: Still det uklare som spørsmål i saken. Ingenting bygges på gjetning',
      'Planlegg: Les koden, finn hva endringen berører, og del i bolker',
      'Bygg: Én bolk om gangen på en gren med saksnummeret, testen først',
      'Kontroller: Testpakke, bygg og lint, og en gjennomgang av endringen med friske øyne',
      'Send: PR koblet til saken, med hva som er kontrollert og hva som ikke er det',
    ],
  },
  {
    id: 'review-pr', kommando: '/review-pr', arg: 'pr', navn: 'Review av andres PR', naar: 'Du er satt som reviewer',
    steg: [
      'Les saken før koden, så du vet hva endringen skulle gjøre',
      'Les hva PR-en sier er kontrollert, og på hvilken commit',
      'Se etter det forfatteren ikke ser selv',
      'Kjør bare det som ikke er kontrollert, eller som koster mye hvis det er feil',
      'Skriv funnene: må rettes, bør rettes og spørsmål',
      'Vis funnene. Du velger hva som blir kommentarer, og stemmer selv',
    ],
  },
  {
    id: 'review-svar', kommando: '/review-svar', arg: 'pr', navn: 'Svar på review', naar: 'Noen har kommentert PR-en din',
    steg: [
      'Les alle kommentarene før noe endres',
      'Legg fram hva som rettes, hva som besvares, og hvor du er uenig',
      'Rett det som skal rettes',
      'Kontroller på nytt, og oppdater det PR-en sier er kontrollert',
      'Svar i hver tråd med hva som er gjort',
      'Ta lærdommen: fant revieweren noe kontrollen burde tatt?',
    ],
  },
  {
    id: 'hastefeil', kommando: '/hastefeil', arg: 'nr', navn: 'Hastefeil', naar: 'Noe er nede',
    steg: [
      'Vurder å rulle tilbake i stedet for å rette',
      'Gjenskap feilen, og skriv testen som viser den',
      'Gjør den minste rettelsen',
      'Kontroller, også når det haster',
      'Send PR, med to par øyne',
      'Følg opp: sak for årsaken og oppryddingen',
    ],
  },
];
