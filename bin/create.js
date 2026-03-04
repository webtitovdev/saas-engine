#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const projectName = process.argv[2];

if (!projectName) {
  console.error('\x1b[31m✗ Please provide a project name\x1b[0m');
  console.error('  Usage: npx create-saas-project my-app');
  process.exit(1);
}

const targetDir = path.resolve(process.cwd(), projectName);

if (fs.existsSync(targetDir)) {
  console.error(`\x1b[31m✗ Directory "${projectName}" already exists\x1b[0m`);
  process.exit(1);
}

const templateDir = path.join(__dirname, '..', 'template');

function copyRecursive(src, dest) {
  const stat = fs.statSync(src);

  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    const entries = fs.readdirSync(src);
    for (const entry of entries) {
      copyRecursive(path.join(src, entry), path.join(dest, entry));
    }
  } else {
    let content = fs.readFileSync(src, 'utf8');
    content = content.replace(/\{\{PROJECT_NAME\}\}/g, projectName);
    content = content.replace(/\{\{CREATED_AT\}\}/g, new Date().toISOString().split('T')[0]);
    fs.writeFileSync(dest, content);
  }
}

console.log(`\n\x1b[36m◆ Creating SaaS project: ${projectName}\x1b[0m\n`);

copyRecursive(templateDir, targetDir);

// Make status.sh executable
const statusPath = path.join(targetDir, 'status.sh');
if (fs.existsSync(statusPath)) {
  fs.chmodSync(statusPath, '755');
}

console.log('\x1b[32m✓ Project created successfully!\x1b[0m\n');
console.log('  Structure:');
console.log('    .claude/agents/      — AI agents (fill with prompts)');
console.log('    .claude/skills/      — AI skills (fill with instructions)');
console.log('    .claude/commands/    — Slash commands for Claude Code');
console.log('    docs/               — 37 document stubs ready to fill');
console.log('    research/           — Raw research data');
console.log('    src/                — Source code (after phase 6)');
console.log('');
console.log('  Next steps:');
console.log(`    cd ${projectName}`);
console.log('    ./status.sh');
console.log('    claude');
console.log('    > /research-idea');
console.log('');
