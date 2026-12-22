import copy from './release-copy.cjs';
import {createHash} from 'node:crypto';
import {appendFileSync, readFileSync} from 'node:fs';
import {setTimeout as wait} from 'node:timers/promises';
import {pathToFileURL} from 'node:url';

const env = process.env;
const hash = data => createHash('sha256').update(data).digest('hex');
function check(ok, message) {
  if (!ok) throw new Error(message);
}
const summary = text => appendFileSync(env.GITHUB_STEP_SUMMARY, text + '\n');
const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const bearer = token => ({Authorization: 'Bearer ' + token});

async function request(url, options = {}) {
  const response = await fetch(url, {redirect:'error', signal:AbortSignal.timeout(300000), ...options});
  check(response.ok, new URL(url).hostname + ' HTTP ' + response.status);
  return response;
}
const json = async (...args) => (await request(...args)).json();

export function plan(input, asset, account, repo) {
  const {platform, release_tag: tag, title = '', caption, visibility, audience, mode} = input;
  check(['preview','publish'].includes(mode), 'Invalid mode');
  check(['youtube','instagram','threads'].includes(platform), 'Invalid platform');
  check(/^[\w-]+$/.test(account || ''), 'Configure ACCOUNT_ID in this platform environment');
  const match = asset.name.match(/^([\w-]+)-([a-f0-9]{40})\.mp4$/);
  check(match && tag === match[1] + '-' + match[2].slice(0,7), 'Release version mismatch');
  const url = 'https://github.com/' + repo + '/releases/download/' + tag + '/' + asset.name;
  check(asset.browser_download_url === url && asset.state === 'uploaded' && asset.size > 0 &&
    /^sha256:[a-f0-9]{64}$/.test(asset.digest), 'Expected one complete GitHub MP4 with digest');
  check(caption?.trim(), 'Missing caption');
  if (platform === 'youtube') {
    check(title.trim() && title.length <= 100 && !/[<>]/.test(title + caption) &&
      Buffer.byteLength(caption) <= 5000, 'Invalid YouTube title or description');
    check(['private','public','unlisted'].includes(visibility) &&
      ['general','made-for-kids'].includes(audience), 'Select YouTube visibility and audience');
  } else {
    check(/^\d+$/.test(account) && !title && [...caption].length <= (platform === 'threads' ? 500 : 2200),
      'Meta requires numeric user ID, empty title and valid caption length');
  }
  const details = [repo, account, tag, asset.id, asset.digest, platform, title, caption, visibility, audience];
  const code = 'PUBLISH-' + hash(JSON.stringify(details)).slice(0,16);
  if (mode === 'publish') check(input.confirmation === code, 'Run preview again and check confirmation');
  return {code, url};
}

export async function youtubeAuth(account, credentials) {
  const {CLIENT_ID, CLIENT_SECRET, REFRESH_TOKEN} = credentials;
  check(CLIENT_ID && CLIENT_SECRET && REFRESH_TOKEN, 'Missing YouTube credentials');
  const {access_token} = await json('https://oauth2.googleapis.com/token', {
    method:'POST', body:new URLSearchParams({client_id:CLIENT_ID, client_secret:CLIENT_SECRET,
      refresh_token:REFRESH_TOKEN, grant_type:'refresh_token'})
  });
  check(access_token, 'OAuth refresh failed');
  const headers = bearer(access_token);
  const channel = await json('https://www.googleapis.com/youtube/v3/channels?part=id&mine=true', {headers});
  check(channel.items?.length === 1 && channel.items[0].id === account, 'Wrong YouTube channel');
  return headers;
}

export async function youtube(input, video, account, credentials) {
  const headers = await youtubeAuth(account, credentials);
  const session = await request('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status&notifySubscribers=false', {
    method:'POST', headers:{...headers, 'Content-Type':'application/json',
      'X-Upload-Content-Type':'video/mp4', 'X-Upload-Content-Length':String(video.length)},
    body:JSON.stringify({snippet:{title:input.title, description:input.caption}, status:{
      privacyStatus:input.visibility, selfDeclaredMadeForKids:input.audience === 'made-for-kids'}})
  });
  const dest = new URL(session.headers.get('location'));
  check(dest.protocol === 'https:' && dest.hostname.endsWith('.googleapis.com'), 'Invalid upload host');
  const result = await json(dest, {method:'PUT', headers:{...headers,'Content-Type':'video/mp4'}, body:video});
  check(/^[\w-]+$/.test(result.id || ''), 'Missing YouTube receipt');
  const link = 'https://youtu.be/' + result.id;
  if (env.GITHUB_STEP_SUMMARY) summary('YouTube 已收到影片 ' + link + '。若後續檢查中斷，請先到 Studio 查看，避免重複上傳。');
  return verifyYoutube(result.id, input.visibility, headers);
}

export async function verifyYoutube(id, visibility, headers, pause = wait) {
  for (let attempt = 0; attempt < 30; attempt++) {
    const info = await json('https://www.googleapis.com/youtube/v3/videos?part=status&id=' + id, {headers});
    const status = info.items?.[0]?.status;
    if (status) {
      check(status.privacyStatus === visibility, 'Unexpected visibility. Check YouTube Studio before retrying');
      if (status.uploadStatus === 'processed') return 'https://youtu.be/' + id + ' · ' + visibility + ' · processed';
      check(status.uploadStatus === 'uploaded', 'Processing failed. Check YouTube Studio before retrying');
    }
    await pause(15000);
  }
  throw new Error('Processing still unconfirmed. Check YouTube Studio before retrying');
}

export async function meta(input, url, account, token, pause = wait) {
  check(token, 'Missing Meta access token');
  const ig = input.platform === 'instagram';
  const base = ig ? 'https://graph.instagram.com/v24.0/' : 'https://graph.threads.net/v1.0/';
  const headers = bearer(token);
  const post = (path, fields) => json(base + account + path, {
    method:'POST', headers, body:new URLSearchParams(fields)
  });
  const me = await json(base + 'me?fields=id', {headers});
  check(me.id === account, 'Wrong Meta account');
  const fields = ig ? {media_type:'REELS', caption:input.caption} : {media_type:'VIDEO', text:input.caption};
  const {id} = await post(ig ? '/media' : '/threads', {...fields, video_url:url});
  check(/^\d+$/.test(id), 'Missing container ID');
  const key = ig ? 'status_code' : 'status';
  for (let n=0; n<30; n++) {
    await pause(20000);
    const state = (await json(base + id + '?fields=' + key, {headers}))[key];
    if (state === 'FINISHED') {
      const result = await post(ig ? '/media_publish' : '/threads_publish', {creation_id:id});
      check(/^\d+$/.test(result.id), 'Missing publication receipt');
      return 'Media ID ' + result.id;
    }
    check(state === 'IN_PROGRESS', 'Check Meta container ' + id + ' before retrying');
  }
  throw new Error('Processing timed out, check container ' + id);
}

async function main(stage) {
  const input = JSON.parse(readFileSync(env.GITHUB_EVENT_PATH)).inputs;
  const {release_tag:tag, platform, mode} = input;
  check(env.GITHUB_REF === 'refs/heads/main' && env.GITHUB_EVENT_NAME === 'workflow_dispatch' &&
    /^[\w-]+-[a-f0-9]{7}$/.test(tag), 'Use manual dispatch from main with a release tag');
  const repo = env.GITHUB_REPOSITORY;
  const api = 'https://api.github.com/repos/' + repo;
  const account = env.ACCOUNT_ID;
  const file = env.RUNNER_TEMP + '/social-asset.json';
  if (stage === 'youtube-check') {
    check(platform === 'youtube' && mode === 'preview', 'Only for YouTube preview');
    await youtubeAuth(account, env);
    summary('YouTube OAuth 與目標頻道核對成功，未上傳。');
    return;
  }
  if (stage === 'plan') {
    const headers = bearer(env.GH_TOKEN);
    const release = await json(api + '/releases/tags/' + tag, {headers});
    const assets = release.assets.filter(a => a.name.endsWith('.mp4'));
    check(!release.draft && assets.length === 1, 'Expected exactly one released MP4');
    const asset = assets[0];
    copy.useCopy(input,release.body,asset);
    const {code,url} = plan(input, asset, account, repo);
    summary('### ' + platform + ' · ' + account + '\n[MP4](' + url + ') · ' + asset.digest);
    if (platform === 'youtube') summary(input.visibility + ' · ' + input.audience);
    else summary('依平台帳號設定發布，可能公開');
    summary('<pre>' + escape([input.title,input.caption].filter(Boolean).join('\n')) + '</pre>');
    if (mode === 'preview') return summary('確認無誤後使用 publish，輸入 `' + code + '`');
    check(env.GITHUB_RUN_ATTEMPT === '1', 'Never rerun a publication job');
    for (let page=1; ;page++) {
      const {workflow_runs:runs} = await json(api + '/actions/workflows/publish-video.yml/runs?per_page=100&page=' + page, {headers});
      check(!runs.some(r => r.conclusion === 'success' && r.display_title === 'publish · ' + platform + ' · ' + tag),
        'Already delivered for this platform and tag');
      if (runs.length < 100) break;
    }
    appendFileSync(file, JSON.stringify({asset,title:input.title,caption:input.caption}), {flag:'wx'});
    appendFileSync(env.GITHUB_OUTPUT, 'confirmed=true\n');
    return;
  }
  check(stage === 'send' && mode === 'publish', 'No publication requested');
  const {asset,title,caption} = JSON.parse(readFileSync(file));
  Object.assign(input,{title,caption});
  const {url} = plan(input, asset, account, repo);
  const response = await request(url, {redirect:'follow'});
  const video = Buffer.from(await response.arrayBuffer());
  check(video.length === asset.size && 'sha256:' + hash(video) === asset.digest, 'MP4 changed');
  const receipt = platform === 'youtube' ? await youtube(input, video, account, env)
    : await meta(input, response.url, account, env.ACCESS_TOKEN);
  summary('平台已接受 · ' + receipt + '。請到平台確認處理與可見性。');
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv[2]).catch(error => {
    console.error(error.constructor === Error ? error.message : 'Request failed. Check platform status before retrying.');
    process.exitCode = 1;
  });
}
