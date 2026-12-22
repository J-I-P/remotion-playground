const test = require('node:test');
const assert = require('node:assert/strict');
const {track,classify} = require('./publish-progress.cjs');
const {sync} = require('./video-progress.cjs');
const sha = 'a'.repeat(40);
const tag = 'HttpsLockShort-aaaaaaa';
function fixture(mode='preview',visibility='private') {
  const run = {path:'.github/workflows/publish-video.yml',event:'workflow_dispatch',head_branch:'main',
    run_attempt:1,head_repository:{id:1},repository:{id:1},conclusion:'success',
    display_title:mode+' · youtube · '+tag};
  const job = {name:'upload · '+visibility,steps:[
    {name:'Check YouTube credentials and channel without uploading',conclusion:'success'},
    {name:'Validate release and prepare confirmation',conclusion:'success'},
    {name:'Send confirmed video',conclusion:mode==='preview'?'skipped':'success'}
  ]};
  const issue = {state:'open',node_id:'node',labels:[{name:'video'},{name:'prepare-publish'}]};
  const history = [];
  const comment = ({body})=>history.push({user:{login:'github-actions[bot]'},body});
  comment({body:'<!-- video-release '+tag+' -->'});
  const data = value=>()=>({data:value});
  const github = {paginate:(fn,opts)=>opts.workflow_id ? (run.newer || []) : history,rest:{
    actions:{getWorkflowRun:data(run),listJobsForWorkflowRun:data({jobs:[job]})},
    repos:{getReleaseByTag:data({body:'待審影片 · #39 · HttpsLockShort · '+sha,
      assets:[{name:'HttpsLockShort-'+sha+'.mp4',state:'uploaded'}]})},
    issues:{get:data(issue),createComment:comment,addLabels:({labels})=>issue.labels.push({name:labels[0]}),
      removeLabel:({name})=>issue.labels=issue.labels.filter(l=>l.name!==name)}
  }};
  return {run,job,issue,history,comment,apply:(id='50',backfill=false)=>track(github,{},id,backfill)};
}
test('Release links the full render SHA to its tag',()=>{
  assert.deepEqual(classify({path:'.github/workflows/video-release.yml',conclusion:'success'},
    [{name:'release · HttpsLockShort · '+sha,conclusion:'success'}]),{event:'release',tag});
});
test('Preview backfill requires ready label, preserves other labels and is idempotent',async()=>{
  const f=fixture();
  f.job.name='upload';
  assert.equal(await f.apply('50',true),undefined);
  assert.equal((await f.apply()).stage,'待確認');
  assert.deepEqual(f.issue.labels.map(l=>l.name),['video','publish-ready']);
  assert.equal((await f.apply('50',true)).youtube,'待發布');
  assert.equal(f.history.length,2);
  f.run.id=50;
  f.run.newer=[{id:51,display_title:'publish · youtube · '+tag}];
  assert.equal(await f.apply('50',true),undefined);
  assert.equal(await f.apply('49'),undefined);
  f.comment({body:'<!-- video-release HttpsLockShort-bbbbbbb -->'});
  assert.equal(await f.apply('51'),undefined);
});
test('Only processed public upload moves to published',async()=>{
  for (const visibility of ['private','unlisted','public']) {
    const f=fixture('publish',visibility);
    const record=await f.apply();
    assert.equal(record.stage,visibility==='public'?'已發布':null);
    assert.equal(record.youtube,visibility==='public'?'已發布':'私人測試');
    assert.equal(f.issue.labels.some(l=>l.name==='youtube-published'),visibility==='public');
  }
});
test('Only actual send failures set failure label',async()=>{
  const f=fixture('publish');
  f.run.conclusion='failure';
  f.job.steps[2].conclusion='skipped';
  assert.equal(await f.apply(),undefined);
  f.job.steps[2].conclusion='failure';
  assert.equal((await f.apply()).stage,'發布異常');
  assert.equal(f.issue.labels.at(-1).name,'publish-failed');
});
test('Private test only changes YouTube field',async()=>{
  const writes=[];
  await sync(async (q,v)=>{
    if (!v) return {user:{projectV2:{title:'YPinLab Video Production',fields:{nodes:[
      {name:'YouTube',id:'yt',options:[{name:'私人測試',id:'test'}]}]}}}};
    if (v.issue) return {addProjectV2ItemById:{item:{id:'item'}}};
    writes.push(v.input.fieldId);
  },await fixture('publish').apply());
  assert.deepEqual(writes,['yt']);
});
