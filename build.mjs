// Builds the single, self-contained index.html:
//   three.js (+ the few addons used) is bundled and minified with esbuild,
//   the numbered files in src/ are concatenated in order, and both are inlined into src/template.html.
import fs from 'node:fs';
import { build } from 'esbuild';

const lib = (await build({
  entryPoints: ['lib-entry.js'], bundle: true, minify: true, format: 'iife', globalName: 'THREE',
  legalComments: 'none', write: false,
})).outputFiles[0].text;

const files = fs.readdirSync('src').filter(f => f.endsWith('.js')).sort();
const app = files.map(f => `\n// ===== ${f} =====\n` + fs.readFileSync('src/' + f, 'utf8')).join('\n');
const esc = s => s.replace(/<\/script/gi, '<\\/script');

let html = fs.readFileSync('src/template.html', 'utf8');
html = html.replace('/*__THREE__*/', () => '/* three.js r170 — MIT License — Copyright © 2010-2024 three.js authors */\n' + esc(lib));
html = html.replace('/*__APP__*/', () => esc("(function(){\n'use strict';\n" + app + "\n})();"));
fs.writeFileSync('index.html', html);
console.log('built index.html', (html.length / 1024 | 0) + ' KB from', files.join(' '));
