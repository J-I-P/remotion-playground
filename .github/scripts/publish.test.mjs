import {test} from 'node:test';
import assert from 'node:assert/strict';
import {plan,meta,youtube,youtubeAuth,verifyYoutube} from './publish.mjs';

const input = {mode:'preview', platform:'youtube', title:'DNS', caption:'測試', visibility:'private',
  audience:'general', release_tag:'DnsShort-abcdef0'};
const asset = {name:'DnsShort-abcdef0' + 'a'.repeat(33) + '.mp4', digest:'sha256:' + 'a'.repeat(64),
  size:15, id:42, state:'uploaded'};
asset.browser_download_url = 'https://github.com/a/b/releases/download/' + input.release_tag + '/' + asset.name;
const preview = (args, file=asset, account='123') => plan(args, file, account, 'a/b');

test('Confirmation binds file, destination, metadata and audience', () => {
  const publish = {...input,mode:'publish',confirmation:preview(input).code};
  preview(publish);
  for (const change of [{caption:'x'}, {visibility:'public'}, {audience:'made-for-kids'}, {confirmation:''}])
    assert.throws(() => preview({...publish,...change}));
  assert.throws(() => preview(publish, asset, '321'));
  assert.throws(() => preview(publish, {...asset,id:43}));
  assert.throws(() => preview(input, {...asset,name:'PortShort.mp4'}));
  assert.throws(() => preview({...input,audience:'unspecified'}));
  assert.throws(() => preview({...input,platform:'threads',title:'',caption:'x'.repeat(501)}));
});

function mock(t, responses) {
  const requests = [];
  t.mock.method(globalThis,'fetch', async (url,options) => {
    requests.push({url:String(url), ...options});
    assert.ok(responses.length);
    const item = responses.shift();
    return item instanceof Response ? item : Response.json(item);
  });
  return requests;
}
for (const platform of ['threads','instagram']) {
  const ig = platform === 'instagram';
  const key = ig ? 'status_code' : 'status';
  test(platform + ' waits for processing then publishes once', async t => {
    const calls = mock(t,[{id:'123'}, {id:'456'}, {[key]:'IN_PROGRESS'}, {[key]:'FINISHED'}, {id:'789'}]);
    const result = await meta({...input,platform}, 'https://example.org/file', '123', 'fake', async()=>{});
    assert.match(result,/789/);
    assert.equal(calls.length,5);
    assert.equal(calls[1].body.get('media_type'),ig?'REELS':'VIDEO');
    assert.equal(calls[4].body.get('creation_id'),'456');
    assert.ok(calls[4].url.endsWith(ig?'/media_publish':'/threads_publish'));
  });
  test(platform + ' stops on processing error', async t => {
    const calls = mock(t,[{id:'123'}, {id:'456'}, {[key]:'ERROR'}]);
    await assert.rejects(meta({...input,platform},'url','123','fake',async()=>{}),/container/);
    assert.equal(calls.length,3);
  });
}
test('YouTube sends approved metadata and media', async t => {
  const calls = mock(t,[{access_token:'fake'}, {items:[{id:'123'}]},
    new Response(null,{headers:{location:'https://www.googleapis.com/session'}}),
    {id:'example',status:{privacyStatus:'private',uploadStatus:'uploaded'}},
    {items:[{status:{privacyStatus:'private',uploadStatus:'processed'}}]}]);
  const receipt = await youtube(input,Buffer.from('mp4'),'123',{CLIENT_ID:'a',CLIENT_SECRET:'b',REFRESH_TOKEN:'c'});
  assert.match(receipt,/private/);
  assert.equal(JSON.parse(calls[2].body).status.selfDeclaredMadeForKids,false);
  assert.equal(calls[3].method,'PUT');
});
test('Wrong Meta account stops before container creation',async t=>{
  const calls=mock(t,[{id:'999'}]);
  await assert.rejects(meta({platform:'threads'},'url','123','fake'),/Wrong/);
  assert.equal(calls.length,1);
});
test('YouTube preview refreshes credentials and checks channel without creating a video', async t => {
  const requests = mock(t,[{access_token:'fake'}, {items:[{id:'123'}]}]);
  await youtubeAuth('123',{CLIENT_ID:'a',CLIENT_SECRET:'b',REFRESH_TOKEN:'c'});
  assert.equal(requests.length,2);
  assert.match(requests[1].url,/channels.*mine=true/);
});
test('YouTube blocks mismatched channels before upload',async t => {
  const requests = mock(t,[{access_token:'fake'},{items:[{id:'456'}]}]);
  await assert.rejects(youtube(input,Buffer.alloc(0),'123',{CLIENT_ID:'a',CLIENT_SECRET:'b',REFRESH_TOKEN:'c'}),/Wrong/);
  assert.equal(requests.length,2);
});
test('YouTube waits for processing without resending the MP4',async t=>{
  mock(t,['uploaded','processed'].map(uploadStatus=>({items:[{status:{privacyStatus:'private',uploadStatus}}]})));
  assert.match(await verifyYoutube('abc','private',{},async()=>{}),/processed/);
});
for (const [privacyStatus,uploadStatus] of [['private','rejected'],['public','processed']]) {
  test('YouTube fails on '+privacyStatus+' '+uploadStatus, async t=>{
    mock(t,[{items:[{status:{privacyStatus,uploadStatus}}]}]);
    await assert.rejects(verifyYoutube('abc','private',{}),/Studio/);
  });
}

test('Changing release copy after preview invalidates confirmation', async () => {
  const {default:copy} = await import('./release-copy.cjs');
  const resolve = caption => {
    const args = {...input,title:'',caption:''};
    const body = copy.notes('DnsShort',asset.name.slice(-44,-4),'Issue #40\nDNS\n\n'+caption);
    copy.useCopy(args,body,asset);
    return args;
  };
  const confirmation = preview(resolve('第一版')).code;
  assert.throws(()=>preview({...resolve('第二版'),mode:'publish',confirmation}));
});
