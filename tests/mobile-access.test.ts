import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {GET,HEAD} from '../app/download/android/route';
import {POST} from '../app/api/mobile/events/route';
const site='https://ziwei-insight.com';
test('anonymous Android payload is the approved APK; HEAD is empty',async()=>{
 const req=new Request(site+'/download/android');
 const res=await GET(req);
 assert.equal(res.status,200);
 assert.equal(res.headers.get('content-type'),'application/vnd.android.package-archive');
 assert.match(res.headers.get('content-disposition')!,/^attachment/);
 assert.equal(createHash('sha256').update(new Uint8Array(await res.arrayBuffer())).digest('hex'),'b34c23bdbfef660ae71ca6197361e6907bf0985153cf68129be363e85aaeed64');
 assert.equal((await HEAD(req)).body,null);
});
test('only known same-site client events are accepted; clients cannot claim a served file',async()=>{
 const send=async(event:string,origin=site)=>(await POST(new Request(site+'/api/mobile/events?event='+event,{method:'POST',headers:{origin}}))).status;
 for(const e of ['android_click','ios_guide','ios_launch'])assert.equal(await send(e),204);
 assert.equal(await send('apk_served'),400);
 assert.equal(await send('android_click','https://example.org'),403);
});
