const fs = require('node:fs');

function route(event) {
  const {comment, review, issue, pull_request} = event;
  const pr = Boolean(pull_request || issue?.pull_request);
  const body = comment?.body ?? review?.body ??
    (issue.title.startsWith('@claude ') ? issue.title : issue.body);
  const request = body.split('\n').filter(line => !line.trimStart().startsWith('>')).join(' ')
    .replace(/^@claude +/, '').trim();
  const explicit = request.match(/^\/?video-(proposal|production|revision|review|recheck|publish)(?=\s|$)/);
  if (explicit) {
    if (explicit[1] === "publish") return "video-publish";
    if (pr !== ['revision', 'review', 'recheck'].includes(explicit[1]))
      throw Error('Use an Issue for proposal/production and a PR for revision/review/recheck');
    return 'video-' + explicit[1];
  }
  if (pr) {
    const title = (pull_request ?? issue).title ?? '';
    if (/code review|程式碼審查/i.test(request)) return 'general';
    if (!/影片|短影|本集|字幕|畫面|必修|補證據|[A-Z]+-\d+|複審|重審|覆核|video/i.test(request)
        && !/Ask why|EP\d+|Short|影片/i.test(title)) return 'general';
    if (/只回報|不要修|勿修|不要改|只審/.test(request) && !/複審|重審|覆核|重新審核|修正後再查|recheck/i.test(request))
      return 'video-review';
    if (/複審|重審|覆核|重新審核|修正後再查|recheck/i.test(request)) return 'video-recheck';
    if (/初審|審核|審查|review/i.test(request) && !/請.{0,12}(修正(?!後)|修復|修改|補證據)/.test(request))
      return 'video-review';
    if (/修正|修復|修改|補證據|fix/i.test(request) && !/不要修|勿修|只回報|只審/.test(request))
      return 'video-revision';
  } else {
    if (/提案|換一批|提.{0,3}題目|提議|推薦.*主題|提.*主題|proposal|提出.*題目|等我選|先不要製作/.test(request)) return 'video-proposal';
    if (/製作|開做|開始做|做一支|production/i.test(request)) return 'video-production';
  }
  return 'general';
}

function prepare(event, sha) {
  const skill = route(event);
  const paths = ['CLAUDE.md'];
  if (skill !== 'general') paths.push('.claude/skills/' + skill + '/SKILL.md');
  if (skill === 'video-recheck') paths.push('.claude/skills/video-review/SKILL.md', '.agents/skills/video-recheck/SKILL.md');
  if (['video-review', 'video-recheck'].includes(skill)) paths.push('.agents/skills/video-review/SKILL.md');
  if (skill !== 'general' && skill !== 'video-publish') paths.push('docs/video-agents.md');
  const docs = paths.map(path => {
    const content = fs.readFileSync(path, 'utf8').trim();
    if (!content) throw Error('Empty policy file ' + path);
    return path + '\n' + content;
  });
  const delivery = ['video-revision', 'video-production'].includes(skill);
  const prompt = [
    'main@' + sha + ' 指定流程 ' + skill + '。依下列規則執行，優先於舊分支指示。只執行作者本次授權範圍。分類不符時先澄清，不得自行擴權。回覆列出使用的 Skill 與驗證缺口。',
    ...docs,
    delivery ? '本 Action 由 CI 負責完整 MP4 渲染與 artifact 上傳。推送後務必寫入未提交的 out/review/target.json，格式 {"pr":123,"sha":"完整40位PR head SHA","composition":"TcpShort"}，換成實際值。不得將此檔提交。' : ''
  ].join('\n');
  // 只有製作與修正需要檢查、渲染與重跑實測。審核等其他流程維持預設權限。
  const tools = delivery ? [
    'Bash(npm run:*)', 'Bash(npm ci:*)', 'Bash(npx --no-install remotion:*)',
    'Bash(python3:*)', 'Bash(sudo python3:*)', 'Bash(sudo iptables:*)', 'Bash(sudo tcpdump:*)'
  ].join(',') : '';
  return {skill, paths, delivery, prompt, tools};
}
module.exports = {route, prepare};
