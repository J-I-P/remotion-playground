const test = require('node:test');
const assert = require('node:assert/strict');
const {prepare, route} = require('./claude.cjs');

for (const [pr, request, expected] of [
  [false, 'video-publish 準備三平台文案', 'video-publish'],
  [true, 'video-publish YouTube', 'video-publish'],
  [false, '請提出 3 個題目，等我選定再做', 'video-proposal'],
  [false, '我選第 2 題，請開始製作', 'video-production'],
  [true, '請依審核結果修正 TCP-7', 'video-revision'],
  [true, '請審核影片，不要修改', 'video-review'],
  [true, '請複審修正後的影片', 'video-recheck'],
  [true, '請修正 workflow', 'general'],
  [true, 'video-recheck 對照前次結果', 'video-recheck'],
  [true, '請審核影片\n> 請修正 TCP-7', 'video-review'],
]) {
  test(request, () => {
    const event = {issue: {pull_request: pr}, comment: {body: '@claude ' + request + ' --unsafe-test'}};
    const {skill, delivery, prompt, paths} = prepare(event, 'main-sha');
    assert.equal(skill, expected);
    assert.equal(delivery, ['video-production', 'video-revision'].includes(expected));
    assert.ok(!prompt.includes('--unsafe-test'));
    if (skill !== 'general') assert.ok(paths.includes('.claude/skills/' + skill + '/SKILL.md'));
    if (skill === 'video-recheck') assert.ok(paths.includes('.agents/skills/video-review/SKILL.md'));
  });
}
test('Reject wrong event for an explicit production request', () => {
  assert.throws(() => prepare({pull_request: {}, review: {body: '@claude video-production'}}, 'sha'));
});

test('proposal issue template triggers video-proposal on open', () => {
  const text = require('node:fs').readFileSync('.github/ISSUE_TEMPLATE/topic.md', 'utf8');
  const body = text.split(/^---$/m)[2].trimStart();
  assert.ok(body.startsWith('@claude '));
  assert.equal(route({issue: {title: '［選題］', body}}), 'video-proposal');
});

test('only production and revision get extra Bash tools', () => {
  const run = (pr, request) => prepare({
    issue: {title: 't', body: '', ...(pr ? {pull_request: {}} : {})},
    comment: {body: '@claude ' + request}
  }, 'sha').tools;
  assert.match(run(true, 'video-revision 修正'), /sudo python3/);
  assert.match(run(false, 'video-production 第 1 題'), /remotion/);
  assert.equal(run(true, 'video-review 初審'), '');
  assert.equal(run(false, 'video-proposal'), '');
});
