#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const projectName = process.argv[2];

// Handle 'update' subcommand: npx create-saas-project update [--dry-run] [--force]
if (projectName === 'update') {
  const update = require('./update');
  const args = process.argv.slice(3);
  update({
    dryRun: args.includes('--dry-run'),
    force:  args.includes('--force'),
  });
  process.exit(0);
}

if (!projectName) {
  console.error('\x1b[31m✗ Please provide a project name\x1b[0m');
  console.error('  Usage: npx create-saas-project my-app');
  console.error('         npx create-saas-project update [--dry-run]');
  process.exit(1);
}

const targetDir = path.resolve(process.cwd(), projectName);

if (fs.existsSync(targetDir)) {
  console.error(`\x1b[31m✗ Directory "${projectName}" already exists\x1b[0m`);
  process.exit(1);
}

const templateDir = path.join(__dirname, '..', 'template');

const BINARY_EXT = new Set([
  '.png', '.jpg', '.jpeg', '.gif', '.webp', '.ico', '.svg',
  '.woff', '.woff2', '.ttf', '.eot', '.otf',
  '.zip', '.tar', '.gz', '.br',
  '.pdf', '.mp4', '.webm', '.mp3', '.ogg',
  '.wasm', '.node'
]);

function isBinary(filePath) {
  return BINARY_EXT.has(path.extname(filePath).toLowerCase());
}

function copyRecursive(src, dest) {
  const stat = fs.statSync(src);

  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    const entries = fs.readdirSync(src);
    for (const entry of entries) {
      copyRecursive(path.join(src, entry), path.join(dest, entry));
    }
  } else if (isBinary(src)) {
    fs.copyFileSync(src, dest);
  } else {
    let content = fs.readFileSync(src, 'utf8');
    content = content.replace(/\{\{PROJECT_NAME\}\}/g, projectName);
    content = content.replace(/\{\{CREATED_AT\}\}/g, new Date().toISOString().split('T')[0]);
    fs.writeFileSync(dest, content);
  }
}

console.log(`\n\x1b[36m◆ Creating SaaS project: ${projectName}\x1b[0m\n`);

copyRecursive(templateDir, targetDir);

// Make status.js executable (Unix only)
const statusPath = path.join(targetDir, 'status.js');
if (fs.existsSync(statusPath) && process.platform !== 'win32') {
  fs.chmodSync(statusPath, '755');
}

// Create research/archive/ directory
const archiveDir = path.join(targetDir, 'research', 'archive');
fs.mkdirSync(archiveDir, { recursive: true });
fs.writeFileSync(path.join(archiveDir, '.gitkeep'), '');

// Initialize git repository
try {
  execSync('git init', { cwd: targetDir, stdio: 'ignore' });
  execSync('git add -A', { cwd: targetDir, stdio: 'ignore' });
  execSync('git commit -m "Initial scaffold from create-saas-project"', {
    cwd: targetDir,
    stdio: 'ignore',
    env: { ...process.env, GIT_AUTHOR_NAME: 'SaaS Engine', GIT_COMMITTER_NAME: 'SaaS Engine', GIT_AUTHOR_EMAIL: 'scaffold@saas-engine', GIT_COMMITTER_EMAIL: 'scaffold@saas-engine' }
  });
  console.log('\x1b[32m✓ Git repository initialized with initial commit\x1b[0m\n');
} catch {
  console.log('\x1b[33m⚠ Could not initialize git repository (git not found?)\x1b[0m\n');
}

console.log('\x1b[32m✓ Project created successfully!\x1b[0m\n');
console.log('  Structure:');
console.log('    .claude/agents/      — 12 AI agent system prompts');
console.log('    .claude/commands/    — 25 slash commands for Claude Code');
console.log('    .claude/skills/      — 20 knowledge bases');
console.log('    docs/               — 39 document templates');
console.log('    research/           — raw research data');
console.log('    src/                — source code (populated during /dev)');
console.log('');
console.log('  Next steps:');
console.log(`    cd ${projectName}`);
console.log('    node status.js');
console.log('    claude');
console.log('    > /research-idea "Your SaaS idea here"');
console.log('');
console.log('  Update later:');
console.log('    npx create-saas-project@latest update');
console.log('');
