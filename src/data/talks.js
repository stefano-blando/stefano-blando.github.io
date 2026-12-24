/**
 * Talks and teaching, for /talks/. Transcribed from the CV
 * (PROFILE/cv/full/main.tex, "Talks & Presentations" and "Teaching"), which
 * stays the source: a new talk goes in the CV first, then here.
 *
 * Only what Stefano gave or taught. The AISoLA 2026 paper was presented by a
 * co-author and is not a talk of his (decided 2026-11-30). Links point at the
 * site's own post and paper pages; `localise` adds the language prefix.
 */

export const TALKS = [
  {
    date: '2026-10-23',
    venue: { en: 'University of Rome Tor Vergata, Master in Data Science', it: 'Università di Roma Tor Vergata, Master in Data Science' },
    kind: { en: 'Guest lecture', it: 'Lezione su invito' },
    title: {
      en: 'Method choice in text analytics: twenty methods on 120,000 hotel reviews in six languages',
      it: 'La scelta del metodo nella text analytics: venti metodi su 120.000 recensioni di hotel in sei lingue',
    },
    place: 'Rome',
    post: '/blog/torvergata-data-science-lecture-2026/',
  },
  {
    date: '2026-07-10',
    venue: { en: 'JADT 2026, Palermo', it: 'JADT 2026, Palermo' },
    kind: { en: 'Paper presentation', it: 'Presentazione di articolo' },
    title: {
      en: 'A multi-method validation framework for large-scale multilingual text analytics (VADISTAT Award)',
      it: 'Un framework di validazione multi-metodo per la text analytics multilingue su larga scala (Premio VADISTAT)',
    },
    place: 'Palermo',
    paper: '/publications/multi-method-validation-framework/',
    post: '/blog/vadistat-award-2026/',
  },
  {
    date: '2026-05-18',
    venue: { en: "COMPASS 2026, Scuola Superiore Sant'Anna", it: "COMPASS 2026, Scuola Superiore Sant'Anna" },
    kind: { en: 'Co-organiser and panel speaker', it: 'Co-organizzatore e relatore in un panel' },
    title: {
      en: 'Complexity, Markets, Policy and AI in Social Systems',
      it: 'Complexity, Markets, Policy and AI in Social Systems',
    },
    place: 'Pisa',
    post: '/blog/compass-workshop-2026-success/',
  },
  {
    date: '2026-04-14',
    venue: { en: 'MARS @ ETAPS 2026, Turin', it: 'MARS @ ETAPS 2026, Torino' },
    kind: { en: 'Paper presentation', it: 'Presentazione di articolo' },
    title: {
      en: 'Statistical model checking of the Island Model',
      it: 'Statistical model checking dell’Island Model',
    },
    place: 'Turin',
    paper: '/publications/island-model-smc/',
    post: '/blog/mars-etaps-2026-presentation/',
  },
];

export const TEACHING = [
  {
    from: '2026-09',
    to: null,
    role: {
      en: 'Cultore della Materia (subject expert) in Statistics and Text Analytics',
      it: 'Cultore della Materia in Statistica e Text Analytics',
    },
    org: {
      en: 'Department of Enterprise Engineering “Mario Lucertini”, University of Rome Tor Vergata',
      it: 'Dipartimento di Ingegneria dell’Impresa “Mario Lucertini”, Università di Roma Tor Vergata',
    },
    note: {
      en: 'Courses of Prof. Domenica Fioredistella Iezzi; member of examination boards.',
      it: 'Corsi della Prof.ssa Domenica Fioredistella Iezzi; membro delle commissioni d’esame.',
    },
    post: '/blog/cultore-della-materia-tor-vergata/',
  },
  {
    from: '2022-10',
    to: '2025-01',
    role: { en: 'Teaching assistant (MSc)', it: 'Assistente alla didattica (laurea magistrale)' },
    org: {
      en: 'School of Economics and Finance, University of Rome Tor Vergata',
      it: 'Scuola di Economia e Finanza, Università di Roma Tor Vergata',
    },
    note: {
      en: 'Sustainable Supply Chain and Operations Management (Prof. Andrea Appolloni): case discussions, exam organisation, student team projects.',
      it: 'Sustainable Supply Chain and Operations Management (Prof. Andrea Appolloni): discussione di casi, organizzazione degli esami, progetti di gruppo degli studenti.',
    },
  },
];
