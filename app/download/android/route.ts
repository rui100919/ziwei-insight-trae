import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {recordMobile} from '@/lib/mobile-events';
export const dynamic='force-dynamic';
const filename='Ziwei-Android-1.1.0-beta.apk';
const digest='b34c23bdbfef660ae71ca6197361e6907bf0985153cf68129be363e85aaeed64';
async function download(req:Request,head:boolean){
 const data=await readFile(join(process.cwd(),'releases',filename));
 if(createHash('sha256').update(data).digest('hex')!==digest)return new Response(null,{status:503});
 const headers={'Content-Type':'application/vnd.android.package-archive','Content-Disposition':'attachment; filename="'+filename+'"',
 'Content-Length':String(data.length),'Cache-Control':'private, no-store, no-transform','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex','X-APK-SHA256':digest};
 if(!head&&!/prefetch/i.test([req.headers.get('purpose'),req.headers.get('sec-purpose')].join(' '))&&!/bot|crawler|spider|curl|wget/i.test(req.headers.get('user-agent')||''))recordMobile('apk_served');
 return new Response(head?null:new Uint8Array(data),{headers});
}
export function GET(req:Request){return download(req,false)}
export function HEAD(req:Request){return download(req,true)}
