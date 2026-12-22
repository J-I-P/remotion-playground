const owner = 'J-I-P';
const authors = [owner, 'claude[bot]'];
const reviewers = [...authors, 'chatgpt-codex-connector[bot]'];
const has = (issue, name) => issue.labels.some(label => label.name === name);

function link(body) {
  const refs = [...(body || '').matchAll(/^Refs #([1-9]\d*)[ \t]*$/gm)];
  const ids = [...(body || '').matchAll(/^Video: ([\w-]{1,100})[ \t]*$/gm)];
  if (refs.length !== 1 || ids.length !== 1) return;
  const number = Number(refs[0][1]);
  if (Number.isSafeInteger(number)) return {number, composition:ids[0][1]};
}

function report(text, sha) {
  const lines = [...(text || '').matchAll(/^Video-Review: (pass|revise|pending) ([a-f0-9]{40})[ \t]*$/gm)];
  if (lines.length !== 1 || lines[0][2] !== sha) return;
  return {pass:'審核通過，待作者合併', revise:'待修正', pending:'待驗證'}[lines[0][1]];
}

async function track(context, github) {
  const {issue, comment, review, pull_request, sender, action, label, repository} = context.payload;
  const {issues, pulls} = github.rest;
  const repo = context.repo;
  if (!reviewers.includes(sender.login)) return;
  // Ignore unrelated activity before making any API request.
  if (comment || review) {
    const text = (comment || review).body || '';
    if (issue?.pull_request || pull_request) {
      if (!/^Video-Review: /m.test(text)) return;
    } else if (!/^@claude +\/?video-production +\S/.test(text)) return;
  }
  const prNumber = pull_request?.number || (issue?.pull_request && issue.number);
  let number = issue?.number, stage, detail, pr, composition, outcome;
  if (prNumber) {
    pr = (await pulls.get({...repo,pull_number:prNumber})).data;
    if (pr.base.ref !== 'main' || pr.head.repo?.id !== repository.id || !authors.includes(pr.user.login)) return;
    const match = link(pr.body);
    if (!match) return;
    ({number, composition} = match);
    if (comment || review) {
      const source = comment || review;
      if (pr.state !== 'open' || !reviewers.includes(source.user.login)) return;
      outcome = report(source.body, pr.head.sha);
      if (!outcome || (review && review.commit_id !== pr.head.sha)) return;
      stage = outcome === '待修正' ? '待修正' : '待審核';
      detail = outcome + ' · [完整報告](' + source.html_url + ')';
    } else {
      if (pr.head.sha !== pull_request.head.sha) return;
      if (action === 'closed' && pr.merged) stage = '影片庫存';
      else if (pr.state === 'open' && action !== 'closed') stage = '待審核';
      else return;
      detail = stage === '影片庫存' ? '已合併，尚未發布' :
        action === 'synchronize' ? '已推送新版，待複審' : '製作 PR 已關聯';
    }
  } else if (!issue || sender.login !== owner) return;

  const args = {...repo,issue_number:number};
  const current = (await issues.get(args)).data;
  if (current.pull_request || current.state !== 'open' || !authors.includes(current.user.login)) return;
  if (['prepare-publish','publish-ready','published','youtube-published','publish-failed'].some(l=>has(current,l))) return;
  const video = has(current,'video'), proposal = has(current,'video-proposal');
  if (!video && !proposal) return;
  if (pr && !video) return;
  const history = await github.paginate(issues.listComments,{...args,per_page:100});
  const records = history.filter(c => c.user.login === 'github-actions[bot]' &&
    c.body.startsWith('<!-- video-progress '));
  const last = records.at(-1)?.body || '';
  if (pr) {
    const binding = records.map(c=>c.body.match(/^<!-- video-progress pr=(\d+) id=([\w-]+)/)).find(Boolean);
    if (binding && (Number(binding[1]) !== prNumber || binding[2] !== composition))
      throw Error('Issue already tracks a different production PR or composition');
    if (action === 'edited' && !comment && binding) return;
    // A delayed PR event must not override a verdict on the same head.
    if (!outcome && !pr.merged && last.includes('[完整報告]') && last.includes(pr.head.sha)) return;
    detail = '#' + prNumber + ' · ' + composition + ' · ' + detail + ' · `' + pr.head.sha + '`';
  } else if (comment) {
    if (action !== 'created' || comment.user.login !== owner ||
        !/^@claude +\/?video-production +\S/.test(comment.body) || records.some(c=>c.body.includes('pr='))) return;
    if (!video) await issues.addLabels({...args,labels:['video']});
    if (proposal) await issues.removeLabel({...args,name:'video-proposal'});
    stage = '製作中';
    detail = '[作者指定製作](' + comment.html_url + ')';
  } else {
    if (records.length && !(label?.name === 'video' && last.includes('**待選題**'))) return;
    if (label && !['video','video-proposal'].includes(label.name)) return;
    stage = video ? '待製作' : '待選題';
    detail = '追蹤本集選題、製作與審核';
  }
  const marker = pr ? 'pr=' + prNumber + ' id=' + composition : 'issue';
  const body = '<!-- video-progress ' + marker + ' -->\n**' + stage + '** · ' + detail;
  if (body !== last) await issues.createComment({...args,body});
  return {number, issueId:current.node_id, stage, composition, prNumber:prNumber || undefined};
}

async function sync(graphql, record) {
  const data = await graphql(`{user(login:"J-I-P"){projectV2(number:8){
    id title closed fields(first:100){nodes{
      ... on ProjectV2Field {id name}
      ... on ProjectV2SingleSelectField {id name options{id name}}
    }}
  }}}`);
  const project = data.user.projectV2;
  if (!project || project.closed || project.title !== 'YPinLab Video Production') throw Error('Check Project #8');
  const field = name => project.fields.nodes.find(f => f?.name === name);
  const status = field('Status');
  const choice = status?.options.find(o => o.name === record.stage);
  if (record.stage && !choice) throw Error('Missing Project status ' + record.stage);
  const {addProjectV2ItemById:{item}} = await graphql(`mutation($project:ID!,$issue:ID!){
    addProjectV2ItemById(input:{projectId:$project,contentId:$issue}){item{id}}
  }`, {project:project.id,issue:record.issueId});
  async function set(name,value) {
    await graphql(`mutation($input:UpdateProjectV2ItemFieldValueInput!){
      updateProjectV2ItemFieldValue(input:$input){clientMutationId}
    }`,{input:{projectId:project.id,itemId:item.id,fieldId:field(name).id,value}});
  }
  if (record.prNumber) {
    await set('Composition',{text:record.composition});
    await set('製作 PR',{text:'https://github.com/J-I-P/remotion-playground/pull/' + record.prNumber});
  }
  if (record.youtube) {
    const option = field('YouTube')?.options.find(o => o.name === record.youtube);
    if (!option) throw Error('Missing YouTube option');
    await set('YouTube',{singleSelectOptionId:option.id});
  }
  if (record.stage) await set('Status',{singleSelectOptionId:choice.id});
}
module.exports = {link, report, track, sync};
