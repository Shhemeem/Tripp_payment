const fs = require('fs');
const vm = require('vm');

const html = fs.readFileSync('index.html', 'utf8');
const scriptRegex = /<script([\s\S]*?)>([\s\S]*?)<\/script>/gi;

let match;
let count = 0;
let errors = 0;

while ((match = scriptRegex.exec(html)) !== null) {
  const attrs = match[1];
  const code = match[2];
  if (!code.trim()) continue;
  count++;
  const isModule = attrs.includes('type="module"');
  
  if (isModule) {
    // For module scripts, test by wrapping or testing dynamic import
    try {
      // Basic syntax check: replace imports for node vm parse or test with Function
      const checkCode = code.replace(/import\s+[\s\S]*?from\s+['"][^'"]+['"];?/g, '// import');
      new vm.Script(checkCode);
      console.log(`Script block #${count} (module): syntax OK (${code.length} chars)`);
    } catch (err) {
      errors++;
      console.error(`Script block #${count} (module) syntax error:`, err.message);
    }
  } else {
    try {
      new vm.Script(code);
      console.log(`Script block #${count} (standard): syntax OK (${code.length} chars)`);
    } catch (err) {
      errors++;
      console.error(`Script block #${count} (standard) syntax error:`, err.message);
    }
  }
}

if (errors === 0) {
  console.log(`\nALL ${count} script blocks passed syntax validation without errors!`);
} else {
  console.error(`\nFound ${errors} syntax errors!`);
  process.exit(1);
}
