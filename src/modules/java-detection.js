'use strict';

// Plugin initialization may write into the document. Never run it during SSR.
var deployJava = typeof window !== 'undefined' && typeof document !== 'undefined'
  && typeof navigator !== 'undefined' && require('../vendor/deployJava');

// Get Java Version.  Return a string containing the Java Version.
module.exports = function getJavaVersion() {
  return deployJava.getJREs().toString();
};
