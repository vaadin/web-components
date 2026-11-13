import { describeEntry, getSteps } from './plan.js';

const STATUS_ICONS = { done: '✅', skipped: '➖', failed: '❌' };
const RESULT_ICONS = { released: '✅', continued: '✅', failed: '❌', skipped: '➖' };

/** Renders rows as a Markdown table. Pipes in cells are escaped. */
export function markdownTable(header, rows) {
  const line = (cells) => `| ${cells.map((cell) => String(cell ?? '').replaceAll('|', '\\|')).join(' | ')} |`;
  return [line(header), line(header.map(() => '---')), ...rows.map(line)].join('\n');
}

/** Renders rows as a plain-text table with aligned columns, for the terminal. */
export function textTable(header, rows) {
  const all = [header, ...rows].map((cells) => cells.map((cell) => String(cell ?? '')));
  const widths = header.map((_, index) => Math.max(...all.map((cells) => cells[index].length)));
  const line = (cells) =>
    cells
      .map((cell, index) => cell.padEnd(widths[index]))
      .join('  ')
      .trimEnd();
  return [line(all[0]), line(widths.map((width) => '-'.repeat(width))), ...all.slice(1).map(line)].join('\n');
}

const PLAN_HEADER = ['Branch', 'State', 'Current', 'Next', 'Unreleased commits', 'Ready'];

function planRows(plan) {
  return plan.map((entry) => [
    entry.branch,
    entry.state,
    entry.current ?? entry.lernaVersion ?? '',
    entry.state === 'candidate' ? entry.next : '',
    entry.commits.length > 0 ? `${entry.commits.length} (${entry.shippedCommits} shipped)` : '0',
    entry.state === 'candidate' && entry.readiness.ready ? 'yes' : describeEntry(entry),
  ]);
}

/** The overview of all branches, as plain text or Markdown. */
export function renderPlan(plan, { markdown = false } = {}) {
  return markdown ? markdownTable(PLAN_HEADER, planRows(plan)) : textTable(PLAN_HEADER, planRows(plan));
}

/** The list of what a run does, for the dry-run. */
export function renderSelection({ selected, skipped }) {
  const lines = selected.map(
    (entry) =>
      `- ${entry.branch}: ${entry.action} ${entry.version} (${getSteps(entry).join(' → ')}), ${entry.commits.length} unreleased commits`,
  );
  lines.push(...skipped.map(({ branch, reason }) => `- ${branch}: skipped, ${reason}`));
  return lines.length > 0 ? lines.join('\n') : '- nothing to release';
}

const link = (text, url) => (url ? `[${text}](${url})` : text);

/** The result of a run as Markdown: one table row per branch, then the steps of each branch. */
export function renderResults({ results, distTag }, skipped = []) {
  const rows = [
    ...results.map((result) => [
      result.branch,
      result.version ?? '',
      `${RESULT_ICONS[result.status]} ${result.status}`,
      result.failedStep ?? '',
      result.detail ?? '',
    ]),
    ...skipped.map(({ branch, reason }) => [branch, '', `${RESULT_ICONS.skipped} skipped`, '', reason]),
  ];
  const sections = [markdownTable(['Branch', 'Version', 'Result', 'Stopped at', 'Details'], rows)];

  for (const result of results.filter((candidate) => candidate.steps.length > 0)) {
    const steps = result.steps.map(
      (step) => `- ${STATUS_ICONS[step.status]} ${step.name}: ${link(step.detail ?? step.status, step.url)}`,
    );
    sections.push(`### ${result.branch}: ${result.version}\n\n${steps.join('\n')}`);
  }

  sections.push(`### NPM latest dist-tag\n\n- ${STATUS_ICONS[distTag.status]} ${link(distTag.detail, distTag.url)}`);
  return sections.join('\n\n');
}
