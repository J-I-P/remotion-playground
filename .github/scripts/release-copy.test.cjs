const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {parse,notes,useCopy,release} = require('./release-copy.cjs');
const dir = __dirname + '/../../docs/copy/';
const sha = 'a'.repeat(40);
const id = 'DnsShort';
const file = id + '-' + sha + '.mp4';
const text = fs.readFileSync(dir + id + '.txt','utf8');

test('Copy survives release notes and CRLF for each composition',()=>{
  for (const path of fs.readdirSync(dir).filter(p=>p.endsWith('.txt'))) {
    const name = path.slice(0,-4);
    const raw = fs.readFileSync(dir+path,'utf8');
    const input = {platform:'youtube'};
    useCopy(input,notes(name,sha,raw).replaceAll('\n','\r\n'),{name:name+'-'+sha+'.mp4'});
    assert.equal(input.title,parse(raw).title);
    assert.equal(input.caption,parse(raw).caption);
  }
});

test('Legacy notes require manual copy and other versions are rejected',()=>{
  const input = {platform:'youtube'};
  assert.throws(()=>useCopy(input,'',{name:file}));
  assert.throws(()=>useCopy(input,notes(id,'b'.repeat(40),text),{name:file}));
  const manual = {...input,title:'title',caption:'manual'};
  useCopy(manual,'',{name:file});
  assert.equal(manual.caption,'manual');
});

test('Create once, comment once, refuse changes or a mismatched Issue',async t=>{
  const missing = ()=>{throw Object.assign(Error(),{status:404})};
  let record, uploads=0;
  const comments=[];
  const source={body:'- Composition　`DnsShort`',labels:[{name:'video'}]};
  const repos={
    getReleaseByTag:()=>record ? {data:record} : missing(),
    getCommit:()=>({data:{sha}}),
    createRelease:args=>({data:record={...args,id:1}}),
    uploadReleaseAsset:({name,data})=>{
      uploads++;
      assert.equal(record.draft,true);
      record.assets=[{name,size:data.length,state:'uploaded'}];
    },
    updateRelease:args=>({data:Object.assign(record,args,{html_url:'https://example.org'})})
  };
  const issues={get:()=>({data:source}),createComment:({body})=>comments.push({body,user:{login:'github-actions[bot]'}})};
  const github={rest:{repos,issues,git:{getRef:missing}},paginate:()=>comments};
  const core={summary:{addLink:()=>({write(){}})}};
  t.mock.method(fs,'readFileSync',path=>{
    assert.equal(path,'video-output/'+file);
    return Buffer.from('mock');
  });
  const run = copy=>release({github,context:{repo:{}},core},{id,sha,file,text:copy});
  await run(text);
  assert.equal(record.draft,false);
  assert.equal(record.body,notes(id,sha,text));
  await run(text);
  await assert.rejects(run(text+' #changed'),/differs/);
  source.body='Composition ID: PortShort';
  await assert.rejects(run(text),/matching Composition/);
  assert.equal(uploads,1);
  assert.equal(comments.length,1);
});
