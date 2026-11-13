const REPOSITORY_URL = 'https://github.com/vaadin/web-components';

const cell = (value) => String(value ?? '').replaceAll('|', '\\|');
const row = (cells) => `| ${cells.map(cell).join(' | ')} |`;
const table = (header, rows) => [row(header), row(header.map(() => '---')), ...rows.map(row)].join('\n');
const link = (text, url) => (url ? `[${text}](${url})` : text);

function describePlan(plan) {
  if (plan.error) {
    return `error: ${plan.error}`;
  }
  return plan.steps.includes('release')
    ? `release ${plan.version}: ${plan.reason}`
    : `${plan.reason}${plan.steps.length > 0 ? ` (${plan.steps.join(', ')})` : ''}`;
}

/** The overview of the branches as plain text, for the terminal. */
export function renderPlanText(plans) {
  const rows = plans.map((plan) => [plan.branch, plan.current ?? '', String(plan.commits.length), describePlan(plan)]);
  const header = ['Branch', 'Current', 'Commits', 'A run does'];
  const widths = header.map((title, index) => Math.max(title.length, ...rows.map((cells) => cells[index].length)));
  return [header, widths.map((width) => '-'.repeat(width)), ...rows]
    .map((cells) =>
      cells
        .map((text, index) => text.padEnd(widths[index]))
        .join('  ')
        .trimEnd(),
    )
    .join('\n');
}

/** The overview of the branches as Markdown, with the unreleased commits of each branch. */
export function renderPlan(plans) {
  const rows = plans.map((plan) => [plan.branch, plan.current, plan.commits.length, describePlan(plan)]);
  const commits = plans
    .filter((plan) => plan.commits.length > 0)
    .map((plan) => {
      const items = plan.commits.map(
        (commit) => `- ${link(commit.sha.slice(0, 7), `${REPOSITORY_URL}/commit/${commit.sha}`)} ${commit.subject}`,
      );
      return `<details><summary>${plan.branch}: ${plan.commits.length} unreleased commits</summary>\n\n${items.join('\n')}\n\n</details>`;
    });
  return [table(['Branch', 'Current', 'Unreleased commits', 'A run does'], rows), ...commits].join('\n\n');
}

/** The result of a run as Markdown: one table row per branch, then the steps of each branch. */
export function renderResults({ results, distTag }) {
  const rows = results.map((result) => [
    result.branch,
    result.version,
    `${result.status === 'failed' ? '❌' : '✅'} ${result.status}`,
    result.failedStep,
    result.detail,
  ]);
  const sections = [table(['Branch', 'Version', 'Result', 'Stopped at', 'Details'], rows)];
  for (const result of results.filter((candidate) => candidate.steps.length > 0)) {
    const steps = result.steps.map(
      (step) => `- ${step.failed ? '❌' : '✅'} ${step.name}: ${link(step.detail, step.url)}`,
    );
    sections.push(`### ${result.branch}: ${result.version ?? ''}\n\n${steps.join('\n')}`);
  }
  if (distTag) {
    sections.push(`### NPM latest dist-tag\n\n- ${distTag.failed ? '❌' : '✅'} ${link(distTag.detail, distTag.url)}`);
  }
  return sections.join('\n\n');
}
