#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const PACKAGE = require('../package.json');
const CURRENT_VERSION = PACKAGE.version;

// ---------------------------------------------------------------------------
// File classification
// ---------------------------------------------------------------------------

const FRAMEWORK_DIRS = [
  '.claude/agents',
  '.claude/commands',
  '.claude/skills',
];

const FRAMEWORK_FILES = [
  '.claude/hooks.json',
  '.claude/mcp.json',
  'CLAUDE.md',
  'status.js',
];

const PROTECTED_PATHS = [
  '.claude/state',
  '.claude/backups',
  '.git',
  'node_modules',
  'research',
  'src',
  'exports',
  'package.json',
  'package-lock.json',
];

const BINARY_EXT = new Set([
  '.png', '.jpg', '.jpeg', '.gif', '.webp', '.ico', '.svg',
  '.woff', '.woff2', '.ttf', '.eot', '.otf',
  '.zip', '.tar', '.gz', '.br',
  '.pdf', '.mp4', '.webm', '.mp3', '.ogg',
  '.wasm', '.node',
]);

// Map doc paths to the step that produces them
const PHASE_TO_STEP = {
  1: 'build-idea',
  2: 'build-idea',
  3: 'build-product',
  4: 'build-marketing',
  5: 'build-design',
  6: 'build-architecture',
  7: null, // post-launch, no producing step
  8: null,
  9: null,
};

// ---------------------------------------------------------------------------
// Version-specific migrations
//
// Each key is a version. The migration runs when upgrading FROM any version
// older than the key TO the key or newer. Migrations run in semver order.
//
// Signature: function(state, warnings) → state
//   - `state` is the already deep-merged state
//   - `warnings` is an array to push warning strings into
//   - Must return the modified state
// ---------------------------------------------------------------------------

const MIGRATIONS = {
  // Example for future use:
  //
  // '0.2.0': function(state, warnings) {
  //   // Custom logic for breaking changes in 0.2.0
  //   // e.g., rename a document, restructure a field, etc.
  //   return state;
  // },
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function isBinary(filePath) {
  return BINARY_EXT.has(path.extname(filePath).toLowerCase());
}

function normalize(p) {
  return p.replace(/\\/g, '/');
}

function isFrameworkManaged(relativePath) {
  const p = normalize(relativePath);
  if (FRAMEWORK_FILES.includes(p)) return true;
  return FRAMEWORK_DIRS.some(d => p === d || p.startsWith(d + '/'));
}

function isDocTemplate(relativePath) {
  return normalize(relativePath).startsWith('docs/');
}

function listFiles(dir, base) {
  base = base || dir;
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...listFiles(full, base));
    } else {
      results.push(normalize(path.relative(base, full)));
    }
  }
  return results;
}

function copyFile(src, dest, replacements) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  if (isBinary(src)) {
    fs.copyFileSync(src, dest);
  } else {
    let content = fs.readFileSync(src, 'utf8');
    for (const [key, value] of Object.entries(replacements)) {
      content = content.split(key).join(value);
    }
    fs.writeFileSync(dest, content, 'utf8');
  }
}

/**
 * Deep merge: template fills gaps, user values always win.
 * - If a key exists only in template -> add it.
 * - If both are plain objects -> recurse.
 * - Otherwise keep the user value.
 */
function deepMerge(template, user) {
  const result = { ...user };
  for (const [key, value] of Object.entries(template)) {
    if (!(key in result)) {
      result[key] = value;
    } else if (
      typeof value === 'object' && value !== null && !Array.isArray(value) &&
      typeof result[key] === 'object' && result[key] !== null && !Array.isArray(result[key])
    ) {
      result[key] = deepMerge(value, result[key]);
    }
  }
  return result;
}

function mergeGitignore(templatePath, projectPath) {
  if (!fs.existsSync(projectPath)) {
    fs.copyFileSync(templatePath, projectPath);
    return 'created';
  }
  const templateLines = fs.readFileSync(templatePath, 'utf8').split('\n');
  const userContent = fs.readFileSync(projectPath, 'utf8');
  const userSet = new Set(userContent.split('\n'));
  const newLines = templateLines.filter(l => !userSet.has(l) && l.trim() !== '');
  if (newLines.length === 0) return 0;
  fs.writeFileSync(
    projectPath,
    userContent.trimEnd() + '\n\n# Added by SaaS Engine update\n' + newLines.join('\n') + '\n',
    'utf8',
  );
  return newLines.length;
}

function removeFileAndCleanDirs(filePath, stopAt) {
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  let dir = path.dirname(filePath);
  while (dir !== stopAt && dir !== path.dirname(dir)) {
    try {
      const entries = fs.readdirSync(dir);
      if (entries.length === 0) { fs.rmdirSync(dir); } else { break; }
    } catch { break; }
    dir = path.dirname(dir);
  }
}

/** Compare two semver strings. Returns -1, 0, or 1. */
function compareSemver(a, b) {
  const pa = a.split('.').map(Number);
  const pb = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) {
    const va = pa[i] || 0;
    const vb = pb[i] || 0;
    if (va < vb) return -1;
    if (va > vb) return 1;
  }
  return 0;
}

// ---------------------------------------------------------------------------
// Smart state migration
// ---------------------------------------------------------------------------

/** Status values that mean "this step is done" */
const DONE_STATUSES = new Set(['approved', 'skipped', 'completed']);
const PAST_STATUSES = new Set(['approved', 'skipped']);

/**
 * Extract phase number from a document path.
 * e.g. "docs/phase-3-product/prd.md" → 3
 */
function phaseFromPath(docPath) {
  const match = (docPath || '').match(/phase-(\d+)/);
  return match ? parseInt(match[1], 10) : null;
}

/**
 * Smart step migration.
 *
 * For each NEW step in the template that doesn't exist in user state:
 * 1. If all steps before it are approved/skipped AND all steps after it
 *    have not started → this is the natural next step (not_started).
 * 2. If all steps before it are approved/skipped AND at least one step
 *    after it is in_progress/completed/approved → the user is past this
 *    point → auto-skip.
 * 3. If steps before it are not done → the user hasn't reached this area
 *    → not_started (will be naturally locked).
 *
 * After processing, recalculates current_step.
 *
 * @param {object} state - The deep-merged state (template defaults already applied)
 * @param {object} templateState - The raw template state (new version)
 * @param {Set<string>} originalUserSteps - Step keys that existed in user state BEFORE merge
 * @param {Array} warnings - Array to push warning objects into
 */
function migrateSteps(state, templateState, originalUserSteps, warnings) {
  const newOrder = Object.keys(templateState.steps);

  for (let i = 0; i < newOrder.length; i++) {
    const step = newOrder[i];

    // Step existed in user's original state — keep user's status
    if (originalUserSteps.has(step)) continue;

    // NEW step — determine correct status
    const prevStep = i > 0 ? newOrder[i - 1] : null;
    const prevStatus = prevStep && state.steps[prevStep]
      ? state.steps[prevStep].status
      : 'approved'; // no predecessor = treat as done

    const isPrevDone = PAST_STATUSES.has(prevStatus);

    // Check if any step AFTER this one has been started
    let anyNextStarted = false;
    for (let j = i + 1; j < newOrder.length; j++) {
      const ns = newOrder[j];
      const nsStatus = state.steps[ns] ? state.steps[ns].status : 'not_started';
      if (nsStatus !== 'not_started') {
        anyNextStarted = true;
        break;
      }
    }

    if (isPrevDone && anyNextStarted) {
      // Case 2: user is past this step → auto-skip
      state.steps[step] = {
        status: 'skipped',
        started_at: null,
        completed_at: null,
        approved_at: null,
        auto_skipped_by: `engine-update-to-v${CURRENT_VERSION}`,
      };
      warnings.push({
        type: 'step-auto-skipped',
        step: step,
        message: `Step "${step}" auto-skipped (project already past this point). Run /reset ${step} to activate it.`,
      });
    } else if (isPrevDone && !anyNextStarted) {
      // Case 1: natural next step
      state.steps[step] = {
        status: 'not_started',
        started_at: null,
        completed_at: null,
        approved_at: null,
      };
      warnings.push({
        type: 'step-added-next',
        step: step,
        message: `Step "${step}" added as the next step to run.`,
      });
    } else {
      // Case 3: user hasn't reached here yet
      state.steps[step] = {
        status: 'not_started',
        started_at: null,
        completed_at: null,
        approved_at: null,
      };
      warnings.push({
        type: 'step-added',
        step: step,
        message: `Step "${step}" added (not yet unlocked).`,
      });
    }
  }

  // Recalculate current_step based on new pipeline order
  state.current_step = recalculateCurrentStep(state, newOrder);

  return state;
}

/**
 * Walk the pipeline in order and find the correct current_step.
 *
 * Priority:
 * 1. First step that is in_progress → current
 * 2. First step that is completed (waiting for review) → current
 * 3. First not_started step whose predecessor is approved/skipped → current
 * 4. Last step in the pipeline (all done)
 */
function recalculateCurrentStep(state, stepOrder) {
  // 1. in_progress has highest priority
  for (const step of stepOrder) {
    if ((state.steps[step] || {}).status === 'in_progress') return step;
  }

  // 2. completed = waiting for /review → /approve
  for (const step of stepOrder) {
    if ((state.steps[step] || {}).status === 'completed') return step;
  }

  // 3. First unlocked not_started
  for (let i = 0; i < stepOrder.length; i++) {
    const step = stepOrder[i];
    const status = (state.steps[step] || {}).status || 'not_started';
    if (status !== 'not_started') continue;

    const prev = i > 0 ? stepOrder[i - 1] : null;
    const prevStatus = prev ? (state.steps[prev] || {}).status : 'approved';
    if (PAST_STATUSES.has(prevStatus)) return step;
  }

  // 4. All done
  return stepOrder[stepOrder.length - 1];
}

/**
 * Smart document migration.
 *
 * After deep merge added new documents, check if any new document belongs
 * to a step that's already approved/completed. If so, warn the user.
 */
function migrateDocs(state, newDocKeys, warnings) {
  for (const docKey of newDocKeys) {
    const doc = state.documents[docKey];
    if (!doc) continue;

    const phase = phaseFromPath(doc.path);
    if (phase === null) continue; // research files, development-plan, etc.

    const producingStep = PHASE_TO_STEP[phase];
    if (!producingStep) continue; // post-launch docs, no auto-producing step

    const stepStatus = state.steps[producingStep]
      ? state.steps[producingStep].status
      : 'not_started';

    if (PAST_STATUSES.has(stepStatus)) {
      warnings.push({
        type: 'doc-in-approved-step',
        doc: docKey,
        step: producingStep,
        message: `Document "${docKey}" added to already-approved step "${producingStep}". Fill it with /update ${docKey}.`,
      });
    }
  }
  return state;
}

/**
 * Run version-specific migrations.
 *
 * Finds all entries in MIGRATIONS where version > fromVersion
 * and version <= toVersion, runs them in semver order.
 */
function runVersionMigrations(state, fromVersion, toVersion, warnings) {
  const applicable = Object.keys(MIGRATIONS)
    .filter(v => compareSemver(v, fromVersion) > 0 && compareSemver(v, toVersion) <= 0)
    .sort(compareSemver);

  for (const version of applicable) {
    warnings.push({
      type: 'migration',
      message: `Running migration for v${version}...`,
    });
    state = MIGRATIONS[version](state, warnings);
  }

  return state;
}

// ---------------------------------------------------------------------------
// Main update logic
// ---------------------------------------------------------------------------

function update(options) {
  options = options || {};
  const dryRun = !!options.dryRun;
  const force  = !!options.force;

  const projectDir  = process.cwd();
  const statePath   = path.join(projectDir, '.claude', 'state', 'project-state.json');
  const templateDir = path.join(__dirname, '..', 'template');

  // --- 1. Verify project ---------------------------------------------------

  if (!fs.existsSync(statePath)) {
    console.error('\n  \x1b[31m✗ Not a SaaS Engine project\x1b[0m');
    console.error('    No .claude/state/project-state.json found.');
    console.error('    Run this command from the root of a SaaS Engine project.\n');
    process.exit(1);
  }

  const state = JSON.parse(fs.readFileSync(statePath, 'utf8'));
  const projectVersion = state.engine_version || '0.1.0';
  const projectName = state.project_name || path.basename(projectDir);
  const createdAt = state.created_at || new Date().toISOString().split('T')[0];

  if (projectVersion === CURRENT_VERSION && !force) {
    console.log(`\n  \x1b[36m◆\x1b[0m Already at v${CURRENT_VERSION}. Nothing to update.\n`);
    process.exit(0);
  }

  // --- 2. Analyze changes --------------------------------------------------

  const templateFiles = listFiles(templateDir);
  const projectFiles  = listFiles(projectDir);

  const frameworkTemplate = templateFiles.filter(f => isFrameworkManaged(f));
  const frameworkProject  = projectFiles.filter(f => isFrameworkManaged(f));
  const frameworkSet      = new Set(frameworkTemplate);

  const toUpdate = [];
  const toAdd    = [];
  const toRemove = [];

  for (const f of frameworkTemplate) {
    if (fs.existsSync(path.join(projectDir, f))) {
      toUpdate.push(f);
    } else {
      toAdd.push(f);
    }
  }
  for (const f of frameworkProject) {
    if (!frameworkSet.has(f)) toRemove.push(f);
  }

  const docTemplates = templateFiles.filter(f => isDocTemplate(f));
  const newDocTemplates = docTemplates.filter(f => !fs.existsSync(path.join(projectDir, f)));

  // Parse template state for migration preview
  const rawTemplateState = fs.readFileSync(
    path.join(templateDir, '.claude', 'state', 'project-state.json'), 'utf8',
  );
  const templateState = JSON.parse(
    rawTemplateState
      .split('{{PROJECT_NAME}}').join(projectName)
      .split('{{CREATED_AT}}').join(createdAt),
  );

  const newDocs  = Object.keys(templateState.documents || {}).filter(k => !(k in (state.documents || {})));
  const newSteps = Object.keys(templateState.steps || {}).filter(k => !(k in (state.steps || {})));

  // Preview migration decisions
  const originalUserSteps = new Set(Object.keys(state.steps || {}));
  const originalUserDocs  = new Set(Object.keys(state.documents || {}));
  const previewWarnings = [];
  const previewState = JSON.parse(JSON.stringify(state)); // deep clone
  const previewMerged = deepMerge(templateState, previewState);
  if (newSteps.length > 0) {
    migrateSteps(previewMerged, templateState, originalUserSteps, previewWarnings);
  }
  if (newDocs.length > 0) {
    migrateDocs(previewMerged, newDocs, previewWarnings);
  }
  runVersionMigrations(previewMerged, projectVersion, CURRENT_VERSION, previewWarnings);

  // --- 3. Report -----------------------------------------------------------

  const GRAY = '\x1b[90m';
  const GREEN = '\x1b[32m';
  const YELLOW = '\x1b[33m';
  const CYAN = '\x1b[36m';
  const RED = '\x1b[31m';
  const R = '\x1b[0m';

  console.log(`\n  ${CYAN}◆ SaaS Engine Update${dryRun ? ' (dry run)' : ''}${R}`);
  console.log(`  ${GRAY}─────────────────────────────────────────${R}`);
  console.log(`  Project:  ${projectName}`);
  console.log(`  From:     v${projectVersion}`);
  console.log(`  To:       v${CURRENT_VERSION}`);
  console.log();
  console.log(`  Framework files to update:  ${toUpdate.length}`);
  console.log(`  Framework files to add:     ${toAdd.length}`);
  console.log(`  Framework files to remove:  ${toRemove.length}`);
  console.log(`  New doc templates:          ${newDocTemplates.length}`);
  console.log(`  New documents in state:     ${newDocs.length}`);
  console.log(`  New steps in state:         ${newSteps.length}`);

  // Show migration decisions
  if (previewWarnings.length > 0) {
    console.log();
    console.log(`  ${CYAN}Migration decisions:${R}`);
    for (const w of previewWarnings) {
      if (w.type === 'step-auto-skipped') {
        console.log(`    ${YELLOW}⊘${R} ${w.message}`);
      } else if (w.type === 'step-added-next') {
        console.log(`    ${GREEN}→${R} ${w.message}`);
      } else if (w.type === 'step-added') {
        console.log(`    ${GRAY}+${R} ${w.message}`);
      } else if (w.type === 'doc-in-approved-step') {
        console.log(`    ${YELLOW}⚠${R} ${w.message}`);
      } else if (w.type === 'migration') {
        console.log(`    ${CYAN}↻${R} ${w.message}`);
      } else {
        console.log(`    ${GRAY}•${R} ${w.message}`);
      }
    }
  }
  console.log();

  if (dryRun) {
    if (toAdd.length > 0) {
      console.log(`  ${GREEN}New framework files:${R}`);
      toAdd.forEach(f => console.log(`    + ${f}`));
      console.log();
    }
    if (toRemove.length > 0) {
      console.log(`  ${YELLOW}Removed framework files (will be backed up):${R}`);
      toRemove.forEach(f => console.log(`    - ${f}`));
      console.log();
    }
    if (newDocTemplates.length > 0) {
      console.log(`  ${GREEN}New doc templates:${R}`);
      newDocTemplates.forEach(f => console.log(`    + ${f}`));
      console.log();
    }
    console.log('  Run without --dry-run to apply.\n');
    return;
  }

  // --- 4. Create backup ----------------------------------------------------

  const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const backupDir = path.join(projectDir, '.claude', 'backups', `v${projectVersion}-${ts}`);
  fs.mkdirSync(backupDir, { recursive: true });

  const filesToBackup = [...toUpdate, ...toRemove];
  for (const f of filesToBackup) {
    const src  = path.join(projectDir, f);
    const dest = path.join(backupDir, f);
    if (fs.existsSync(src)) {
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.copyFileSync(src, dest);
    }
  }
  fs.mkdirSync(path.join(backupDir, '.claude', 'state'), { recursive: true });
  fs.copyFileSync(statePath, path.join(backupDir, '.claude', 'state', 'project-state.json'));

  const backupRel = normalize(path.relative(projectDir, backupDir));
  console.log(`  Backup: ${backupRel}/`);

  // --- 5. Template replacements --------------------------------------------

  const replacements = {
    '{{PROJECT_NAME}}': projectName,
    '{{CREATED_AT}}': createdAt,
  };

  // --- 6. Copy framework files ---------------------------------------------

  for (const f of [...toUpdate, ...toAdd]) {
    copyFile(path.join(templateDir, f), path.join(projectDir, f), replacements);
  }

  // --- 7. Remove obsolete framework files ----------------------------------

  for (const f of toRemove) {
    removeFileAndCleanDirs(path.join(projectDir, f), projectDir);
  }

  // --- 8. Add new doc templates --------------------------------------------

  for (const f of newDocTemplates) {
    copyFile(path.join(templateDir, f), path.join(projectDir, f), replacements);
  }

  // --- 9. Merge .gitignore -------------------------------------------------

  const gitignoreAdded = mergeGitignore(
    path.join(templateDir, '.gitignore'),
    path.join(projectDir, '.gitignore'),
  );

  // --- 10. Smart state migration -------------------------------------------

  // 10a. Deep merge (adds new fields, new documents, new steps with defaults)
  const migratedState = deepMerge(templateState, state);

  // 10b. Smart step migration (auto-skip / reorder / recalculate current_step)
  const migrationWarnings = [];
  if (newSteps.length > 0) {
    migrateSteps(migratedState, templateState, originalUserSteps, migrationWarnings);
  } else {
    // Even without new steps, recalculate current_step in case step order changed
    const newOrder = Object.keys(templateState.steps);
    migratedState.current_step = recalculateCurrentStep(migratedState, newOrder);
  }

  // 10c. Smart document migration (warn about docs in approved steps)
  if (newDocs.length > 0) {
    migrateDocs(migratedState, newDocs, migrationWarnings);
  }

  // 10d. Run version-specific migrations
  runVersionMigrations(migratedState, projectVersion, CURRENT_VERSION, migrationWarnings);

  // 10e. Set engine version
  migratedState.engine_version = CURRENT_VERSION;

  // 10f. Write state
  fs.writeFileSync(statePath, JSON.stringify(migratedState, null, 2) + '\n', 'utf8');

  // --- 11. Fix permissions -------------------------------------------------

  if (process.platform !== 'win32') {
    const sp = path.join(projectDir, 'status.js');
    if (fs.existsSync(sp)) {
      try { fs.chmodSync(sp, '755'); } catch {}
    }
  }

  // --- 12. Log the update --------------------------------------------------

  const logPath = path.join(projectDir, '.claude', 'state', 'logs', 'actions.log');
  fs.mkdirSync(path.dirname(logPath), { recursive: true });

  const logLines = [
    `${new Date().toISOString()} [UPDATE] Engine updated from v${projectVersion} to v${CURRENT_VERSION}.`,
    `  Files: ${toUpdate.length} updated, ${toAdd.length} added, ${toRemove.length} removed.`,
  ];
  if (newDocTemplates.length > 0) logLines.push(`  New doc templates: ${newDocTemplates.length}.`);
  if (newDocs.length > 0) logLines.push(`  New state documents: ${newDocs.join(', ')}.`);
  if (newSteps.length > 0) logLines.push(`  New steps: ${newSteps.join(', ')}.`);
  for (const w of migrationWarnings) {
    if (w.type === 'step-auto-skipped') logLines.push(`  Auto-skipped step: ${w.step}.`);
  }
  logLines.push(`  current_step: ${migratedState.current_step}.`);
  fs.appendFileSync(logPath, logLines.join('\n') + '\n', 'utf8');

  // --- 13. Summary ---------------------------------------------------------

  console.log();
  console.log(`  ${GREEN}✓ Updated to v${CURRENT_VERSION}${R}`);
  console.log();
  console.log(`    ${toUpdate.length} framework files updated`);
  console.log(`    ${toAdd.length} framework files added`);
  console.log(`    ${toRemove.length} framework files removed`);
  if (newDocTemplates.length > 0) {
    console.log(`    ${newDocTemplates.length} new doc templates added`);
  }
  if (newDocs.length > 0) {
    console.log(`    ${newDocs.length} new document(s) registered in state`);
  }
  if (newSteps.length > 0) {
    console.log(`    ${newSteps.length} new step(s) registered in state`);
  }
  if (typeof gitignoreAdded === 'number' && gitignoreAdded > 0) {
    console.log(`    ${gitignoreAdded} new lines merged into .gitignore`);
  }

  // Show migration actions
  const skipped = migrationWarnings.filter(w => w.type === 'step-auto-skipped');
  const docsInApproved = migrationWarnings.filter(w => w.type === 'doc-in-approved-step');

  if (skipped.length > 0) {
    console.log();
    console.log(`  ${YELLOW}Auto-skipped steps:${R}`);
    for (const w of skipped) {
      console.log(`    ${YELLOW}⊘${R} ${w.step} — project was past this point`);
    }
    console.log(`    To activate: /reset <step-name>`);
  }

  if (docsInApproved.length > 0) {
    console.log();
    console.log(`  ${YELLOW}New docs in already-approved steps:${R}`);
    for (const w of docsInApproved) {
      console.log(`    ${YELLOW}⚠${R} ${w.doc} (step: ${w.step})`);
    }
    console.log(`    Fill with: /update <doc-name>`);
  }

  console.log();
  console.log('  What was preserved:');
  console.log('    docs/          — all your documentation (untouched)');
  console.log('    research/      — all research data (untouched)');
  console.log('    src/           — all source code (untouched)');
  console.log('    exports/       — all exports (untouched)');
  console.log('    state          — project state migrated (data preserved)');
  console.log();
  console.log(`  current_step:    ${migratedState.current_step}`);
  console.log(`  Review changes:  git diff`);
  console.log(`  Revert update:   copy files from ${backupRel}/`);
  console.log();
}

module.exports = update;

if (require.main === module) {
  const args = process.argv.slice(2);
  update({
    dryRun: args.includes('--dry-run'),
    force:  args.includes('--force'),
  });
}
