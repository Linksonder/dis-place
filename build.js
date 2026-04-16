const fs = require('fs');
const path = require('path');

// Ensure dist directory exists
const distDir = path.join(__dirname, 'dist');
if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir);
}

// Build dis-place.js
const src = fs.readFileSync(path.join(__dirname, 'src', 'dis-place.js'), 'utf8');

// ESM version (just copy)
fs.writeFileSync(path.join(distDir, 'dis-place.esm.js'), src);

// UMD/IIFE version for script tags
const umd = `(function(global, factory) {
  typeof exports === 'object' && typeof module !== 'undefined' ? factory(exports) :
  typeof define === 'function' && define.amd ? define(['exports'], factory) :
  (global = typeof globalThis !== 'undefined' ? globalThis : global || self, factory(global.DisPlace = {}));
})(this, (function(exports) {
  'use strict';
  
${src.replace(/^export\s+\{[^}]+\};?\s*$/gm, '').replace(/^export\s+default\s+\w+;?\s*$/gm, '')}

  exports.DisPlace = DisPlace;
  exports.DEFAULT_OPTIONS = DEFAULT_OPTIONS;
  exports.default = DisPlace;
  
  Object.defineProperty(exports, '__esModule', { value: true });
}));
`;

fs.writeFileSync(path.join(distDir, 'dis-place.js'), umd);

// Build animations.js
const animSrc = fs.readFileSync(path.join(__dirname, 'src', 'animations.js'), 'utf8');

// ESM version
fs.writeFileSync(path.join(distDir, 'animations.esm.js'), animSrc);

// UMD version
const animUmd = `(function(global, factory) {
  typeof exports === 'object' && typeof module !== 'undefined' ? factory(exports) :
  typeof define === 'function' && define.amd ? define(['exports'], factory) :
  (global = typeof globalThis !== 'undefined' ? globalThis : global || self, factory(global.DisPlaceAnimations = {}));
})(this, (function(exports) {
  'use strict';
  
${animSrc.replace(/^export\s+/gm, '')}

  exports.createAnimator = createAnimator;
  exports.slideX = slideX;
  exports.slideY = slideY;
  exports.orbit = orbit;
  exports.rotate = rotate;
  exports.breathe = breathe;
  exports.pulse = pulse;
  exports.drift = drift;
  exports.combine = combine;
  exports.withEasing = withEasing;
  exports.easing = easing;
  
  Object.defineProperty(exports, '__esModule', { value: true });
}));
`;

fs.writeFileSync(path.join(distDir, 'animations.js'), animUmd);

console.log('Build complete!');
console.log('  dist/dis-place.js (UMD)');
console.log('  dist/dis-place.esm.js (ESM)');
console.log('  dist/animations.js (UMD)');
console.log('  dist/animations.esm.js (ESM)');
