import { t } from './i18n.js?v=23d91e34a0ed';

const HIGHLIGHT_MS = 2600;

// Skills used in a published project become buttons that point to that project.
// Skills without a project stay as plain labels: no proof is implied where there is none.
export function initSkillLinks(documentRef = globalThis.document) {
  const projects = [...(documentRef?.querySelectorAll?.('#projects .project-card[data-skills]') ?? [])];
  if (!projects.length) return;
  const usage = new Map();
  for (const project of projects) {
    const name = project.querySelector('h3')?.textContent.trim() ?? project.id;
    for (const skill of project.dataset.skills.split('|')) {
      if (!usage.has(skill)) usage.set(skill, []);
      usage.get(skill).push({ project, name });
    }
  }

  let timer;
  const highlight = (matches) => {
    clearTimeout(timer);
    for (const project of projects) {
      const matched = matches.some((match) => match.project === project);
      project.classList.toggle('is-skill-match', matched);
      project.classList.toggle('is-skill-dimmed', !matched);
    }
    timer = setTimeout(() => projects.forEach((project) => project.classList.remove('is-skill-match', 'is-skill-dimmed')), HIGHLIGHT_MS);
  };

  documentRef.querySelectorAll('.skill-group li').forEach((item) => {
    const term = item.dataset.term ?? item.textContent.trim();
    const matches = usage.get(term);
    if (!matches) return;
    const label = item.textContent.trim();
    const names = matches.map((match) => match.name).join(t('js.and'));
    const button = documentRef.createElement('button');
    button.type = 'button';
    button.className = 'skill-chip';
    button.textContent = label;
    button.setAttribute('aria-label', t('js.usedInLabel', { skill: label, projects: names }));
    item.dataset.used = t('js.usedIn', { projects: matches.map((match) => match.name).join(' · ') });
    item.classList.add('has-project');
    item.replaceChildren(button);
    button.addEventListener('click', () => {
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const first = matches[0].project;
      first.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
      highlight(matches);
    });
  });
}
