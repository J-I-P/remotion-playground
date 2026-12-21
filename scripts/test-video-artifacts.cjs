// Run with node scripts/test-video-artifacts.cjs. No network or actual deletions.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const AsyncFunction = Object.getPrototypeOf(async () => {}).constructor;
function step(file, marker) {
  const yaml = fs.readFileSync('.github/workflows/' + file + '.yml', 'utf8');
  const body = yaml.split(marker)[1].split('script: |\n')[1].split('\n      - ')[0];
  return new AsyncFunction('github', 'context', 'core', 'require', body);
}
const identify = step('claude', 'id: preview');
const cleanup = step('published', 'jobs:');
const repository = {id: 1};
const pr = {number: 19, state: 'open', head: {repo: repository, sha: 'a'.repeat(40)}, labels: []};
const payload = {repository, issue: {number: 16}, label: {name: 'published'}};
const context = {payload, repo: {owner: 'x', repo: 'y'}};
const files = ['DnsShort-aaaaaaa.mp4'];
const mockFs = () => ({
  existsSync: () => true, readdirSync: () => files,
  lstatSync: () => ({isFile: () => true}), realpathSync: f => process.cwd() + '/' + f
});
const deleted = [];
const pulls = {get: async () => ({data: pr}), list: 'prs'};
const actions = {
  listArtifactsForRepo: 'artifacts',
  getWorkflowRun: async ({run_id}) => ({data: {repository, head_repository: repository,
    path: run_id === 66 ? 'other' : '.github/workflows/claude.yml'}}),
  deleteArtifact: async ({artifact_id}) => {deleted.push(artifact_id);}
};
const artifacts = [
  'video-review-pr-19-55-1', 'video-review-pr-190-55-1', 'video-review-55-1',
  'video-review-pr-19-55-1-extra', 'video-review-pr-19-55-2', 'video-review-pr-19-66-1',
  'video-review-pr-19-88-1', 'video-review-pr-19-55-3'
].map((name,id) => ({id, name, expired: id === 7, workflow_run:{id: id === 5 ? 66 : 55}}));
const prs = [pr];
const github = {rest: {pulls, actions}, paginate: async key => key === 'prs' ? prs : artifacts};
const output = {};
const core = {setOutput: (k,v) => output[k] = v, info() {}, notice() {}};
const upload = () => identify(github, context, core, mockFs);
const clean = () => cleanup(github, context, core);
(async () => {
  await upload();
  assert.equal(output.pr, '19');
  assert.equal(output.file, 'out/review/' + files[0]);
  prs.push({...pr, number: 20});
  await assert.rejects(upload, /unique/);
  payload.pull_request = pr;
  await upload();
  files.push('other.mp4');
  await assert.rejects(upload, /Expected one/);
  files.pop();
  await clean(); // label already removed
  pr.labels.push(payload.label);
  delete output.pr;
  await upload();
  assert.equal(output.pr, undefined);
  for (const name of ['approved','ready-for-review']) {
    payload.label = {name};
    await clean();
  }
  payload.label = {name: 'published'};
  payload.pull_request = {...pr, head: {repo: {id: 2}}};
  await clean();
  assert.deepEqual(deleted, []);
  payload.pull_request = pr;
  await clean();
  assert.deepEqual(deleted, [0,4]);
  console.log('Preview mapping and scoped cleanup passed');
})();
