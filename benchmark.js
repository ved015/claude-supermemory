const { getGitRepoName } = require('./src/lib/container-tag.js');

const start = performance.now();
for (let i = 0; i < 100; i++) {
  getGitRepoName(process.cwd());
}
const end = performance.now();

console.log(`Execution time for 100 calls: ${end - start} ms`);
