import 'server-only';
import { createHash, randomBytes } from 'node:crypto';
import { mkdir,readFile,writeFile,unlink } from 'node:fs/promises';
import { join } from 'node:path';
import { createAdmin } from '@/lib/supabase/admin';
import { dateAt, shift, validNatal } from './engine';
import { isValidTimeZone } from '@/lib/time';
import { isLang } from '@/lib/i18n';
import type { Subscription } from './calendar';
const preview=()=>process.env.DAILY_CALENDAR_PREVIEW==='1'&&(process.env.NEXT_PUBLIC_SITE_URL||'').replace(/\/$/,'')!=='https://ziwei-insight.com';
const directory=()=>process.env.DAILY_PREVIEW_STORE||'/tmp/ziwei-daily-isolated';
const previewPath=(id:string)=>join(directory(),id+'.json');
const hash=(token:string)=>createHash('sha256').update(token).digest('hex');
export function validToken(t:string){return /^[A-Za-z0-9_-]{43}$/.test(t)}
export async function createSub(input:unknown){if(!input||typeof input!=='object')throw Error('input');const x=input as Record<string,unknown>;if(!validNatal(x.natal)||!isLang(x.lang)||typeof x.zone!=='string'||!isValidTimeZone(x.zone)||(x.reminder!=='morning'&&x.reminder!=='evening')||(x.daysAhead!==undefined&&x.daysAhead!==7&&x.daysAhead!==30))throw Error('input');const token=randomBytes(32).toString('base64url');const id=hash(token);const now=new Date();const {year,month,day,hour,uncertain}=x.natal;const s:Subscription={id,natal:{year,month,day,hour,uncertain},lang:x.lang,zone:x.zone,start:dateAt(now,x.zone),reminder:x.reminder,created:now.toISOString(),daysAhead:x.daysAhead===7?7:30};if(preview()){await mkdir(directory(),{recursive:true,mode:0o700});await writeFile(previewPath(id),JSON.stringify(s),{flag:'wx',mode:0o600})}else{const {error}=await createAdmin().from('daily_calendar_trials').insert({id,payload:s});if(error)throw Error('store')}return {token,expires:shift(s.start,30)}}
export async function findSub(token:string):Promise<Subscription|null>{if(!validToken(token))return null;const id=hash(token);if(preview()){try{return JSON.parse(await readFile(previewPath(id),'utf8')) as Subscription}catch(e){if((e as NodeJS.ErrnoException).code==='ENOENT')return null;throw e}}const {data,error}=await createAdmin().from('daily_calendar_trials').select('payload').eq('id',id).maybeSingle();if(error)throw Error('store');return data?.payload as Subscription||null}
export async function revokeSub(token:string){if(!validToken(token))return;if(preview()){try{await unlink(previewPath(hash(token)))}catch(e){if((e as NodeJS.ErrnoException).code!=='ENOENT')throw e}return}const {error}=await createAdmin().from('daily_calendar_trials').delete().eq('id',hash(token));if(error)throw Error('store')}
