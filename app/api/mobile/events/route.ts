import {actions,recordMobile} from '@/lib/mobile-events';
export async function POST(req:Request){
 const u=new URL(req.url);
 const src=req.headers.get('origin');
 if(!src||!['https://ziwei-insight.com','https://www.ziwei-insight.com'].includes(src)
    ||req.headers.get('sec-fetch-site')==='cross-site')return new Response(null,{status:403});
 const event=actions.find(e=>e===u.searchParams.get('event'));
 if(!event)return new Response(null,{status:400});
 recordMobile(event,u.searchParams.get('first')==='1');
 return new Response(null,{status:204});
}
