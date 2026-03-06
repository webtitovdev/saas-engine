#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const STATE_FILE = path.join(__dirname, '.claude', 'state', 'project-state.json');

if (!fs.existsSync(STATE_FILE)) {
  console.log('\n  \x1b[31m✗ No project-state.json found. Are you in a saas-engine project?\x1b[0m\n');
  process.exit(1);
}

const state = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
const projectName = state.project_name || 'unknown';

// Step display order
const STEPS = [
  'research-idea',
  'build-idea',
  'build-product',
  'build-marketing',
  'build-design',
  'build-architecture',
  'plan-development',
  'dev'
];

const STEP_CHAIN = STEPS.reduce((acc, step, i) => {
  if (i > 0) acc[step] = STEPS[i - 1];
  return acc;
}, {});

function getStatus(stepName) {
  return (state.steps[stepName] || {}).status || 'not_started';
}

function getPrevNonSkipped(stepName) {
  const prev = STEP_CHAIN[stepName];
  if (!prev) return null;
  if (getStatus(prev) === 'skipped') return getPrevNonSkipped(prev);
  return prev;
}

function resolveDisplay(stepName) {
  const status = getStatus(stepName);
  if (status === 'skipped') return 'skipped';
  const prev = getPrevNonSkipped(stepName);
  if (status === 'not_started' && prev && getStatus(prev) !== 'approved' && getStatus(prev) !== 'skipped') {
    return 'locked';
  }
  return status;
}

const ICONS = {
  approved: '\x1b[32m✓\x1b[0m',
  completed: '\x1b[33m●\x1b[0m',
  in_progress: '\x1b[36m▸\x1b[0m',
  not_started: '\x1b[37m○\x1b[0m',
  locked: '\x1b[90m✗\x1b[0m',
  skipped: '\x1b[90m⊘\x1b[0m'
};

const COLORS = {
  approved: '\x1b[32m',
  completed: '\x1b[33m',
  in_progress: '\x1b[36m',
  not_started: '\x1b[37m',
  locked: '\x1b[90m',
  skipped: '\x1b[90m'
};

const R = '\x1b[0m';
const BOLD = '\x1b[1m';
const CYAN = '\x1b[36m';
const GRAY = '\x1b[90m';
const GREEN = '\x1b[32m';
const YELLOW = '\x1b[33m';

// Count documents by status
const docs = state.documents || {};
const docEntries = Object.values(docs);
const total = docEntries.length;
const count = (s) => docEntries.filter(d => d.status === s).length;
const approved = count('approved');
const reviewed = count('reviewed');
const draft = count('draft');
const needsUpdate = count('needs_update');
const empty = count('empty');

// Dev progress
let devProgress = '';
if (getStatus('dev') === 'in_progress' || getStatus('dev') === 'completed') {
  const planPath = path.join(__dirname, '.claude', 'state', 'development-plan.md');
  if (fs.existsSync(planPath)) {
    const plan = fs.readFileSync(planPath, 'utf8');

    // Parse phases from the plan
    const PHASE_NAMES = [
      'Setup & Infrastructure',
      'Database',
      'Backend',
      'Frontend',
      'Content & Polish',
      'Integration & Launch'
    ];

    const phases = [];
    for (const phaseName of PHASE_NAMES) {
      const phaseRegex = new RegExp(`## Phase \\d+: ${phaseName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[\\s\\S]*?(?=## Phase \\d|## Feature|$)`);
      const match = plan.match(phaseRegex);
      if (match) {
        const section = match[0];
        const taskRows = section.match(/^\|[^|]*\|[^|]*\|[^|]*\|[^|]*\|[^|]*\|[^|]*\|[^|]*\|$/gm) || [];
        const dataRows = taskRows.filter(r => !r.includes('---') && !r.includes('Category'));
        const doneInPhase = dataRows.filter(r => /\bdone\b/i.test(r)).length;
        phases.push({ name: phaseName, done: doneInPhase, total: dataRows.length });
      }
    }

    // Also count feature tasks
    const featureSections = plan.match(/## Feature:[\s\S]*?(?=## Phase \d|## Feature:|$)/g) || [];
    let featureDone = 0, featureTotal = 0;
    for (const section of featureSections) {
      const taskRows = section.match(/^\|[^|]*\|[^|]*\|[^|]*\|[^|]*\|[^|]*\|[^|]*\|[^|]*\|$/gm) || [];
      const dataRows = taskRows.filter(r => !r.includes('---') && !r.includes('Category'));
      featureDone += dataRows.filter(r => /\bdone\b/i.test(r)).length;
      featureTotal += dataRows.length;
    }

    const totalDone = phases.reduce((s, p) => s + p.done, 0) + featureDone;
    const totalTasks = phases.reduce((s, p) => s + p.total, 0) + featureTotal;

    if (totalTasks > 0) {
      const pct = Math.round((totalDone / totalTasks) * 100);
      const filled = Math.round(pct / 5);
      const bar = '━'.repeat(filled) + '─'.repeat(20 - filled);
      devProgress = `\n  ${GRAY}Dev progress:${R} ${bar} ${pct}% (${totalDone}/${totalTasks} tasks)\n`;

      // Phase breakdown
      const PHASE_ICONS = { done: `${GREEN}✓${R}`, partial: `${YELLOW}●${R}`, none: `${GRAY}✗${R}` };
      for (const p of phases) {
        const icon = p.done === p.total ? PHASE_ICONS.done : p.done > 0 ? PHASE_ICONS.partial : PHASE_ICONS.none;
        const phasePct = p.total > 0 ? Math.round((p.done / p.total) * 100) : 0;
        const pFilled = Math.round(phasePct / 10);
        const pBar = '━'.repeat(pFilled) + '─'.repeat(10 - pFilled);
        devProgress += `  ${icon} ${p.name.padEnd(22)} ${String(p.done).padStart(2)}/${String(p.total).padEnd(2)}  ${pBar} ${phasePct}%\n`;
      }

      if (featureTotal > 0) {
        const fIcon = featureDone === featureTotal ? PHASE_ICONS.done : featureDone > 0 ? PHASE_ICONS.partial : PHASE_ICONS.none;
        const fPct = Math.round((featureDone / featureTotal) * 100);
        const fFilled = Math.round(fPct / 10);
        const fBar = '━'.repeat(fFilled) + '─'.repeat(10 - fFilled);
        devProgress += `  ${fIcon} ${'Features'.padEnd(22)} ${String(featureDone).padStart(2)}/${String(featureTotal).padEnd(2)}  ${fBar} ${fPct}%\n`;
      }
    }
  }
}

// Find next step
function findNext() {
  for (const step of STEPS) {
    const s = getStatus(step);
    if (s === 'skipped') continue;
    if (s === 'completed') return `claude → /review ${step} then /approve`;
    if (s === 'in_progress') return `claude → /${step} (in progress)`;
    if (s === 'not_started') {
      const prev = getPrevNonSkipped(step);
      const prevStatus = prev ? getStatus(prev) : 'approved';
      if (prevStatus === 'approved' || prevStatus === 'skipped') {
        if (step === 'research-idea') return 'claude → /research-idea "Your idea"';
        return `claude → /${step}`;
      }
    }
  }
  return 'All steps completed. Use /log, /maintain, /add-feature, /feature.';
}

// Print
console.log('');
const mode = state.mode || 'full';
const modeLabel = mode === 'solo' ? ' (solo mode)' : '';
const engineVersion = state.engine_version || '0.1.0';
console.log(`  ${BOLD}${CYAN}◆ ${projectName} — SaaS Engine${R} ${GRAY}v${engineVersion}${modeLabel}${R}`);
console.log(`  ${GRAY}─────────────────────────────────────────${R}`);
console.log('');

const PAD = 20;
for (const step of STEPS) {
  const display = resolveDisplay(step);
  const icon = ICONS[display] || ICONS.not_started;
  const color = COLORS[display] || COLORS.not_started;
  const label = step.padEnd(PAD);
  console.log(`  ${icon} ${color}${label}${display}${R}`);
}

console.log('');
console.log(`  ${GRAY}─────────────────────────────────────────${R}`);

// Document status line
let docParts = `${GREEN}${approved}${R} approved`;
if (reviewed > 0) docParts += ` / ${YELLOW}${reviewed}${R} reviewed`;
docParts += ` / ${CYAN}${draft}${R} draft`;
if (needsUpdate > 0) docParts += ` / ${YELLOW}${needsUpdate}${R} needs_update`;
docParts += ` / ${GRAY}${empty}${R} empty / ${total} total`;

console.log(`  Documents: ${docParts}`);
if (needsUpdate > 0) {
  console.log(`  ${YELLOW}⚠  ${needsUpdate} document(s) need updating (upstream changed)${R}`);
}
console.log(devProgress);
console.log('');
console.log(`  ${BOLD}Next:${R} ${findNext()}`);
console.log('');
