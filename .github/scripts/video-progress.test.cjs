const test = require('node:test');
const assert = require('node:assert/strict');
const {link,report,track,sync} = require('./video-progress.cjs');
const sha = 'a'.repeat(40);
const user = {login:'J-I-P'};
const body = 'Refs #16\r\nVideo: TcpShort\r\n';
function fixture() {
  const issue = {state:'open',user,number:16,node_id:'issue16',labels:[{name:'video'}]};
  const pr = {state:'open',number:21,body,user:{login:'claude[bot]'},base:{ref:'main'},head:{sha,repo:{id:1}}};
  const history = [];
  const github = {
    paginate:async()=>history,
    rest:{
      pulls:{get:async()=>({data:pr})},
      issues:{
        get:async args=>{assert.equal(args.issue_number,16);return {data:issue}},
        addLabels:async args=>issue.labels.push(...args.labels.map(name=>({name}))),
        removeLabel:async args=>issue.labels=issue.labels.filter(l=>l.name!==args.name),
        createComment:async args=>history.push({...args,user:{login:'github-actions[bot]'}})
      }
    }
  };
  const run=payload=>track({repo:{},payload:{repository:{id:1},sender:user,...payload}},github);
  return {run,pr,issue,history};
}

test('only a single explicit video reference binds',()=>{
  assert.deepEqual(link(body),{number:16,composition:'TcpShort'});
  for (const text of ['Refs #16',body+body,'Closes #16\nVideo: TcpShort','Refs #16\nVideo: <CompositionID>'])
    assert.equal(link(text),undefined);
});
test('production converts the same Issue without clearing unrelated labels',async()=>{
  const {issue,run}=fixture();
  issue.labels=[{name:'video-proposal'},{name:'other'}];
  assert.equal((await run({issue,action:'opened'})).stage,'待選題');
  const comment={user,body:'@claude 我選第 2 題'};
  assert.equal(await run({issue,comment,action:'created'}),undefined);
  comment.body='@claude video-production 我選第 2 題，請開始製作';
  assert.equal((await run({issue,comment,action:'created'})).stage,'製作中');
  assert.deepEqual(issue.labels.map(l=>l.name),['other','video']);
});
test('PR, report, revision and merge share one Issue',async()=>{
  const {pr,history,run}=fixture();
  const opened={pull_request:pr,action:'opened'};
  assert.equal((await run(opened)).stage,'待審核');
  await run(opened);
  assert.equal(history.length,1);
  const bot={login:'chatgpt-codex-connector[bot]'};
  const review={user:bot,body:'Video-Review: revise '+sha,commit_id:sha,html_url:'https://github.com/example'};
  assert.equal((await run({pull_request:pr,review,sender:bot})).stage,'待修正');
  assert.match(history.at(-1).body,/完整報告/);
  pr.head.sha='b'.repeat(40);
  assert.equal(await run({pull_request:pr,review,sender:bot}),undefined);
  assert.equal((await run({pull_request:pr,action:'synchronize'})).stage,'待審核');
  pr.state='closed';
  assert.equal(await run({pull_request:pr,action:'closed'}),undefined);
  pr.merged=true;
  assert.equal((await run({pull_request:pr,action:'closed'})).stage,'影片庫存');
  assert.ok(history.every(c=>c.issue_number===16 && !c.body.includes('@')));
});
test('maintenance, forks, outsiders, stale reports and publishing are ignored',async()=>{
  const {run,pr,issue,history}=fixture();
  const event={pull_request:pr,action:'opened'};
  await run({...event,sender:{login:'outsider'}});
  pr.head.repo.id=2;
  await run(event);
  pr.head.repo.id=1;
  pr.body='Refs #16';
  await run(event);
  pr.body=body;
  issue.labels.push({name:'prepare-publish'});
  await run(event);
  assert.equal(history.length,0);
  assert.equal(report('Video-Review: pass '+sha,'c'.repeat(40)),undefined);
});
test('another composition cannot take over an issue',async()=>{
  const {run,pr}=fixture();
  await run({pull_request:pr,action:'opened'});
  pr.body=body.replace('TcpShort','PortShort');
  await assert.rejects(run({pull_request:pr,action:'edited'}),/different/);
});
test('Project sync uses Issue node and only three allowed fields',async()=>{
  const writes=[];
  await sync(async (query,args)=>{
    if (!args) return {user:{projectV2:{id:'p',title:'YPinLab Video Production',fields:{nodes:[
      {name:'Status',id:'s',options:[{name:'待審核',id:'r'}]},
      {name:'Composition',id:'c'},{name:'製作 PR',id:'pr'}]}}}};
    if (args.issue) {
      assert.equal(args.issue,'issue16');
      return {addProjectV2ItemById:{item:{id:'i'}}};
    }
    writes.push(args.input.fieldId);
  },{stage:'待審核',prNumber:21,composition:'TcpShort',issueId:'issue16'});
  assert.deepEqual(writes,['c','pr','s']);
});
