const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const pages = ['index.html', 'privacy.html', 'terms.html', 'delete-account.html'];
const read = file => fs.readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
const css = read(path.join(__dirname, 'styles.css')).trim();

function render(name, source) {
  assert.match(source, /<style>[\s\S]*?<\/style>/);
  assert.ok(source.includes('Content-Security-Policy') && source.includes('src="data:image/png;base64,'));
  let html = source
    .replace(/<style>[\s\S]*?<\/style>/, () => '<style>\n' + css + '\n</style>')
    .replace('alt="">Chitro</a>', 'alt="Chitro"></a>')
    .replace('Chitro · Privacy &amp; support', 'Chitro · Legal documents');

  if (name === 'index.html') {
    return html.replaceAll('Your privacy. Your account.', 'Legal documents')
      .replace('<h2>Privacy</h2>', '<h2>Privacy Policy</h2>')
      .replace('<h2>Terms</h2>', '<h2>Terms of Use</h2>');
  }

  // Strip only our generated navigation before rebuilding it from the headings.
  const links = [];
  html = html
    .replace(/<details><summary>Table of contents<\/summary>[\s\S]*?<\/details>\s*/, '')
    .replace(/<h2 id="section-\d+"><span>\d+\.<\/span>\s*/g, '<h2>')
    .replace(/<h2>([^<]+)<\/h2>/g, (_, title) => {
      const n = links.length + 1;
      links.push(`<li><a href="#section-${n}">${title}</a></li>`);
      return `<h2 id="section-${n}"><span>${n}.</span>${title}</h2>`;
    });
  assert.ok(links.length && links.length === (html.match(/<h2\b/g) || []).length, name);
  const toc = '<details><summary>Table of contents</summary><ol>\n' +
    links.join('\n') + '</ol></details>\n';
  return html.replace('<h2 id="section-1">', heading => toc + heading);
}

const args = process.argv.slice(2);
const check = args[0] === '--check';
if (check) args.shift();
if (args.length && (args.length !== 2 || args[0] !== '--from')) {
  throw Error('Usage: node build.cjs [--check] [--from PUBLIC_EXPORT_DIRECTORY]');
}
const input = args[1] || __dirname;
const outputs = pages.map(name => {
  const html = render(name, read(path.join(input, name)));
  assert.ok(render(name, html) === html, 'Unstable output for ' + name);
  return [path.join(__dirname, name), html];
});
for (const [file, html] of outputs) {
  if (check) assert.ok(read(file) === html, 'Rebuild ' + path.basename(file));
  else fs.writeFileSync(file, html);
  console.log(path.basename(file), check ? 'verified' : 'built');
}
