
'use strict';
const STARS={
'Zi Wei':['You may be inclined to take responsibility when nobody is steering the group. That can bring direction, but you can end up carrying too much.','When does taking charge help, and when would asking for help work better?'],
'Tian Ji':['You may spot alternate routes quickly. That can help you adapt, but too many possibilities can delay the first decision.','What is one small test that would let you stop comparing options?'],
'Tai Yang':['You may be quick to make your effort visible and help someone else move forward. That can be energising, but it can also draw on time you intended to keep.','Which kind of helping leaves you energised rather than stretched?'],
'Wu Qu':['You may prefer concrete goals and evidence that a task is moving. That can get things done, though a slower conversation can feel less useful than it really is.','When is a clear target helpful, and when do people need time to talk first?'],
'Tian Tong':['You may first look for a way to keep things pleasant. That can make people feel welcome, but it can delay saying what needs to change.','What is one uncomfortable thing you could say kindly?'],
'Lian Zhen':['You may care about boundaries and who sets the terms. That can give you focus, but an unclear role can take more energy than the work itself.','Which expectation would be easier to deal with if it were said out loud?'],
'Tian Fu':['You may start by checking what resources are already available. That can make plans dependable, but it can make an unfamiliar approach seem riskier than it is.','What could you safely try without giving up what already works?'],
'Tai Yin':['You may notice details quietly before bringing them into the conversation. That can lead to thoughtful choices, but others may not know what you have noticed.','What would change if you shared an early observation rather than waiting?'],
'Tan Lang':['You may get curious when a new opportunity appears. That can help you explore, but new choices can crowd out the ones you already care about.','Which opportunity still feels worthwhile after a day away from it?'],
'Ju Men':['Picture being given an unclear task. You might ask two or three questions before agreeing. That can reveal an assumption others missed, but it may slow a quick decision.','When did a good question save you work, and when would one question have been enough?'],
'Tian Xiang':['You may start by working out what is fair to the people involved. That can help a group cooperate, but you may put off stating your own preference.','What would be fair to the group and still honest about what you want?'],
'Tian Liang':['You may notice when a rule or a decision leaves somebody exposed. That can make you protective, but you may feel responsible for situations you did not create.','Where is your help welcome, and where can you step back?'],
'Qi Sha':['You may act decisively once a problem is clear. That can help in a messy situation, but a choice that feels obvious to you might still need explaining to others.','What is one reason you can share before moving ahead?'],
'Po Jun':['You may be drawn to rebuilding something that has stopped working rather than fixing it in small ways. That can open new options, but it can discard parts that still help.','What one useful part would you keep before starting over?']
};
const ZH = document.documentElement.lang === 'zh-CN';
const CHINESE = {
 'Zi Wei':['紫微','开会没人拍板时，你可能先把任务分清、定个方向。有主见是好事，也不用每次都自己扛。'],
 'Tian Ji':['天机','遇到堵点，你常能想到另一条路。办法多是优势，不过先试一个，往往比一直比较省时间。'],
 'Tai Yang':['太阳','别人遇到难处，你可能愿意先上前搭把手。帮人能带来成就感，也别忘了留出自己的时间。'],
 'Wu Qu':['武曲','接手任务时，你重视目标和进度。这个习惯让事情落地，也要给还在梳理想法的人留一点时间。'],
 'Tian Tong':['天同','觉得气氛紧时，你可能先想办法让大家放松。和气有用，该说的问题也可以温和地说出来。'],
 'Lian Zhen':['廉贞','合作开始前，你可能想先讲清谁负责、哪些事能商量。边界清楚就能专心做，不用一直猜。'],
 'Tian Fu':['天府','拿到新计划，你会先看看人手、预算和时间够不够。稳妥是长处，也可以留一点余地做小尝试。'],
 'Tai Yin':['太阴','开会时你可能先听、先记，散会后才想到大家漏掉了什么。把观察早点说出来，别人比较容易接上。'],
 'Tan Lang':['贪狼','碰到新项目，你容易看到它好玩的地方。想试可以，先看看它还值不值得挤掉你原本要做的事。'],
 'Ju Men':['巨门','同事交来一件没说清的事，你可能会问：「你希望最后做成什么样？」问清标准能少返工；已经说清了，再追问几轮也会拖慢进度。'],
 'Tian Xiang':['天相','分配任务或资源时，你可能很在意大家有没有被公平对待。照顾各方的同时，也可以直接说出自己的想法。'],
 'Tian Liang':['天梁','发现有人吃亏时，你可能愿意替对方说句话。能看见这个问题是长处，但不必把每个人的难题都扛过来。'],
 'Qi Sha':['七杀','状况看清后，你可能很快就想行动。带着别人一起做时，先说一句为什么选这条路，别人更容易跟上。'],
 'Po Jun':['破军','旧方法不好用时，你可能宁愿重来。重做之前先问一句：原来有没有哪一部分其实值得保留？']
};
const ALIASES = {'天機':'天机','太陽':'太阳','廉貞':'廉贞','太陰':'太阴','貪狼':'贪狼','巨門':'巨门','七殺':'七杀'};
const STATUS_ZH = {
 'Tap one corner of the Life box in the image.':'请点命宫方格的一个角。',
 'Original restored. Select the Life box or read an image that is already cropped.':'已恢复原图。整张盘请先圈选命宫。',
 'Now tap the opposite corner of the same box.':'再点同一个方格的对角。',
 'That selection is too small. Tap two opposite corners of the Life box.':'选区太小，请点命宫的两个对角。',
 'Box selected. Read this crop or restore the original.':'已圈好命宫，可以开始识别。',
 'Nothing selected.':'尚未选择图片。',
 'Fictional image loaded. Select Read the image to test recognition.':'已载入虚构样品。点「识别截图」试一下。',
 'Choose a PNG, JPG or WebP image no larger than 10 MB.':'请选择不超过 10 MB 的 PNG、JPG 或 WebP 图片。',
 'Image ready. Select the Life box if this shows the whole chart.':'图片已就绪。如果选的是整张盘，请先圈出命宫。',
 'Could not open this image. Save it as PNG or JPG and try again.':'图片没能打开。试试存成 PNG 或 JPG 再选一次。',
 'I could not confidently see the Life label. Crop closer or choose a star manually.':'没能确认「命宫」两个字。请圈小一点，或手动选星。',
 'I can see more than one palace label. Crop to the Life box so I do not mix up placements.':'图里不止一个宫位。请只圈命宫，以免把别宫的星认进来。',
 'More than one supported star was found. Compare against the image and select the one you want to read.':'发现不止一颗主星。请对照原图，手动选一颗先读。',
 'No supported star was clear enough to suggest. Compare against the image and choose manually.':'没能读清主星。请对照原图，手动选星。',
 'Loading the on-device reader…':'正在加载本机识别…',
 'The reader did not finish. You can choose a star manually without uploading anything.':'识别没有完成。你可以直接手动选星，不用上传资料。'
};
const $=id=>document.getElementById(id), preview=$('preview'), ctx=preview.getContext('2d'), note=$('status'), star=$('star'), scan=$('scan');
for(const name of Object.keys(STARS))star.add(new Option(ZH ? CHINESE[name][0]+' · '+name : name,name));
const notifyParent=(kind, value)=>{if(parent!==window)parent.postMessage({channel:'ziwei-screenshot-v1',kind,value},location.origin)};
new ResizeObserver(()=>notifyParent('resize',Math.ceil(document.body.getBoundingClientRect().height)+4)).observe(document.body);
let inputType='manual';
let generation=0, worker=null, busy=false, hasImage=false, libPromise=null, original=null, picking=false, corner=null;
const setStatus=t=>{note.textContent=ZH ? (STATUS_ZH[t]||t) : t};
function invalidate(){
 generation++; inputType='manual'; $('ocr-language').disabled=false; if(worker){void worker.terminate().catch(()=>{});worker=null}
 busy=false;hasImage=false;scan.disabled=true;$('crop').disabled=true;$('restore').hidden=true;original=null;picking=false;corner=null;preview.style.cursor='';preview.hidden=true;ctx.clearRect(0,0,preview.width,preview.height);star.value='';$('explain').disabled=true;$('answer').hidden=true;
}
function refresh(){if(!hasImage)return;preview.hidden=false;scan.disabled=false;$('crop').disabled=false}
function copyOriginal(){
 original=document.createElement('canvas');original.width=preview.width;original.height=preview.height;
 original.getContext('2d').drawImage(preview,0,0);
}
function restoreImage(){
 preview.width=original.width;preview.height=original.height;ctx.drawImage(original,0,0);
}
$('crop').onclick=()=>{
 if(!hasImage||busy)return;
 if(!original)copyOriginal();restoreImage();
 picking=true;corner=null;scan.disabled=true;preview.style.cursor='crosshair';$('restore').hidden=false;
 star.value='';star.onchange();
 setStatus('Tap one corner of the Life box in the image.');
};
$('restore').onclick=()=>{
 if(!original||busy)return;
 restoreImage();picking=false;corner=null;preview.style.cursor='';$('restore').hidden=true;scan.disabled=false;
 star.value='';star.onchange();setStatus('Original restored. Select the Life box or read an image that is already cropped.');
};
preview.onclick=event=>{
 if(!picking)return;
 const rect=preview.getBoundingClientRect();
 const xScale=preview.width/rect.width,yScale=preview.height/rect.height;
 const point=[Math.round((event.clientX-rect.left)*xScale),Math.round((event.clientY-rect.top)*yScale)];
 if(!corner){corner=point;ctx.fillStyle='#b54b00';ctx.fillRect(point[0]-6,point[1]-6,12,12);setStatus('Now tap the opposite corner of the same box.');return}
 const x=Math.max(0,Math.min(corner[0],point[0])),y=Math.max(0,Math.min(corner[1],point[1]));
 const width=Math.min(preview.width-x,Math.abs(point[0]-corner[0])),height=Math.min(preview.height-y,Math.abs(point[1]-corner[1]));
 if(width<35||height<35){corner=null;restoreImage();setStatus('That selection is too small. Tap two opposite corners of the Life box.');return}
 preview.width=width;preview.height=height;ctx.drawImage(original,x,y,width,height,0,0,width,height);
 picking=false;corner=null;preview.style.cursor='';scan.disabled=false;
 setStatus('Box selected. Read this crop or restore the original.');
};
$('clear').onclick=()=>{invalidate();$('image').value='';setStatus('Nothing selected.')};
$('sample').onclick=()=>{
 invalidate();$('image').value='';preview.width=900;preview.height=410;
 ctx.fillStyle='#fff';ctx.fillRect(0,0,900,410);ctx.strokeStyle='#333';ctx.lineWidth=5;ctx.strokeRect(24,24,852,362);
 const mode=$('ocr-language').value;
 ctx.fillStyle='#111';ctx.font='bold 64px Arial, sans-serif';
 ctx.fillText(mode==='eng'?'Life Palace':mode==='chi_tra'?'命宮':'命宫',62,132);
 ctx.font='60px Arial, sans-serif';ctx.fillText(mode==='eng'?'Ju Men':mode==='chi_tra'?'巨門':'巨门',62,230);
 ctx.font='30px Arial, sans-serif';ctx.fillText(mode==='eng'?'Fictional example':mode==='chi_tra'?'虛構範例':'虚构样品',62,326);
 hasImage=true;inputType='sample';refresh();setStatus('Fictional image loaded. Select Read the image to test recognition.');
};
$('image').onchange=async()=>{
 invalidate();const pick=generation;const file=$('image').files[0];
 if(!file){setStatus('Nothing selected.');return}
 if(!/^image\/(png|jpeg|webp)$/.test(file.type)||file.size>10*1024*1024){setStatus('Choose a PNG, JPG or WebP image no larger than 10 MB.');return}
 const url=URL.createObjectURL(file);
 try{const im=new Image();im.src=url;await im.decode();if(generation!==pick)return;
 const scale=Math.min(1,1600/Math.max(im.naturalWidth,im.naturalHeight));preview.width=Math.max(1,Math.round(im.naturalWidth*scale));preview.height=Math.max(1,Math.round(im.naturalHeight*scale));
 ctx.fillStyle='#fff';ctx.fillRect(0,0,preview.width,preview.height);ctx.drawImage(im,0,0,preview.width,preview.height);
 hasImage=true;inputType='image';refresh();setStatus('Image ready. Select the Life box if this shows the whole chart.');
 }catch{if(generation===pick)setStatus('Could not open this image. Save it as PNG or JPG and try again.')}finally{URL.revokeObjectURL(url)}
};
function loadEngine(){
 if(window.Tesseract)return Promise.resolve();
 if(!libPromise)libPromise=new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='/tools/ziwei-screenshot/assets/tesseract.min.js';s.onload=resolve;s.onerror=()=>{libPromise=null;s.remove();reject(new Error('OCR download failed'))};document.head.append(s)});
 return libPromise;
}
function detect(text,confidence){
 const words=text.toLowerCase().replace(/[^a-z]/g,' ').replace(/\s+/g,' ').trim();
 let han=text.normalize('NFKC').replace(/[^\p{Script=Han}]/gu,'');
 for(const [from,to] of Object.entries(ALIASES)) han=han.replaceAll(from,to);
 if(/\b(career|wealth|siblings|partner|children|health|friends|parents|travel|home|mind)\b/.test(words)||/(兄弟|夫妻|子女|财帛|財帛|疾厄|迁移|遷移|交友|仆役|僕役|官禄|官祿|事业宫|事業宮|田宅|福德|父母)/.test(han))return {error:'I can see more than one palace label. Crop to the Life box so I do not mix up placements.'};
 if(confidence<60||(!/(^| )(life palace|life|core self|ming gong)( |$)/.test(words)&&!/(命[宫宮])/.test(han)))return {retryCrop:true,error:'I could not confidently see the Life label. Crop closer or choose a star manually.'};
 const candidates=Object.keys(STARS).filter(name=>new RegExp('(^| )'+name.toLowerCase().replace(' ',' ?')+'( |$)').test(words)||han.includes(CHINESE[name][0]));
 if(candidates.length!==1)return {error:candidates.length?'More than one supported star was found. Compare against the image and select the one you want to read.':'No supported star was clear enough to suggest. Compare against the image and choose manually.'};
 return {name:candidates[0]};
}
scan.onclick=async()=>{
 if(!hasImage||busy||picking)return;
 busy=true;scan.disabled=true;$('ocr-language').disabled=true;$('crop').disabled=true;star.value='';star.onchange();const run=generation;let w;let timer;
 const timeout=new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('OCR timed out')),75000)});
 const job=async()=>{
  setStatus('Loading the on-device reader…');await loadEngine();if(run!==generation)return null;
  w=await window.Tesseract.createWorker($('ocr-language').value,1,{workerPath:'/tools/ziwei-screenshot/assets/worker.min.js',corePath:'/tools/ziwei-screenshot/assets/tesseract-core-lstm.wasm.js',langPath:'/tools/ziwei-screenshot/assets',cacheMethod:'none',logger:m=>{if(run===generation&&m.status==='recognizing text')setStatus((ZH?'正在识别… ':'Reading the image… ')+Math.round(100*m.progress)+'%')}});
  if(run!==generation||!busy){await w.terminate();return null}worker=w;
  await w.setParameters({tessedit_pageseg_mode:'6'});
  let res=await w.recognize(preview);
  const first=detect(res.data.text,res.data.confidence);
  if(first.retryCrop && $('ocr-language').value!=='eng' && Math.max(preview.width,preview.height)>1000 && run===generation){
    const smaller=document.createElement('canvas');
    const scale=900/Math.max(preview.width,preview.height);
    smaller.width=Math.round(preview.width*scale);smaller.height=Math.round(preview.height*scale);
    smaller.getContext('2d').drawImage(preview,0,0,smaller.width,smaller.height);
    res=await w.recognize(smaller);
  }
  return res.data;
 };
 try{const result=await Promise.race([job(),timeout]);if(run!==generation||!result)return;
 const found=detect(result.text,result.confidence);
 if(found.error){setStatus(found.error);return}
 star.value=found.name;star.onchange();setStatus(ZH?'识别到：'+CHINESE[found.name][0]+'。请对照原图，确认后再看释义。':'Suggested: '+found.name+'. Confirm that this is the star in your Life box before selecting Explain.');
 }catch{if(run===generation)setStatus('The reader did not finish. You can choose a star manually without uploading anything.')}
 finally{clearTimeout(timer);if(run===generation){busy=false;worker=null;$('ocr-language').disabled=false;scan.disabled=!hasImage;$('crop').disabled=!hasImage}if(w)void w.terminate().catch(()=>{})}
};
star.onchange=()=>{$('explain').disabled=!star.value;$('answer').hidden=true};
$('explain').onclick=()=>{const name=star.value;const entry=STARS[name];if(!entry)return;$('subject').textContent=ZH?'命宫 · '+CHINESE[name][0]:'Life Palace · '+name;$('reading').textContent=ZH?CHINESE[name][1]:entry[0];$('question').textContent=ZH?'':entry[1];$('question').hidden=ZH;$('answer').hidden=false;notifyParent('completed',inputType)};
