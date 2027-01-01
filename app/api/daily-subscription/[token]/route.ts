import { findSub,revokeSub } from '@/lib/daily/subscriptions';
import { ics } from '@/lib/daily/calendar';
export const runtime='nodejs';
export const dynamic='force-dynamic';
const headers={'Content-Type':'text/calendar; charset=utf-8','Cache-Control':'private, no-store','X-Robots-Tag':'noindex, nofollow','Referrer-Policy':'no-referrer'};
type C={params:Promise<{token:string}>};
export async function GET(_:Request,{params}:C){try{const s=await findSub((await params).token);if(!s)return new Response('BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Zi Wei Insight//Daily BaZi//EN\r\nEND:VCALENDAR\r\n',{status:200,headers});return new Response(ics(s),{headers})}catch{return new Response(null,{status:503,headers})}}
export async function DELETE(req:Request,{params}:C){const base=(process.env.NEXT_PUBLIC_SITE_URL||new URL(req.url).origin).replace(/\/$/,'');if(req.headers.get('origin')!==base)return new Response(null,{status:403});try{await revokeSub((await params).token);return new Response(null,{status:204,headers})}catch{return new Response(null,{status:503,headers})}}
