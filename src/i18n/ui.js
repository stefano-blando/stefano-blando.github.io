/**
 * Every string the interface says, in both languages.
 *
 * One file rather than a translation per template: the two languages have to
 * be verifiably complete, and a missing key is only visible when they sit next
 * to each other. `tests/i18n.test.mjs` fails the build if a key exists in one
 * language and not the other.
 *
 * Content — posts, projects, papers — is *not* here. That lives beside the
 * English original as `index.it.md` and is loaded by its own collection.
 */

export const LANGS = ['en', 'it'];
export const AMBITIONS = ['build', 'understand', 'evaluate'];
export const DEFAULT_LANG = 'en';

/** `/projects/` in English, `/it/projects/` in Italian. */
export function localise(path, lang) {
  return lang === DEFAULT_LANG ? path : `/${lang}${path}`;
}

/** The other language's version of the page you are on. */
export function otherLang(lang) {
  return lang === 'en' ? 'it' : 'en';
}

export const UI = {
  en: {
    'lang.name': 'English',
    'lang.switch': 'Italiano',
    'lang.switchLabel': 'Leggi in italiano',
    'theme.toggle': 'Light or dark theme',

    'nav.research': 'Research',
    'nav.projects': 'Projects',
    'nav.publications': 'Publications',
    'nav.experience': 'Experience',
    'nav.network': 'Network',
    'nav.news': 'News',
    'nav.talks': 'Talks',
    'nav.about': 'About',
    'nav.contact': 'Contact',
    'nav.search': 'Search',
    'nav.menu': 'Menu',
    'nav.close': 'Close',
    'nav.skip': 'Skip to content',

    'home.title': 'Stefano Blando — AI Researcher & PhD Candidate',
    'home.description':
      "PhD candidate in AI at Scuola Superiore Sant’Anna and the University of Pisa. I build agent-based world models of the economy, grounded in data, to study learning in economic networks and which policy conclusions remain defensible.",
    'home.role': 'PhD Candidate · Scuola Superiore Sant’Anna & Università di Pisa',
    'home.lede':
      "I build agent-based world models of the economy, grounded in data, to study how households and firms learn through the networks that connect them, and which policy conclusions remain defensible when the data cannot single out one model.",
    'home.scroll': 'Scroll',
    'home.contact': 'Contact',
    'home.profiles': 'Profiles',
    'home.start': 'Start',

    'station.research': 'Explore',
    'station.projects': 'Explore',
    'station.publications': 'Explore',
    'station.experience': 'Explore',
    'station.network': 'Explore',
    'station.news': 'Explore',

    'research.title': 'Research — Stefano Blando',
    'research.description':
      "Agent-based world models of the economy grounded in data: how learning and shocks travel through economic and information networks, and which counterfactuals and policy conclusions remain defensible.",
    'research.heading': 'Research',
    'research.lede':
      "I study economies as complex systems of adaptive agents, modelled from the bottom up and tested for what they can reliably say. I build agent-based world models of the economy grounded in data, study how agents learn through the networks that connect them, and determine which counterfactuals, policy conclusions and decisions remain defensible across the rival models that the data cannot tell apart.",
    'research.programme': 'Research programme',
    'research.build.title': 'Build economic worlds',
    'research.build.body': 'Agent-based world models of the economy grounded in data, in which households, firms, banks and public institutions interact through credit, production, labour, markets and public finance. Contracts post double-entry records, so stocks and flows stay consistent by construction. Each model is one hypothesis in a family of rival executable economies, and learned world models trained across the family state where they remain valid.',
    'research.understand.title': 'Understand how they evolve',
    'research.understand.body': 'How agents, from heuristic rules to reinforcement learning and language models, form expectations from limited local information, and how the networks that connect them shape what they learn. Economic links (employment, trade, credit) and information links (who observes whom) are separate layers, alongside interactions in groups. Counting the stable regimes of a stochastic model shows whether a learning rule leads the economy to one outcome or to several.',
    'research.evaluate.title': 'Evaluate interventions',
    'research.evaluate.body': 'Which mechanisms the data can identify and which remain observationally equivalent, and whether a policy conclusion, and the decision built on it, holds across the versions of a model that the data cannot tell apart. Statistical verification estimates the probability that a conclusion holds, with a declared precision.',
    'research.pillars': 'Research by theme',
    'research.publications': 'publications',
    'research.publication': 'publication',
    'research.projects': 'projects',
    'research.project': 'project',
    'research.back': '← All research',
    'research.inProgress': 'Work in progress',
    'research.related': 'Related work',

    'projects.title': 'Projects — Stefano Blando',
    'projects.description':
      'Simulations, interfaces and agentic systems built around the research questions.',
    'projects.count': 'projects',
    'projects.heading': 'Projects',
    'projects.lede':
      'Simulations, interfaces and agentic systems, built for the research, at hackathons and out of curiosity.',
    'projects.back': '← All projects',

    'publications.title': 'Publications — Stefano Blando',
    'publications.description':
      'Peer-reviewed papers, conference proceedings, and preprints in multi-agent systems, formal verification, and AI.',
    'publications.count': 'publications',
    'publications.heading': 'Publications',
    'publications.lede':
      'Peer-reviewed papers, conference proceedings and preprints.',
    'publications.back': '← All publications',
    'publications.abstract': 'Abstract',
    'publications.cite': 'Cite this',
    'publications.citeGenerated': 'generated from arXiv',
    'publications.copy': 'Copy BibTeX',
    'publications.copied': 'Copied',

    'talks.title': 'Talks & Teaching — Stefano Blando',
    'talks.description': 'Conference presentations, lectures, panels and teaching.',
    'talks.heading': 'Talks and teaching',
    'talks.lede': 'Conference presentations, an invited lecture and a panel, and teaching at the University of Rome Tor Vergata.',
    'talks.talks': 'Talks',
    'talks.teaching': 'Teaching',
    'talks.paper': 'Paper',
    'talks.post': 'Post',
    'station.talks': 'Explore',

    'about.title': 'About — Stefano Blando',
    'about.description': 'Bio, portrait, CV and contact.',
    'about.heading': 'About',
    'about.bio': 'Short bio',
    'about.bioNote': 'In the third person, for programmes and introductions.',
    'about.record': 'The record',
    'about.experience': 'Experience and education',
    'about.experienceNote': 'Degrees, roles, awards, competitions and grants, methods and languages.',
    'about.network': 'Collaboration network',
    'about.networkNote': 'Co-authors, faculty and the institutions they work at.',
    'about.contact': 'Contact',
    'station.about': 'Explore',

    'footer.contact': 'Contact',
    'footer.profiles': 'Profiles',
    'footer.rights': 'Code MIT, content all rights reserved.',
    'footer.source': 'Source',

    'projects.sectionResearch': 'Research',
    'projects.sectionCompetitions': 'Competitions and hackathons',
    'projects.sectionSoftware': 'Other software',

    'publications.sectionPublished': 'Published',
    'publications.sectionReview': 'Under review',
    'publications.sectionPreprints': 'Preprints',
    'publications.sectionTheses': 'Theses',
    'publications.bibAll': 'All entries as BibTeX (.bib)',

    'blog.title': 'News — Stefano Blando',
    'blog.description': 'Talks, papers, awards and workshops.',
    'blog.count': 'posts',
    'blog.heading': 'News',
    'blog.lede':
      'Talks, accepted papers, awards and workshops.',
    'blog.back': '← All news',
    'blog.filterAll': 'All',
    'blog.filterConferences': 'Conferences',
    'blog.filterWorkshops': 'Workshops',
    'blog.filterAwards': 'Awards',

    'experience.title': 'Experience — Stefano Blando',
    'experience.description':
      'Academic path, professional experience, awards and grants, methods and languages.',
    'experience.heading': 'Experience and education',
    'experience.lede':
      "PhD in Artificial Intelligence at Scuola Superiore Sant'Anna and the University of Pisa, after statistics, finance and philosophy at Tor Vergata and La Sapienza. What follows is the whole record: degrees, roles, the awards and grants behind the work, and the methods it is done with.",
    'home.cv': 'CV (PDF)',
    'experience.cv': 'Download CV (PDF)',
    'experience.education': 'Education',
    'experience.experience': 'Experience',
    'experience.awards': 'Awards, competitions & grants',
    'experience.skills': 'Methods & tools',
    'experience.languages': 'Languages',
    'experience.collaboration': 'Collaboration',
    'experience.coauthors': 'co-authors',
    'experience.institutions': 'institutions',
    'experience.explore': 'Explore the network →',
    'experience.present': 'present',
    'experience.outOf': 'out of 5',

    'network.eyebrow': 'Research Network',
    'network.heading': "Co-authors & L'EMbeDS Lab Network",
    'network.intro':
      'A radial view of the people the work is done with: co-authors, PhD supervisors, lab colleagues, and the topics that connect them.',
    'network.all': 'All',
    'network.faculty': 'Faculty',
    'network.postdoc': 'PostDoc & Staff',
    'network.phd': 'PhD Candidates',
    'network.searchPlaceholder': 'Search collaborator…',
    'network.searchLabel': 'Search collaborator',
    'network.pan': 'Drag sideways to explore the ring',
    'network.works': 'Co-authored works',
    'network.close': 'Close',
    'network.title': 'Research Network — Stefano Blando',
    'network.description':
      'Interactive visualization connecting co-authors, PhD supervisors, lab colleagues and research topics.',

    'search.title': 'Search — Stefano Blando',
    'search.description': 'Search the papers, projects, research pillars and news on this site.',
    'search.kicker': 'Everything on this site',
    'search.heading': 'Search',
    'search.lede': 'Papers, projects, research pillars and news — full text, including the abstracts.',
    'search.placeholder': 'Search papers, projects, news…',
    'search.noscript': 'Search needs JavaScript. Without it, the',
    'search.noscriptEnd': 'indexes list everything.',

    'notfound.title': 'Not found — Stefano Blando',
    'notfound.description':
      'That page does not exist. The research, publications, projects and news are all still here.',
    'notfound.kicker': 'Error 404',
    'notfound.headingA': 'That page is',
    'notfound.headingB': 'not here',
    'notfound.lede':
      'The address may be mistyped, or it may have belonged to the previous version of this site. Everything below is where it has always been.',
  },

  it: {
    'lang.name': 'Italiano',
    'lang.switch': 'English',
    'lang.switchLabel': 'Read in English',
    'theme.toggle': 'Tema chiaro o scuro',

    'nav.research': 'Ricerca',
    'nav.projects': 'Progetti',
    'nav.publications': 'Pubblicazioni',
    'nav.experience': 'Percorso',
    'nav.network': 'Rete',
    'nav.news': 'Notizie',
    'nav.talks': 'Interventi',
    'nav.about': 'Chi sono',
    'nav.contact': 'Contatti',
    'nav.search': 'Cerca',
    'nav.menu': 'Menu',
    'nav.close': 'Chiudi',
    'nav.skip': 'Vai al contenuto',

    'home.title': 'Stefano Blando — Ricercatore in IA e dottorando',
    'home.description':
      "Dottorando in IA alla Scuola Superiore Sant’Anna e all’Università di Pisa. Sviluppo modelli del mondo ad agenti dell’economia, basati sui dati, per studiare l’apprendimento nelle reti economiche e quali conclusioni di politica economica restano difendibili.",
    'home.role': 'Dottorando · Scuola Superiore Sant’Anna & Università di Pisa',
    'home.lede':
      "Sviluppo modelli del mondo ad agenti dell’economia, basati sui dati, per studiare come famiglie e imprese imparano attraverso le reti che le collegano, e quali conclusioni di politica economica restano difendibili quando i dati non bastano a individuare un solo modello.",
    'home.scroll': 'Scorri',
    'home.contact': 'Contatti',
    'home.profiles': 'Profili',
    'home.start': 'Inizio',

    'station.research': 'Esplora',
    'station.projects': 'Esplora',
    'station.publications': 'Esplora',
    'station.experience': 'Esplora',
    'station.network': 'Esplora',
    'station.news': 'Esplora',

    'research.title': 'Ricerca — Stefano Blando',
    'research.description':
      "Modelli del mondo ad agenti dell’economia basati sui dati: come apprendimento e shock viaggiano nelle reti economiche e informative, e quali controfattuali e conclusioni di politica economica restano difendibili.",
    'research.heading': 'Ricerca',
    'research.lede':
      "Studio le economie come sistemi complessi di agenti adattivi, modellati dal basso e messi alla prova su ciò che possono affermare in modo affidabile. Costruisco modelli del mondo ad agenti dell’economia basati sui dati, studio come gli agenti imparano attraverso le reti che li collegano e determino quali controfattuali, conclusioni di politica economica e decisioni restano difendibili tra i modelli rivali che i dati non riescono a distinguere.",
    'research.programme': 'Programma di ricerca',
    'research.build.title': 'Costruire mondi economici',
    'research.build.body': 'Modelli del mondo ad agenti dell’economia basati sui dati, in cui famiglie, imprese, banche e istituzioni pubbliche interagiscono attraverso credito, produzione, lavoro, mercati e finanza pubblica. I contratti registrano scritture in partita doppia, così stock e flussi restano coerenti per costruzione. Ogni modello è un’ipotesi in una famiglia di economie eseguibili rivali, e i modelli del mondo appresi sull’intera famiglia dichiarano dove restano validi.',
    'research.understand.title': 'Capire come evolvono',
    'research.understand.body': 'Come gli agenti, dalle regole euristiche all’apprendimento per rinforzo e ai modelli linguistici, formano le aspettative con informazione locale limitata, e come le reti che li collegano determinano ciò che imparano. I legami economici (lavoro, commercio, credito) e quelli informativi (chi osserva chi) sono strati distinti, accanto alle interazioni di gruppo. Contare i regimi stabili di un modello stocastico mostra se una regola di apprendimento porta l’economia a un solo esito o a più esiti.',
    'research.evaluate.title': 'Valutare gli interventi',
    'research.evaluate.body': 'Quali meccanismi i dati permettono di identificare e quali restano osservazionalmente equivalenti, e se una conclusione di politica economica, e la decisione che ne deriva, regge in tutte le versioni di un modello che i dati non distinguono. La verifica statistica stima la probabilità che una conclusione valga, con una precisione dichiarata.',
    'research.pillars': 'Ricerca per tema',
    'research.publications': 'pubblicazioni',
    'research.publication': 'pubblicazione',
    'research.projects': 'progetti',
    'research.project': 'progetto',
    'research.back': '← Tutta la ricerca',
    'research.inProgress': 'Lavori in corso',
    'research.related': 'Lavori collegati',

    'projects.title': 'Progetti — Stefano Blando',
    'projects.description':
      'Simulazioni, interfacce e sistemi agentici costruiti attorno alle domande di ricerca.',
    'projects.count': 'progetti',
    'projects.heading': 'Progetti',
    'projects.lede':
      'Simulazioni, interfacce e sistemi agentici, costruiti per la ricerca, durante hackathon e per curiosità.',
    'projects.back': '← Tutti i progetti',

    'publications.title': 'Pubblicazioni — Stefano Blando',
    'publications.description':
      'Articoli peer-reviewed, atti di convegno e preprint su sistemi multi-agente, verifica formale e IA.',
    'publications.count': 'pubblicazioni',
    'publications.heading': 'Pubblicazioni',
    'publications.lede':
      'Articoli con revisione paritaria, atti di convegno e preprint.',
    'publications.back': '← Tutte le pubblicazioni',
    'publications.abstract': 'Abstract',
    'publications.cite': 'Cita',
    'publications.citeGenerated': 'generata da arXiv',
    'publications.copy': 'Copia BibTeX',
    'publications.copied': 'Copiato',

    'talks.title': 'Interventi e didattica — Stefano Blando',
    'talks.description': 'Presentazioni a convegni, lezioni, panel e didattica.',
    'talks.heading': 'Interventi e didattica',
    'talks.lede': "Presentazioni a convegni, una lezione su invito e un panel, e la didattica all'Università di Roma Tor Vergata.",
    'talks.talks': 'Interventi',
    'talks.teaching': 'Didattica',
    'talks.paper': 'Articolo',
    'talks.post': 'Notizia',
    'station.talks': 'Esplora',

    'about.title': 'Chi sono — Stefano Blando',
    'about.description': 'Biografia, ritratto, CV e contatti.',
    'about.heading': 'Chi sono',
    'about.bio': 'Biografia breve',
    'about.bioNote': 'In terza persona, per programmi e presentazioni.',
    'about.record': 'Il percorso',
    'about.experience': 'Percorso e formazione',
    'about.experienceNote': 'Titoli, ruoli, premi, competizioni e grant, metodi e lingue.',
    'about.network': 'Rete di collaborazioni',
    'about.networkNote': 'Co-autori, docenti e le istituzioni in cui lavorano.',
    'about.contact': 'Contatti',
    'station.about': 'Esplora',

    'footer.contact': 'Contatti',
    'footer.profiles': 'Profili',
    'footer.rights': 'Codice MIT, contenuti tutti i diritti riservati.',
    'footer.source': 'Sorgente',

    'projects.sectionResearch': 'Ricerca',
    'projects.sectionCompetitions': 'Competizioni e hackathon',
    'projects.sectionSoftware': 'Altro software',

    'publications.sectionPublished': 'Pubblicati',
    'publications.sectionReview': 'In revisione',
    'publications.sectionPreprints': 'Preprint',
    'publications.sectionTheses': 'Tesi',
    'publications.bibAll': 'Tutte le voci in BibTeX (.bib)',

    'blog.title': 'Notizie — Stefano Blando',
    'blog.description': 'Interventi, articoli, premi e workshop.',
    'blog.count': 'notizie',
    'blog.heading': 'Notizie',
    'blog.lede':
      'Interventi, articoli accettati, premi e workshop.',
    'blog.back': '← Tutte le notizie',
    'blog.filterAll': 'Tutte',
    'blog.filterConferences': 'Conferenze',
    'blog.filterWorkshops': 'Workshop',
    'blog.filterAwards': 'Premi',

    'experience.title': 'Percorso — Stefano Blando',
    'experience.description':
      'Percorso accademico, esperienza professionale, premi e finanziamenti, metodi e lingue.',
    'experience.heading': 'Percorso e formazione',
    'experience.lede':
      "Dottorato in Intelligenza Artificiale alla Scuola Superiore Sant'Anna e all'Università di Pisa, dopo statistica, finanza e filosofia a Tor Vergata e alla Sapienza. Qui c'è tutto il percorso: titoli, ruoli, i premi e i finanziamenti dietro al lavoro, e i metodi con cui è fatto.",
    'home.cv': 'CV (PDF)',
    'experience.cv': 'Scarica il CV (PDF)',
    'experience.education': 'Formazione',
    'experience.experience': 'Esperienza',
    'experience.awards': 'Premi, competizioni e finanziamenti',
    'experience.skills': 'Metodi e strumenti',
    'experience.languages': 'Lingue',
    'experience.collaboration': 'Collaborazioni',
    'experience.coauthors': 'coautori',
    'experience.institutions': 'istituzioni',
    'experience.explore': 'Esplora la rete →',
    'experience.present': 'oggi',
    'experience.outOf': 'su 5',

    'network.eyebrow': 'Rete di ricerca',
    'network.heading': "Coautori e rete del laboratorio L'EMbeDS",
    'network.intro':
      'Una vista radiale delle persone con cui il lavoro è fatto: coautori, supervisori di dottorato, colleghi di laboratorio e i temi che li collegano.',
    'network.all': 'Tutti',
    'network.faculty': 'Docenti',
    'network.postdoc': 'PostDoc e staff',
    'network.phd': 'Dottorandi',
    'network.searchPlaceholder': 'Cerca un collaboratore…',
    'network.searchLabel': 'Cerca un collaboratore',
    'network.pan': 'Trascina di lato per esplorare l’anello',
    'network.works': 'Lavori in coautoraggio',
    'network.close': 'Chiudi',
    'network.title': 'Rete di ricerca — Stefano Blando',
    'network.description':
      'Visualizzazione interattiva che collega coautori, supervisori di dottorato, colleghi di laboratorio e temi di ricerca.',

    'search.title': 'Cerca — Stefano Blando',
    'search.description': 'Cerca fra gli articoli, i progetti, i pilastri di ricerca e le notizie.',
    'search.kicker': 'Tutto quello che c’è qui',
    'search.heading': 'Cerca',
    'search.lede':
      'Articoli, progetti, pilastri di ricerca e notizie — testo completo, abstract compresi.',
    'search.placeholder': 'Cerca articoli, progetti, notizie…',
    'search.noscript': 'La ricerca ha bisogno di JavaScript. Senza, gli indici di',
    'search.noscriptEnd': 'elencano comunque tutto.',

    'notfound.title': 'Pagina non trovata — Stefano Blando',
    'notfound.description':
      'Questa pagina non esiste. La ricerca, le pubblicazioni, i progetti e le notizie sono tutti ancora qui.',
    'notfound.kicker': 'Errore 404',
    'notfound.headingA': 'Questa pagina',
    'notfound.headingB': 'non è qui',
    'notfound.lede':
      'L’indirizzo può essere sbagliato, oppure apparteneva alla versione precedente di questo sito. Tutto quello che segue è dove è sempre stato.',
  },
};

/** `t('nav.research')` for the given language. */
export function useTranslations(lang) {
  const dictionary = UI[lang] ?? UI[DEFAULT_LANG];
  return function t(key) {
    const value = dictionary[key];
    // A missing string is a bug, not a blank: say which one, loudly, at build.
    if (value === undefined) throw new Error(`missing translation: ${lang}.${key}`);
    return value;
  };
}
