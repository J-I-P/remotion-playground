const marker = '<!-- ypinlab-youtube-v1 -->';
const end = '<!-- /ypinlab-youtube-v1 -->';

function parse(text) {
  const [source,title,blank,...lines] = text.replaceAll('\r\n','\n').trim().split('\n');
  const issue = Number(/^Issue #([1-9]\d*)$/.exec(source)?.[1]);
  const caption = lines.join('\n').trim();
  if (!Number.isSafeInteger(issue) || !title?.trim() || title.length > 100 || blank !== '' ||
      !caption || Buffer.byteLength(caption) > 5000 || /[<>]|\x60{3}/.test(title + caption))
    throw Error('Expected Issue #number, YouTube title, blank line and description. See docs/video-publish.md');
  return {issue,title:title.trim(),caption};
}

function notes(id,sha,text) {
  const {issue,title,caption} = parse(text);
  return [
    '待審影片 · #' + issue + ' · ' + id + ' · ' + sha,
    '', '## YouTube 文案草稿', '', marker, '```text',
    'Issue #' + issue, title, '', caption, '```', end
  ].join('\n');
}

function useCopy(input,body,asset) {
  if (input.platform !== 'youtube' || input.title || input.caption) return;
  const [prefix,block,...extra] = (body || '').replaceAll('\r\n','\n').split(marker);
  const match = asset.name.match(/^([\w-]+)-([a-f0-9]{40})\.mp4$/);
  const content = block?.match(/^\n```text\n([\s\S]+?)\n```\n<!-- \/ypinlab-youtube-v1 -->/);
  if (!match || !content || extra.length || !prefix.includes(' · ' + match[1] + ' · ' + match[2]))
    throw Error('No matching YouTube copy. Provide title and caption together.');
  const {title,caption} = parse(content[1]);
  Object.assign(input,{title,caption});
}

async function release({github,context,core}, {id,sha,file,text}) {
  if (file !== id + '-' + sha + '.mp4' || !/^[A-Za-z0-9][\w-]{0,99}$/.test(id) || !/^[a-f0-9]{40}$/.test(sha)) throw Error('Invalid version');
  const repo = context.repo;
  const tag = id + '-' + sha.slice(0,7);
  const {issue} = parse(text);
  const args = {...repo,issue_number:issue};
  const {data:source} = await github.rest.issues.get(args);
  const history = await github.paginate(github.rest.issues.listComments,{...args,per_page:100});
  const linked = history.some(c=>c.user?.login==='github-actions[bot]' &&
    c.body.match(/^<!-- video-progress pr=\d+ id=([\w-]+) -->/)?.[1]===id);
  const declared = source.body?.match(/^[- ]*Composition(?: ID)?[ \t：:　]+`?([\w-]+)`?[ \t]*$/m)?.[1];
  if (source.pull_request || !source.labels.some(l=>l.name==='video') ||
      (declared ? declared !== id : !linked))
    throw Error('Expected a video Issue with matching Composition or linked PR progress record');
  const body = notes(id,sha,text);
  const api = github.rest.repos;
  let existing;
  try { existing = (await api.getReleaseByTag({...repo,tag})).data; }
  catch (e) { if (e.status !== 404) throw e; }
  let url;
  if (existing) {
    if ((existing.body || '').replaceAll('\r\n','\n').trim() !== body ||
        !existing.assets.some(a=>a.name===file && a.size>0 && a.state==='uploaded'))
      throw Error('Existing release differs or is incomplete. Inspect it before retrying. No files overwritten.');
    url = existing.html_url;
  } else {
    const {data:commit} = await api.getCommit({...repo,ref:sha});
    if (commit.sha !== sha) throw Error('Commit mismatch');
    let ref;
    try { ref = await github.rest.git.getRef({...repo,ref:'tags/'+tag}); }
    catch (e) { if (e.status !== 404) throw e; }
    if (ref) {
      const {data:target}=await api.getCommit({...repo,ref:'refs/tags/'+tag});
      if (target.sha !== sha) throw Error('Tag points elsewhere');
    }
    const {data:draft} = await api.createRelease({...repo,tag_name:tag,target_commitish:sha,
      name:id+' · '+sha.slice(0,7),body,draft:true,prerelease:true});
    const data = require('node:fs').readFileSync('video-output/' + file);
    await api.uploadReleaseAsset({...repo,release_id:draft.id,name:file,data,
      headers:{'content-type':'video/mp4','content-length':data.length}});
    url = (await api.updateRelease({...repo,release_id:draft.id,draft:false,prerelease:true})).data.html_url;
  }
  const key = '<!-- video-release '+tag+' -->';
  if (!history.some(c=>c.user?.login==='github-actions[bot]' && c.body.startsWith(key)))
    await github.rest.issues.createComment({...args,body:key+'\n[待審影片與 YouTube 文案草稿 · '+tag+']('+url+')\n\n尚未上傳社群。'});
  await core.summary.addLink(tag,url).write();
}
module.exports = {parse,notes,useCopy,release};
