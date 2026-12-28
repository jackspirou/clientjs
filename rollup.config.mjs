import { readFileSync } from 'node:fs';
import commonjs from '@rollup/plugin-commonjs';
import json from '@rollup/plugin-json';
import { nodeResolve } from '@rollup/plugin-node-resolve';
import terser from '@rollup/plugin-terser';

const notice = '/*! ' + readFileSync('NOTICE', 'utf8').trim() + ' */';
const script = {
  format: 'cjs',
  esModule: false,
  banner: `(function (root, factory) {
    if (typeof exports === 'object') factory(exports);
    else if (typeof define === 'function' && define.amd) define(['exports'], factory);
    else factory(root);
  })(typeof self !== 'undefined' ? self : this, function (exports) {`,
  footer: '});',
  plugins: [terser({ format: { preamble: notice, comments: false } })],
};

export default {
  input: 'src/index.mjs',
  plugins: [nodeResolve(), commonjs(), json()],
  output: [
    { file: 'dist/client.mjs', format: 'es', banner: notice, sourcemap: true },
    { ...script, file: 'dist/client.min.js', sourcemap: true },
    { ...script, file: 'dist/client.base.min.js', sourcemap: true },
  ],
};
