// Portuguese is the source language and lives in index.html. English is applied on top
// of it at start-up, before the other modules read the page. Switching language reloads
// the page (fast, static) so every module starts in the chosen language.
const STORAGE_KEY = 'ff-lang';
const RETURN_KEY = 'ff-lang-return';

const STRINGS = {
  pt: {
    'js.carousel': 'carrossel',
    'js.explore': 'Conhecer {name}',
    'js.previous': 'Projeto anterior',
    'js.next': 'Próximo projeto',
    'js.show': 'Mostrar {name}',
    'js.pause': 'Pausar alternância automática',
    'js.resume': 'Retomar alternância automática',
    'js.position': '{name}, projeto {index} de {total}',
    'js.demo': 'Demonstração de {name}',
    'js.overview': 'Visão geral',
    'js.menuOpen': 'Abrir menu',
    'js.menuClose': 'Fechar menu',
    'js.usedIn': 'Usado em {projects}',
    'js.usedInLabel': '{skill}: usado em {projects}. Ver projetos',
    'js.and': ' e ',
    'js.copied': 'Copiado',
    'js.copiedStatus': 'E-mail copiado.',
  },
  en: {
    'js.carousel': 'carousel',
    'js.explore': 'Explore {name}',
    'js.previous': 'Previous project',
    'js.next': 'Next project',
    'js.show': 'Show {name}',
    'js.pause': 'Pause automatic rotation',
    'js.resume': 'Resume automatic rotation',
    'js.position': '{name}, project {index} of {total}',
    'js.demo': '{name} demo',
    'js.overview': 'Overview',
    'js.menuOpen': 'Open menu',
    'js.menuClose': 'Close menu',
    'js.usedIn': 'Used in {projects}',
    'js.usedInLabel': '{skill}: used in {projects}. See projects',
    'js.and': ' and ',
    'js.copied': 'Copied',
    'js.copiedStatus': 'E-mail copied.',

    'meta.title': 'Fernando Felippe | Developer',
    'meta.description': 'Portfolio of Fernando Felippe, a software developer focused on Artificial Intelligence engineering, LLMs, RAG, agents, APIs and data.',
    'meta.og': 'Software, data and artificial intelligence turned into real applications.',

    'a11y.skip': 'Skip to content',
    'a11y.home': 'Fernando Felippe — home',
    'a11y.mainNav': 'Main navigation',
    'a11y.mobileNav': 'Mobile navigation',
    'a11y.footerNav': 'Footer navigation',
    'a11y.language': 'Language',
    'a11y.scroll': 'Scroll to the About section',

    'nav.hero': 'Home',
    'nav.about': 'About',
    'nav.skills': 'Skills',
    'nav.projects': 'Projects',
    'nav.contact': 'Contact',

    'cv.view': 'View CV',
    'cv.title': 'CV',
    'cv.download': 'Download CV',
    'cv.close': 'Close CV',
    'cv.pages': 'CV pages',
    'cv.alt': 'Full CV of Fernando Felippe (in Portuguese), including the EuropaTrack and StudyFlow projects. The PDF contains selectable text and links.',

    'hero.eyebrow': 'ARTIFICIAL INTELLIGENCE • SOFTWARE ENGINEERING',
    'hero.role': 'Developer',
    'hero.stack': 'Python • LLMs • RAG • AI Agents • APIs • SQL',
    'hero.statement': 'Code that <strong>solves problems</strong>.<br>Intelligence that <strong>creates impact</strong>.',
    'hero.featured': 'My projects',
    'hero.cta': 'See all projects <span aria-hidden="true">→</span>',
    'hero.scroll': 'SCROLL',
    'hero.location': 'São José do Rio Preto area, São Paulo, Brazil',

    'about.eyebrow': 'ABOUT ME',
    'about.heading': 'Software as the foundation.<br>AI as the direction.',
    'about.intro': 'A software developer building a specialization in Artificial Intelligence engineering.',
    'about.p1': 'My background in software development lets me go beyond using AI models in isolation and turn these technologies into real applications, integrated with APIs, databases and other systems. I currently focus my studies and projects on Python, LLMs, RAG, AI Agents, APIs and SQL, building my specialization and gradually deepening my knowledge of Machine Learning and of deploying AI-based systems.',
    'about.availability': '<strong>I am looking for opportunities in software development and AI.</strong> I live in the São José do Rio Preto area, São Paulo, Brazil, and I am open to remote, on-site and hybrid roles.',
    'about.experience': 'WORK EXPERIENCE',
    'about.job': 'Technical Assistant',
    'about.jobText': 'SQL Server queries, data conversion between systems, and ERP and POS deployment and support.',
    'about.jobPeriod': 'May 2026 – present',
    'about.photo': 'Fernando Felippe, software developer',
    'about.ai': 'ARTIFICIAL INTELLIGENCE',
    'about.aiText': 'LLMs, RAG, agents and intelligent applications.',
    'about.dev': 'SOFTWARE DEVELOPMENT',
    'about.devText': 'APIs, Python, JavaScript/TypeScript and system architecture.',
    'about.data': 'DATA',
    'about.dataText': 'SQL, data modeling and data integration.',
    'about.education': 'EDUCATION',
    'about.course': 'Technology degree in Systems Analysis and Development',
    'about.courseStatus': '4 of 5 semesters completed · expected to finish in July 2027',

    'skills.eyebrow': 'SKILLS',
    'skills.heading': 'Technology organized into systems.',
    'skills.intro': 'Stack and focus areas for building applications that connect intelligence, software and data.',
    'skills.data': 'DATA',
    'skills.learning': 'studying',

    'projects.heading': 'Projects',
    'projects.github': 'View code on GitHub',
    'projects.caption': 'Screenshot with demo data.',
    'projects.how': 'How it works',
    'projects.challenge': 'Challenge',
    'projects.flow': 'Flow',
    'projects.decisions': 'Technical decisions',
    'projects.learned': 'What I learned',

    'europa.featured': 'Explore courses and scholarships in Europe and plan your application.',
    'europa.p1': 'A local application for finding courses and scholarships in Europe, following calls for applications and organizing applications and costs.',
    'europa.p2': 'I built a catalog with filters by country, institution and cycle, plus source monitoring and a planning dashboard.',
    'europa.alt': 'EuropaTrack home screen with navigation to explore courses, scholarships and planning',
    'europa.opening': 'Overview by destination',
    'europa.scene1': 'Explore institutions',
    'europa.scene2': 'Financial planning',
    'europa.challenge': 'Courses, scholarships and deadlines for studying in Europe are scattered across each institution’s pages, catalogs and PDFs, and they change throughout the application cycle.',
    'europa.s1': 'Official sources',
    'europa.s1d': 'pages, feeds, APIs and PDFs',
    'europa.s2': 'Scheduled collectors',
    'europa.s2d': 'discovery 6 h · monitoring 1 h · scholarships 24 h',
    'europa.s3': 'Local SQLite',
    'europa.s3d': 'history kept per edition',
    'europa.s4': 'FastAPI',
    'europa.s4d': 'rules and change review',
    'europa.s5': 'React interface',
    'europa.s5d': 'catalog, planning and finances',
    'europa.d1': 'Each course edition keeps its sources and history; critical changes go through review before they count.',
    'europa.d2': 'Scholarship requirements are assessed with evidence, showing which criteria were actually checked.',
    'europa.d3': 'Currency conversions use the Central Bank of Brazil PTAX rate, with date and source.',
    'europa.d4': 'Everything runs on 127.0.0.1: applications, documents and savings stay on the computer.',
    'europa.l1': 'Collecting web data on a schedule: running collectors, logging each source’s failures and keeping evidence of origin.',
    'europa.l2': 'Treating changes as data: versioning per edition and reviewing a critical change before it counts.',
    'europa.l3': 'Bringing FastAPI, React and SQLite together into a complete local application, from start-up to backup.',

    'study.featured': 'Organize your materials and study with flashcards, reviews and practice exams.',
    'study.p1': 'A local application for organizing study materials, practicing with flashcards and mock exams, and tracking focus sessions.',
    'study.p2': 'I implemented spaced repetition with FSRS, a floating Pomodoro timer and AI question generation from the student’s own materials, with references and review before approval.',
    'study.alt': 'StudyFlow dashboard with pending reviews, activity chart and study schedule',
    'study.opening': 'Study dashboard',
    'study.scene1': 'Materials library',
    'study.scene2': 'Practice with flashcards',
    'study.scene3': 'Reveal and rate the answer',
    'study.challenge': 'Turning materials from several subjects into reviews and practice exams takes time, and using AI on them must respect what is sent to an external service.',
    'study.s1': 'Material',
    'study.s1d': 'file or pasted text',
    'study.s2': 'Extraction and indexing',
    'study.s2d': 'sections in SQLite FTS5',
    'study.s3': 'Retrieval',
    'study.s3d': 'up to 12 excerpts from the selection',
    'study.s4': 'AI model',
    'study.s4d': 'Gemini or ChatGPT',
    'study.s5': 'Reviewed draft',
    'study.s5d': 'approved with a reference to the excerpt',
    'study.d1': 'Nothing is sent to the AI without confirmation, and only the excerpts needed, with limits per excerpt and message.',
    'study.d2': 'Multiple-choice questions are validated (distinct options, expected answer present) before use.',
    'study.d3': 'A persistent job queue: interrupted extractions return to the queue, while generations require a new request so external calls are not repeated.',
    'study.d4': 'Credentials live in the Windows Credential Manager; backups validate the restore and never carry keys.',
    'study.l1': 'Building an end-to-end RAG flow: extracting, indexing, retrieving excerpts and citing the source.',
    'study.l2': 'Treating an LLM’s output as a draft: validating its structure and reviewing it before use.',
    'study.l3': 'Controlling what goes to an external AI service and keeping credentials out of the code.',

    'contact.eyebrow': 'CONTACT',
    'contact.heading': 'Shall we build <span class="heading-accent">something intelligent?</span>',
    'contact.text': 'If there is a real problem, an idea or a system that can evolve with software and AI, let’s talk.',
    'contact.email': 'Send an e-mail',
    'contact.emailShort': 'E-mail',
    'contact.copy': 'Copy',

    'footer.role': 'Developer',
    'footer.rights': '© 2026 Fernando Felippe. All rights reserved.',

    'term.Agentes de IA': 'AI Agents',
    'term.Modelagem de dados': 'Data modeling',
    'term.Integração de dados': 'Data integration',
  },
};

export function getLanguage(documentRef = globalThis.document) {
  return documentRef?.documentElement?.dataset?.lang === 'en' ? 'en' : 'pt';
}

export function t(key, values = {}, documentRef = globalThis.document) {
  const language = getLanguage(documentRef);
  const template = STRINGS[language][key] ?? STRINGS.pt[key] ?? key;
  return template.replace(/\{(\w+)\}/g, (_, name) => String(values[name] ?? ''));
}

export function translateTerm(text, documentRef = globalThis.document) {
  return getLanguage(documentRef) === 'en' ? STRINGS.en['term.' + text] ?? text : text;
}

function setMeta(selector, value) {
  document.querySelector(selector)?.setAttribute('content', value);
}

export function applyTranslations() {
  const root = document.documentElement;
  const language = getLanguage();
  if (language === 'en') {
    const en = STRINGS.en;
    document.querySelectorAll('[data-i18n]').forEach((element) => {
      const value = en[element.dataset.i18n];
      if (value !== undefined) element.textContent = value;
    });
    document.querySelectorAll('[data-i18n-html]').forEach((element) => {
      const value = en[element.dataset.i18nHtml];
      if (value !== undefined) element.innerHTML = value;
    });
    document.querySelectorAll('[data-i18n-attr]').forEach((element) => {
      for (const pair of element.dataset.i18nAttr.split(';')) {
        const [attribute, key] = pair.split(':').map((part) => part.trim());
        if (attribute && en[key] !== undefined) element.setAttribute(attribute, en[key]);
      }
    });
    document.querySelectorAll('.skill-group li, .marquee-group span').forEach((item) => {
      item.dataset.term ??= item.textContent.trim();
      item.textContent = translateTerm(item.dataset.term);
    });
    document.title = en['meta.title'];
    setMeta('meta[name="description"]', en['meta.description']);
    setMeta('meta[property="og:title"]', en['meta.title']);
    setMeta('meta[property="og:description"]', en['meta.og']);
    setMeta('meta[property="og:locale"]', 'en_US');
    setMeta('meta[name="twitter:title"]', en['meta.title']);
    setMeta('meta[name="twitter:description"]', en['meta.og']);
  }
  root.lang = language === 'en' ? 'en' : 'pt-BR';

  document.querySelectorAll('[data-lang-switch]').forEach((button) => {
    const target = button.dataset.langSwitch;
    button.setAttribute('aria-pressed', String(target === language));
    button.addEventListener('click', () => {
      if (target === language) return;
      try {
        localStorage.setItem(STORAGE_KEY, target);
        sessionStorage.setItem(RETURN_KEY, String(Math.round(scrollY)));
      } catch { /* storage may be unavailable; the URL still carries the choice */ }
      const url = new URL(location.href);
      if (target === 'en') url.searchParams.set('lang', 'en');
      else url.searchParams.delete('lang');
      location.href = url.toString();
    });
  });

  // Back from a language switch: keep the reader where they were.
  try {
    const saved = sessionStorage.getItem(RETURN_KEY);
    if (saved !== null) {
      sessionStorage.removeItem(RETURN_KEY);
      requestAnimationFrame(() => scrollTo({ top: Number(saved) || 0, behavior: 'instant' }));
    }
  } catch { /* ignore */ }
  root.classList.remove('i18n-pending');
}
