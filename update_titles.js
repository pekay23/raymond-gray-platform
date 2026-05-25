const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(file));
    } else if (file.endsWith('.tsx') || file.endsWith('.ts')) {
      results.push(file);
    }
  });
  return results;
}

const files = walk('src/app');
files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  // Avoid modifying generic titles or template definitions
  const titleRegex = /title:\s*"([^"]+)"/g;
  let changed = false;
  content = content.replace(titleRegex, (match, p1) => {
    if (!p1.includes('|') && !p1.includes('Raymond Gray') && p1 !== '%s | Raymond Gray') {
      changed = true;
      return `title: "${p1} | Raymond Gray"`;
    }
    return match;
  });
  
  if (changed) {
    fs.writeFileSync(file, content, 'utf8');
    console.log('Updated: ' + file);
  }
});
