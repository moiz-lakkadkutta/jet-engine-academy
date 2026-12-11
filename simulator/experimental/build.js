#!/usr/bin/env node
/* Builds the self-contained page: node simulator/experimental/build.js  ->  simulator/experimental/index.html */
'use strict';
var fs = require('fs'), path = require('path'), d = __dirname;
var rd = function (p) { return fs.readFileSync(path.join(d, p), 'utf8'); };
var js = ['src/xthermo.js', 'src/models.js', 'src/catalog.js', 'src/selftest.js', 'components.js', 'src/ui/scene.js', 'src/ui/app.js']
  .map(function (f) { return '/* ---- ' + f + ' ---- */\n' + rd(f); }).join('\n');
js = js.replace(/<\/script/gi, '<\\/script');
var html = rd('src/ui/template.html').replace('/*CSS*/', function () { return rd('src/ui/style.css'); }).replace('/*JS*/', function () { return '\n' + js + '\n'; });
fs.writeFileSync(path.join(d, 'index.html'), html);
console.log('index.html', (html.length / 1024).toFixed(1) + ' KB');
