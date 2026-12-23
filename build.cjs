const fs = require('node:fs');
const path = require('node:path');

const readText = (...parts) => fs.readFileSync(path.join(__dirname, ...parts), 'utf8').replace(/^\uFEFF/, '');
const scripts = ['audio.js', 'pose.js', 'draw.js', 'combat.js', 'effects.js', 'ui.js', 'main.js', 'impact.part'];
const source = scripts.map(name => readText('src', name)).join('\n');
const assets = {};
for (const name of ['arena', 'cover', 'faces']) {
  const data = fs.readFileSync(path.join(__dirname, 'assets', name + '.png'));
  assets[name] = 'data:image/png;base64,' + data.toString('base64');
}
const html = readText('src', 'base.html')
  .replace('__SOURCE__', () => source)
  .replace('__ASSETS__', () => JSON.stringify(assets));
new Function(html.split('<script>')[1].split('</script>')[0]);
fs.writeFileSync(path.join(__dirname, 'index.html'), html + '\n<!--\n' + readText('assets', 'art.txt') + '\n-->');
