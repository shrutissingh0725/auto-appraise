import { TEMPLATES } from '../data/seedData.js';

export function calcScore(sections, role) {
  const tpl = TEMPLATES[role] || [];
  let total = 0;
  tpl.forEach(sec => {
    const vals = sections[sec.id] || [];
    if (!vals.length) return;
    const filled = vals.filter(v => v !== undefined && v !== '');
    if (!filled.length) return;
    const avg = filled.reduce((a, b) => a + Number(b || 0), 0) / filled.length;
    total += (avg / 10) * sec.weight;
  });
  return Math.round(total);
}

export function getScoreColor(score) {
  if (score >= 75) return 'var(--green)';
  if (score >= 50) return 'var(--amber)';
  return 'var(--red)';
}

export function getScoreLabel(score) {
  if (score >= 85) return 'Outstanding';
  if (score >= 75) return 'Excellent';
  if (score >= 60) return 'Good';
  if (score >= 50) return 'Satisfactory';
  return 'Needs Improvement';
}
