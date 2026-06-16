const fs = require('fs');
const path = require('path');

// Mock StoryStudio object
const StoryStudio = {
  legacyChunks: [],
  layoutChunks: []
};
global.window = { StoryStudio };

// Load chunks
const baseDir = '/Users/xuanzekk/Code/xiong/hongwen/novel-website/kongzhitai/scripts';
const chunkFiles = [
  'core/state.js',
  'features/legacy-chunk-01.js',
  'features/legacy-chunk-02.js',
  'features/legacy-chunk-03.js',
  'features/legacy-chunk-04.js',
  'features/legacy-chunk-05.js',
  'features/legacy-chunk-06.js'
];

chunkFiles.forEach(file => {
  const code = fs.readFileSync(path.join(baseDir, file), 'utf8');
  try {
    // Run the wrapper function to push into StoryStudio.legacyChunks
    eval(code);
  } catch (err) {
    console.error(`Error executing chunk wrapper for ${file}:`, err);
  }
});

console.log(`Loaded ${StoryStudio.legacyChunks.length} chunks.`);

// Try compiling the concatenated source
const source = StoryStudio.legacyChunks.join('\n');
console.log('--- Attempting to parse original source ---');
try {
  new Function(source);
  console.log('Original source parsed successfully!');
} catch (err) {
  console.log('Original source parsing failed with:', err.message);
}

console.log('--- Attempting to parse cleaned source ---');
try {
  const cleanedSource = source
    .replace(/\\`/g, '`')
    .replace(/\\\$/g, '$');
  new Function(cleanedSource);
  console.log('Cleaned source parsed successfully!');
} catch (err) {
  console.error('Cleaned source parsing failed with:', err);
}
