const fs = require('node:fs');
const path = require('node:path');

function projectRoot() {
  const cwd = path.resolve(process.cwd());
  if (fs.existsSync(path.join(cwd, 'data', 'updated_data.csv'))) return cwd;
  return path.resolve(__dirname, '..');
}

function projectPath(...segments) {
  return path.join(projectRoot(), ...segments);
}

module.exports = { projectPath, projectRoot };
