export const actions=['android_click','ios_guide','ios_launch'] as const;
export type Action=typeof actions[number];
export function recordMobile(event:Action|'apk_served',first=false) {
 if(process.env.RAILWAY_ENVIRONMENT_NAME!=='production')return;
 console.info(JSON.stringify({category:'mobile_access',event,first,version:'1.1.0',date:new Date().toISOString().slice(0,10)}));
}
