import { readFileSync } from 'node:fs';
import commonjs from '@rollup/plugin-commonjs';
import json from '@rollup/plugin-json';
import { nodeResolve } from '@rollup/plugin-node-resolve';
import terser from '@rollup/plugin-terser';

// The script tag exposes the constructor directly. Module loaders expect { ClientJS }.
const banner = `(function (root, factory) {
  if (typeof exports === 'object') factory(exports);
  else if (typeof define === 'function' && define.amd) define(['exports'], factory);
  else factory(root);
})(typeof self !== 'undefined' ? self : this, function (exports) {`;

export default ['client', 'client.base', 'client.java', 'client.flash'].map(name => ({
  input: 'entry',
  plugins: [
    {
      name: 'clientjs-entry',
      resolveId(id) { if (id === 'entry') return id; },
      load(id) {
        if (id === 'entry') return `export { ClientJS } from './src/${name}.js';`;
      },
    },
    nodeResolve({ browser: true }),
    commonjs({ strictRequires: true }),
    json(),
    terser({
      format: { preamble: '/*! ' + readFileSync('NOTICE', 'utf8').trim() + ' */', comments: false },
      safari10: true,
    }),
  ],
  output: {
    file: 'dist/' + name + '.min.js',
    format: 'cjs',
    exports: 'named',
    esModule: false,
    sourcemap: true,
    banner,
    footer: '});',
  },
}));
