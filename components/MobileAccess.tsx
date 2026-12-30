'use client';
import {useEffect,useState} from 'react';
import {trackEvent} from '@/lib/analytics';
import type {Action} from '@/lib/mobile-events';
import type {Lang} from '@/lib/i18n';
import css from './MobileAccess.module.css';
const copy:Record<Lang,string[]>={
 zh:['下载安卓版','添加到主屏幕','安卓 7.0 以上 · APK 测试版 1.1','用 iPhone 的 Safari 打开本站首页，点「分享」→「添加到主屏幕」。如有「作为网页 App 打开」，请打开它，再点「添加」。','打开首页'],
 en:['Download for Android','Add to Home Screen','Android 7.0+ · APK beta 1.1','Open the homepage in Safari on iPhone. Tap Share → Add to Home Screen. Turn on Open as Web App if shown, then tap Add.','Open homepage'],
 es:['Descargar para Android','Añadir a inicio','Android 7.0+ · APK beta 1.1','Abre la página de inicio en Safari en el iPhone. Toca Compartir → Añadir a pantalla de inicio. Activa Abrir como app web si aparece y toca Añadir.','Abrir inicio'],
 fr:['Télécharger pour Android','Sur l’écran d’accueil','Android 7.0+ · APK bêta 1.1','Dans Safari sur iPhone, ouvrez l’accueil du site. Touchez Partager → Sur l’écran d’accueil. Activez l’ouverture en app web si proposée, puis touchez Ajouter.','Ouvrir l’accueil'],
 de:['Android herunterladen','Zum Home-Bildschirm','Android 7.0+ · APK Beta 1.1','Öffne die Startseite in Safari auf dem iPhone. Tippe auf Teilen → Zum Home-Bildschirm. Aktiviere ggf. Als Web-App öffnen und tippe auf Hinzufügen.','Zur Startseite'],
 ja:['Android 版を入手','ホーム画面に追加','Android 7.0 以上 · APK ベータ版 1.1','iPhone の Safari でトップページを開き、共有 → ホーム画面に追加をタップします。「Webアプリとして開く」があればオンにして追加します。','トップページへ'],
 ko:['Android 다운로드','홈 화면에 추가','Android 7.0 이상 · APK 베타 1.1','iPhone의 Safari에서 홈페이지를 열고 공유 → 홈 화면에 추가를 선택하세요. 웹 앱으로 열기가 보이면 켜고 추가를 누르세요.','홈으로']
};
function count(event:Action){
 if(location.hostname!=='ziwei-insight.com'&&location.hostname!=='www.ziwei-insight.com')return;
 let first=false;
 try{const k='ziwei_mobile_'+event;first=!localStorage.getItem(k);localStorage.setItem(k,'1')}catch{}
 void fetch('/api/mobile/events?event='+event+'&first='+Number(first),{method:'POST',credentials:'omit',referrerPolicy:'origin',keepalive:true}).catch(()=>{});
 trackEvent('mobile_'+event);
}
let launched=false;
export default function MobileAccess({lang}:{lang:Lang}){
 const [open,setOpen]=useState(false),[hidden,hide]=useState(false);
 const c=copy[lang];
 useEffect(()=>{
  const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const installed=(navigator as Navigator & {standalone?:boolean}).standalone||matchMedia('(display-mode: standalone)').matches;
  if(installed||/; wv\)/.test(navigator.userAgent))hide(true);
  if(ios&&installed&&!launched){launched=true;count('ios_launch')}
 },[]);
 if(hidden)return null;
 return <div className={css.box}>
 <div className={css.row}>
 <a href="/download/android" download="Ziwei-Android-1.1.0-beta.apk" onClick={()=>count('android_click')}>
 <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4"/></svg>
 <span>{c[0]}<small>{c[2]}</small></span></a>
 <button type="button" aria-controls="ios-guide" aria-expanded={open} onClick={()=>{if(!open)count('ios_guide');setOpen(!open)}}>
 <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 15V2M8 6l4-4 4 4M7 9H4v12h16V9h-3"/></svg>
 <span>iPhone<small>{c[1]} {open?'−':'＋'}</small></span></button>
 </div>
 <p id="ios-guide" hidden={!open}>{c[3]} <a href={'/?lang='+lang}>{c[4]} →</a></p>
 </div>
}
