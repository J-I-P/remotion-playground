const states = {
  release: ['準備發布','prepare-publish','待發布'],
  preview: ['待確認','publish-ready','待發布'],
  public: ['已發布','youtube-published','已發布'],
  failure: ['發布異常','publish-failed','異常'],
  private: [null,null,'私人測試'],
  unlisted: [null,null,'私人測試']
};

function classify(run,jobs) {
  const success = run.conclusion === 'success';
  if (run.path === '.github/workflows/video-release.yml' && success) {
    const match = jobs.find(j=>j.conclusion==='success' && j.name.startsWith('release · '))?.name
      .match(/^release · ([\w-]+) · ([a-f0-9]{40})$/);
    if (match) return {tag:match[1]+'-'+match[2].slice(0,7),event:'release'};
  }
  if (run.path !== '.github/workflows/publish-video.yml') return;
  const match = run.display_title.match(/^(preview|publish) · youtube · ([\w-]+-[a-f0-9]{7})$/);
  if (!match) return;
  const [,mode,tag] = match;
  const job = jobs.find(j=>j.name==='upload' || j.name.startsWith('upload · '));
  const step = name=>job?.steps?.find(s=>s.name===name)?.conclusion;
  const send = step('Send confirmed video');
  if (mode==='preview' && success && send==='skipped' &&
      step('Check YouTube credentials and channel without uploading')==='success' &&
      step('Validate release and prepare confirmation')==='success') return {tag,event:'preview'};
  if (mode!=='publish') return;
  if (send==='failure') return {tag,event:'failure'};
  const visibility = job?.name.match(/^upload · (private|public|unlisted)$/)?.[1];
  if (success && send==='success' && visibility) return {tag,event:visibility};
}

async function track(github,repo,id,backfill=false) {
  if (!/^\d+$/.test(id)) throw Error('Invalid run ID');
  const {actions,repos,issues} = github.rest;
  const args = {...repo,run_id:Number(id)};
  const {data:run} = await actions.getWorkflowRun(args);
  if (run.event!=='workflow_dispatch' || run.head_branch!=='main' ||
      run.head_repository?.id!==run.repository.id || run.run_attempt!==1) return;
  const result = classify(run,(await actions.listJobsForWorkflowRun(args)).data.jobs);
  if (!result || (backfill && result.event!=='preview')) return;
  const {tag,event} = result;
  // A newer upload may predate this workflow and have no progress comment.
  if (backfill) {
    const recent = await github.paginate(actions.listWorkflowRuns,{
      ...repo,workflow_id:'publish-video.yml',branch:'main',event:'workflow_dispatch',
      created:'>='+run.created_at,per_page:100
    });
    if (recent.length>=1000 || recent.some(r=>r.id>run.id &&
        r.display_title.endsWith(' · youtube · '+tag))) return;
  }
  const {data:release} = await repos.getReleaseByTag({...repo,tag});
  const match = release.body?.match(/^待審影片 · #(\d+) · ([\w-]+) · ([a-f0-9]{40})\r?$/m);
  if (!match || release.draft || tag!==match[2]+'-'+match[3].slice(0,7) ||
      !release.assets.some(a=>a.name===match[2]+'-'+match[3]+'.mp4' && a.state==='uploaded')) return;
  const number = Number(match[1]);
  const target = {...repo,issue_number:number};
  const {data:issue} = await issues.get(target);
  const labels = issue.labels.map(l=>l.name);
  if (issue.pull_request || issue.state!=='open' || !labels.includes('video') ||
      labels.includes('published') || (backfill && !labels.includes('publish-ready'))) return;
  const comments = (await github.paginate(issues.listComments,{...target,per_page:100}))
    .filter(c=>c.user?.login==='github-actions[bot]');
  const latest = comments.filter(c=>c.body.startsWith('<!-- video-release ')).at(-1);
  if (!latest?.body.startsWith('<!-- video-release '+tag+' -->')) return;
  const marker = '<!-- publish-progress '+id+' '+tag+' -->';
  const prior = comments.filter(c=>c.body.startsWith('<!-- publish-progress '));
  if (prior.some(c=>Number(c.body.split(' ')[2])>Number(id))) return;
  if (labels.includes('youtube-published') && event!=='public') return;
  if (event==='release' && prior.some(c=>c.body.includes(' '+tag+' -->') && !c.body.startsWith(marker))) return;
  const [stage,label,youtube] = states[event];
  if (label) {
    if (!labels.includes(label)) await issues.addLabels({...target,labels:[label]});
    for (const name of ['prepare-publish','publish-ready','publish-failed']) {
      if (name!==label && labels.includes(name)) await issues.removeLabel({...target,name});
    }
  }
  if (!prior.some(c=>c.body.startsWith(marker))) {
    const detail = stage || (event==='private'?'私人測試':'不公開測試');
    await issues.createComment({...target,body:marker+'\n**'+detail+'** · ['+tag+']('+run.html_url+')'});
  }
  return {number,issueId:issue.node_id,stage,youtube};
}
module.exports = {classify,track};
