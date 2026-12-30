// Input: Railway production app logs (JSON lines), filtered to the desired time range.
import {createInterface} from 'node:readline';
const totals=new Map(['android_click','apk_served','ios_guide','ios_launch'].map(e=>[e,{events:0,firstBrowser:0}]));
for await(const line of createInterface({input:process.stdin})){
 try{
  const row=JSON.parse(line);
  const data=row.category?row:row.attributes?.category?row.attributes:JSON.parse(row.message);
  if(data.category!=='mobile_access'||!totals.has(data.event))continue;
  const count=totals.get(data.event);count.events++;if(data.first===true||data.first==='true')count.firstBrowser++;
 }catch{}
}
totals.get('apk_served').firstBrowser=null;
console.table(Object.fromEntries(totals));
