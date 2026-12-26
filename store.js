const fs = require('node:fs');
const path = require('node:path');
const file = path.join(__dirname, 'data.json');
let data = {};
try { data = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { data = {}; }

function save() {
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}
function guild(id) {
  data[id] ??= { warnings: {}, config: {}, economy: {} };
  data[id].warnings ??= {};
  data[id].config ??= {};
  data[id].economy ??= {};
  return data[id];
}
module.exports = { guild, save };
