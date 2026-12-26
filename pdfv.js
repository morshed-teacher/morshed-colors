/* ===== Internal PDF reader — continuous scroll, search + turquoise highlight ===== */
(function(){
var ST={doc:null,url:'',title:'',page:1,pages:0,zoom:1,fit:1,baseW:0,baseH:0,
        qword:'',find:0,tried:0,scanned:false,lib:0,pv:[],txt:{},pi:{},raf:0,dpr:1};
try{window.__pvST=ST;}catch(e){}

function h(html){var d=document.createElement('div');d.innerHTML=html.trim();return d.firstChild;}
function $(id){return document.getElementById(id);}
function arN(n){return String(n).replace(/[0-9]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d];});}

function css(){
 if(document.getElementById('pvstyle'))return;
 var s=document.createElement('style');s.id='pvstyle';
 s.textContent=
 '#pvov{position:fixed;inset:0;z-index:9999;background:#E9EEF3;display:flex;flex-direction:column;direction:rtl;font-family:inherit}'
 +'#pvov *{box-sizing:border-box}'
 +'.pvhead{display:flex;flex-direction:row-reverse;align-items:center;gap:10px;padding:10px 12px;background:linear-gradient(140deg,#3BD0C1 0%,#22A89B 45%,#1B7068 100%);color:#fff;flex:0 0 auto}'
 +'.pvx{width:38px;height:38px;border-radius:12px;border:0;background:rgba(255,255,255,.2);color:#fff;font-size:17px;font-weight:700;flex:0 0 38px}'
 +'.pvt{flex:1;text-align:right;font-size:14px;font-weight:700;line-height:1.3;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
 +'.pvbody{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;position:relative;padding:0}'
 +'#pvpages{position:relative;display:flex;flex-direction:column;align-items:center;gap:10px;padding:8px 0 64px}'
 +'.pvpg{position:relative;background:#fff;box-shadow:0 2px 10px rgba(20,40,60,.10);direction:ltr;touch-action:pan-y;flex:0 0 auto}'
 +'.pvpg canvas{display:block;width:100%;height:100%;direction:ltr}'
 +'.pvpg canvas.pvhl{position:absolute;inset:0;z-index:2;pointer-events:none}'
 +'.pvph{position:absolute;inset:0;display:grid;place-items:center;font-size:12px;color:#9FB0BC;background:#fff;z-index:1}'
 +'.pvspin{position:absolute;inset:8px;display:grid;place-items:center;text-align:center;font-size:13px;color:#48637A;background:rgba(244,247,250,.94);border-radius:12px;padding:18px;line-height:1.8;z-index:5}'
 +'.pverr{color:#B33;font-weight:700}'
 +'.pvfoot{background:#fff;border-top:1px solid #E9EFF4;padding:4px 12px 6px;flex:0 0 auto}'
 +'.pvbar{position:relative;display:flex;align-items:center;justify-content:space-between;min-height:48px;padding:0 2px}'
 +'.pvcount{font-size:13px;font-weight:700;color:#1B2B3A;letter-spacing:.2px}'
 +'.pvcount .pvcur{color:#D93A2B;font-weight:800}'
 +'.pvcount .pvtot{color:#1B2B3A;font-weight:800}'
 +'.pvbrand{font-size:9.5px;font-weight:700;color:#C7D1D9;letter-spacing:.2px;position:relative;top:11px}'
 +'@font-face{font-family:PVKufi;src:url(data:font/woff2;base64,d09GMgABAAAAAAWUABAAAAAAC8gAAAU3AAIb5wAAAAAAAAAAAAAAAAAAAAAAAAAAGj4bgwIcgkAGYD9TVEFUKgBEEQgKiCyGXQE2AiQDOgsgAAQgBYM0ByAMBxvBCQCOwrbZMyI55ZCvsQYZYSOI1srq2dt7pACwAiDhAFgmkkBoBJXoRIYlsUS6o+/0ZwNdSm8hKCnkJ+kPZP7Yz9X/5vVtHs2w0DgShEIolDJxVCUkQqQuNMSaiWbxxn2bZetEKWp8EFiuFaO/HqGQ1AK6IElCpVClWiYU0AFo1vUQI6EaQ9V5UWmkMNSpbj4hgJcUJSYBXlZZlAN4VVFqNuD1iSV5gFGgxJMQ0kbTgH9D9pkN4sATaA8PI1NQabnzfqMglAu3pUEeYqvUSpYSDXpMWLHiwAGKnbzHULTzrgmnNOot6m7qVbz5/7j9q922Op6A6o93DlqRhFBJH6xDJ3ARVeNxUlzgFU1vg5fzFiJDGHAnmaZ+ohBQndpIfoZIsWJVaYdQQOz/a1k+Z8wqntQ9WXb4W/Cf8Wpo+ZgyBfmy5NwCwNfDRIDaTy0SdC4NCQOjCmNkpoMFEGjUjBrUpEd8Ue2ttZ8MHLgAaapeKyWNJKH4GrUaJ1T3rYqE8VipNjDPa+Nl9oJs4IrqVPHkUKaHls/OgaWEfqUI+QStURiKgTGFxeQKBZt0GHLSflIEgDm661gIRrEKwk83RzJjgb87zNE0iro56d84yF8nDhCQeqSLQLdud6VcoBlCJ6Rd6RklCJAERHM6DJCQoRlZoBnFMKBcuQTbtTm1VGJt6dfbX69/PYIAhCjx1IEGXchXS8wDiKNAJ6AZgJDOrIoeIzW1FxRksUwnamC2IBMf5y5qXFyUIcZuQ8MNgo9MkJY/L8EFe1gsDkKNBPFoY6Wlcu7epYO4Z7/p3r3wiRnphbsszm2LsEP3CO6d0Pk7JzRDNo5K7769X/R8vzrce+ahS7dPCyTGXNXyRG65QHpzAFa5QTMnL5KeXIzvkNpyhNhMXb6RrTvlZ7Zu7F0KOh/6yjOqe67cUZy/s0OMam3cVZrZefAs2KN64U7ofVqI338QNR4iuOuwZ3MI56hNHCOO+D5MeA8lKSMmKytOuuxJc0s+3VFRz0LLtXz4A3j+sryJSsmnUiHPqfkUau0iTA40EhX8wYRtLw8Ep7mkGVvE2plqhjfv89LK1HAXSdvv8NrB0gx7iY+Y5P6qlbNOKY4TSNwq7Ze05J3YXPmt0kHk449y4yl6Wk8MlTxYlYI5vx0EvkOLnrMQ1TogS/aCOqZsiK83bMTSihjGUytD3VMk+bzz6HIfFfzCOU7bOpLt5knfq/xchrbtnQ9dTqMXJdluzpZRvmGsk7svXcIcq7pb2ym5FjaIeg/ed0wwqE0HsZz7UvfpuyqvsTIkbGSemhU6hrJ9jvVVAPNtOz6FbmzJDh/kZB7lzSmYKSqZKiioKimaddkiVSxvGg+sX5yoqIa9MwGpD4Qy1bEKAzB9VdTx5hQxqWSQ8aMPOgtcKhkEUsf3FVVJ8/ECNt/KyeSXgCePhysBePnhle7/G/9StTuozyBFCQR/FmEDb0ewfu83ZrYXc6lNEWCUJYNjxoVJweF9j8NPSCKG1NImGJxaHQm2PRUiUCpyns/5D44Q6tIP0PERIYillQtU2IosCkxgNbDloZsMeVJurzwzVp+8YIDL8lwH32VFfULQDQLVYRYoWmtjU+QrUKlIpnQZSmBGDBiypPt2GEkx5i7fa7ocqTAfr870YI5yUrGgGoHFK45UfWOpipRJlUKPn3wl8mHeSqXJzD+yIomSZErmJF+OFEb0GDJgyZo7f/7cWWMr2p+huuhWn1DMgWH7cxR7huTLgzv3RLfUcKmfOZJMBFSaMkLF64jXeoXSDQAA) format("woff2");font-weight:700;font-display:swap}'
 +'.pvfindbtn{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);border:0;background:transparent;padding:1px 10px;display:flex;flex-direction:column;align-items:center;gap:1px;color:#2D6BD6;font-family:inherit}'
 +'.pvfindbtn:active{opacity:.6}'
 +'.pvfindbtn .pvfindlbl{font-size:9.5px;font-weight:700;color:#2D6BD6;line-height:1;font-family:PVKufi,system-ui,sans-serif}'
 +'.pvfindbtn svg{width:21px;height:21px;display:block;color:#7FA3E0;transform-origin:50% 50%;animation:pvbeat 1s ease-in-out infinite}'
 +'@keyframes pvbeat{0%,100%{transform:scale(1);color:#7FA3E0}50%{transform:scale(1.08);color:#1E4FA8}}'
 +'@media (prefers-reduced-motion: reduce){.pvfindbtn svg{animation:none;color:#7FA3E0}}'
 +'.pvsearch{display:none}'
 +'.pvsearch.on{display:block}'
 +'.pvqrow{display:flex;align-items:center;gap:8px;margin-bottom:8px}'
 +'.pvres{display:none;align-items:center;gap:8px;margin-bottom:2px}'
 +'.pvres.on{display:flex}'
 +'.pvclose{width:34px;height:34px;border-radius:11px;border:1px solid #E6EDF4;background:#fff;color:#8FA2AE;font-size:15px;font-weight:700;line-height:1;flex:0 0 34px}'
 +'.pvarrow{width:38px;height:38px;border-radius:12px;border:1px solid #DCE6EF;background:#fff;color:#22A89B;font-size:20px;font-weight:800;line-height:1;display:inline-flex;align-items:center;justify-content:center}'
 +'.pvarrow[disabled]{color:#CBD8E0;border-color:#EEF3F7;background:#FCFDFE}'
 +'.pvarrow svg{width:18px;height:18px;display:block}'
 +'.pvbtn{flex:1;min-height:42px;border-radius:12px;border:1px solid #DCE6EF;background:#fff;color:#1B2B3A;font-size:13px;font-weight:700;font-family:inherit}'
 +'.pvbtn.on{background:linear-gradient(135deg,#3BD0C1,#22A89B);color:#fff;border:0}'
 +'.pvbtn[disabled]{opacity:.4}'
 +'.pvin{width:74px;min-height:42px;border-radius:12px;border:1px solid #DCE6EF;text-align:center;font-family:inherit;font-size:14px;font-weight:700;color:#1B2B3A;background:#fff}'
 +'.pvin2{flex:1;min-height:42px;border-radius:12px;border:1px solid #DCE6EF;padding:0 10px;font-family:inherit;font-size:13px;color:#1B2B3A;background:#fff}'
 +'.pvin2:focus,.pvin:focus{outline:none;border-color:#3BD0C1;box-shadow:0 0 0 3px rgba(34,168,155,.15)}'
 +'.pvnum{font-size:12px;font-weight:700;color:#3D5468;white-space:nowrap}'
 +'.pvrow{display:flex;align-items:center;gap:8px;margin-bottom:8px}'
 +'.pvprog{height:4px;border-radius:4px;background:#EAF0F6;overflow:hidden}'
 +'.pvprog i{display:block;height:100%;width:0;background:linear-gradient(90deg,#3BD0C1,#22A89B);border-radius:4px;transition:width .18s}';
 document.head.appendChild(s);
}

function lib(cb){
 if(window.pdfjsLib){try{pdfjsLib.GlobalWorkerOptions.workerSrc='pdfjs/pdf.worker.min.js';}catch(e){}return cb(null);}
 if(ST.lib===1){return;}
 ST.lib=1;
 var s=document.createElement('script');s.src='pdfjs/pdf.min.js';
 s.onload=function(){try{pdfjsLib.GlobalWorkerOptions.workerSrc='pdfjs/pdf.worker.min.js';}catch(e){}ST.lib=2;cb(null);};
 s.onerror=function(){ST.lib=0;cb('err');};
 document.head.appendChild(s);
}

/* ---------- text normalisation: same rules the app search uses ---------- */
function norm(s){
 var x=String(s||'');
 try{x=x.normalize('NFKC');}catch(e){}
 x=x.replace(/[\u064B-\u0652\u0670\u0640\u200c-\u200f\uFEFF]/g,'')
    .replace(/[\u0623\u0625\u0622\u0671]/g,'\u0627')
    .replace(/\u0649/g,'\u064A')
    .replace(/\u0629/g,'\u0647');
 x=x.replace(/[^\u0621-\u064A0-9A-Za-z\u0660-\u0669]/g,'');
 x=x.replace(/\u0627/g,'');
 return x.toLowerCase();
}

function tmul(vp,b){
 if(window.pdfjsLib&&pdfjsLib.Util&&pdfjsLib.Util.transform)return pdfjsLib.Util.transform(vp,b);
 var a=vp;
 return [a[0]*b[0]+a[2]*b[1], a[1]*b[0]+a[3]*b[1], a[0]*b[2]+a[2]*b[3], a[1]*b[2]+a[3]*b[3],
         a[0]*b[4]+a[2]*b[5]+a[4], a[1]*b[4]+a[3]*b[5]+a[5]];
}

/* ---------- per page: model (chars in scale-1 page coords) ---------- */
function buildModel(vp,tc){
 var W=vp.width||1,H=vp.height||1,items=(tc&&tc.items)||[];
 var all='',chars=[];
 for(var i=0;i<items.length;i++){
  var it=items[i];
  if(!it||typeof it.str!=='string'||!it.str)continue;
  var s=norm(it.str);
  if(!s)continue;
  var tr=tmul(vp.transform,it.transform);
  var ih=Math.abs(it.height||0)||Math.abs(tr[3])||10;
  var iw=Math.abs(it.width||0);
  var n=s.length,cw=iw/n;
  if(!(iw>0)){cw=ih*0.5;iw=cw*n;}
  var y=tr[5]-ih*0.92,hh=ih*1.18;
  for(var k=0;k<n;k++){
   var x=(it.dir==='rtl')?(tr[4]+iw-(k+1)*cw):(tr[4]+k*cw);
   chars.push({x:x,y:y,w:cw,h:hh});
   all+=s.charAt(k);
  }
 }
 return {W:W,H:H,all:all,rev:Array.from(all).reverse().join(''),chars:chars,q:'',rects:null};
}

function pageInfo(i){
 if(ST.pi[i])return ST.pi[i];
 ST.pi[i]=ST.doc.getPage(i).then(function(pg){return {pg:pg,vp:pg.getViewport({scale:1})};});
 return ST.pi[i];
}
function textModel(i){
 if(ST.txt[i])return Promise.resolve(ST.txt[i]);
 if(ST.txq&&ST.txq[i])return ST.txq[i];
 ST.txq=ST.txq||{};
 ST.txq[i]=pageInfo(i).then(function(o){return o.pg.getTextContent().then(function(tc){
   var m=buildModel(o.vp,tc);ST.txt[i]=m;return m;
 });});
 return ST.txq[i];
}

/* ---------- matching (forward + reversed, like the app's search) ---------- */
function spanRects(m,s0,e0){
 var seg=[],i,c;
 for(i=s0;i<=e0;i++){c=m.chars[i];if(c)seg.push(c);}
 if(!seg.length)return [];
 seg.sort(function(a,b){
  if(Math.abs(a.y-b.y)>Math.min(a.h,b.h)*0.55)return a.y-b.y;
  return a.x-b.x;
 });
 var out=[],cur=null,lh=0;
 for(i=0;i<seg.length;i++){
  c=seg[i];
  if(cur&&lh&&Math.abs(c.y-cur.y)<lh*0.6&&c.x<=cur.x+cur.w+lh*0.9&&c.x+c.w>=cur.x-lh*0.9){
   var x1=Math.min(cur.x,c.x),x2=Math.max(cur.x+cur.w,c.x+c.w);
   var y1=Math.min(cur.y,c.y),y2=Math.max(cur.y+cur.h,c.y+c.h);
   cur.x=x1;cur.y=y1;cur.w=x2-x1;cur.h=y2-y1;
  }else{
   cur={x:c.x,y:c.y,w:c.w,h:c.h};lh=c.h;out.push(cur);
  }
 }
 for(i=0;i<out.length;i++){out[i].x-=1.4;out[i].w+=2.8;}
 return out;
}

function hits(m,w){
 if(!m||!w)return [];
 if(m.q===w&&m.rects)return m.rects;
 var L=m.all.length,found=[],i;
 var add=function(s0,e0){
  for(var j=0;j<found.length;j++){if(found[j][0]===s0&&found[j][1]===e0)return;}
  found.push([s0,e0]);
 };
 var p=m.all.indexOf(w);
 while(p>-1){add(p,p+w.length-1);p=m.all.indexOf(w,p+w.length);}
 p=m.rev.indexOf(w);
 while(p>-1){add(L-1-(p+w.length-1),L-1-p);p=m.rev.indexOf(w,p+w.length);}
 found.sort(function(a,b){return a[0]-b[0];});
 var rects=[];
 for(i=0;i<found.length;i++)rects=rects.concat(spanRects(m,found[i][0],found[i][1]));
 m.q=w;m.rects=rects;
 return rects;
}

function paint(i){
 var P=ST.pv[i];if(!P||!P.hl||!P.hl.width)return;
 var hx=P.hctx||(P.hctx=P.hl.getContext('2d'));
 try{hx.direction='ltr';}catch(e){}
 hx.setTransform(1,0,0,1,0,0);
 hx.clearRect(0,0,P.hl.width,P.hl.height);
 if(!ST.qword)return;
 var m=ST.txt[i];if(!m)return;
 var rs=hits(m,ST.qword);if(!rs.length)return;
 var sx=P.hl.width/m.W,sy=P.hl.height/m.H;
 hx.fillStyle='rgba(34,168,155,0.30)';
 for(var k=0;k<rs.length;k++){
  var r=rs[k];
  hx.fillRect(r.x*sx,r.y*sy,r.w*sx,r.h*sy);
 }
}

/* ---------- layout / rendering ---------- */
function scaleNow(){return (ST.fit||1)*(ST.zoom||1);}

function renderPage(i){
 var P=ST.pv[i];if(!P||!ST.doc)return null;
 var sc=scaleNow();
 if(P.rendering)return null;
 if(P.done&&Math.abs((P.sc||0)-sc)<0.001&&P.painted){paint(i);return null;}
 P.rendering=1;
 return pageInfo(i).then(function(o){
  var pg=o.pg,vp=o.vp;
  P.w=vp.width;P.h=vp.height;
  var cw=Math.max(40,Math.round(P.w*sc)),chh=Math.max(40,Math.round(P.h*sc));
  P.el.style.width=cw+'px';P.el.style.height=chh+'px';
  var dpr=ST.dpr||1;
  var vp2=pg.getViewport({scale:sc*dpr});
  var W=Math.max(1,Math.round(vp2.width)),H=Math.max(1,Math.round(vp2.height));
  /* draw into a throwaway canvas first, so the page on screen never goes blank */
  var tmp=document.createElement('canvas');tmp.width=W;tmp.height=H;
  var tctx=tmp.getContext('2d');
  try{tctx.direction='ltr';}catch(e){}
  return pg.render({canvasContext:tctx,viewport:vp2}).promise.then(function(){
   P.cv.width=W;P.cv.height=H;
   var ctx=P.ctx;
   try{ctx.direction='ltr';}catch(e){}
   ctx.setTransform(1,0,0,1,0,0);
   ctx.clearRect(0,0,W,H);
   ctx.drawImage(tmp,0,0);
   P.hl.width=W;P.hl.height=H;
   if(P.ph)P.ph.style.display='none';
   P.painted=1;P.done=1;P.sc=sc;P.rendering=0;
   return textModel(i).then(function(){paint(i);}).catch(function(){});
  });
 }).catch(function(){P.rendering=0;if(P.ph)P.ph.textContent='تعذّر عرض الصفحة';});
}

/* resolve only when the page really has pixels on it */
function ensurePage(i){
 return new Promise(function(res){
  var t0=Date.now();
  var check=function(){
   var Q=ST.pv[i];
   if(!Q||!ST.doc)return res();
   if(Q.done&&Q.painted&&Math.abs((Q.sc||0)-scaleNow())<0.001){paint(i);return res();}
   if(Date.now()-t0>5000)return res();
   var p=null;
   try{p=renderPage(i);}catch(e){}
   if(p&&typeof p.then==='function'){p.then(check,function(){res();});return;}
   setTimeout(check,60);
  };
  check();
 });
}

/* one page at a time keeps scrolling smooth on phones */
var RQ=[],RPUMP=0;
function inBand(i){
 var body=$('pvbody'),P=ST.pv[i];
 if(!body||!P)return false;
 var S=body.scrollTop,V=body.clientHeight,top=P.el.offsetTop;
 return (top+P.el.offsetHeight)>S-V*1.2 && top<S+V*2.2;
}
function pump(){
 if(RPUMP)return;
 var i;
 while(RQ.length){
  i=RQ.shift();
  if(i===ST.page||inBand(i))break;
  i=null;
 }
 if(i===null||i===undefined){RPUMP=0;return;}
 RPUMP=1;
 var fin=function(){RPUMP=0;pump();};
 var p=null;
 try{p=renderPage(i);}catch(e){}
 if(p&&typeof p.then==='function')p.then(fin,fin);else setTimeout(fin,0);
}

function renderVisible(){
 var body=$('pvbody');if(!body||!ST.pages)return;
 var S=body.scrollTop,V=body.clientHeight,sc=scaleNow(),want=[],i;
 for(i=1;i<=ST.pages;i++){
  var P=ST.pv[i];if(!P)continue;
  var top=P.el.offsetTop,bot=top+P.el.offsetHeight;
  if(bot>S-V*0.6&&top<S+V*1.6){
   if(!P.done||Math.abs((P.sc||0)-sc)>0.001)want.push(i);
  }else if(P.done&&!P.rendering&&(bot<S-V*3||top>S+V*4)){
   /* keep memory bounded on long books: drop canvases far off screen */
   P.cv.width=1;P.cv.height=1;P.hl.width=1;P.hl.height=1;P.done=0;P.sc=0;P.painted=0;
   if(P.ph)P.ph.style.display='grid';
  }
 }
 want.sort(function(a,b){return Math.abs(a-ST.page)-Math.abs(b-ST.page);});
 RQ=want;
 pump();
}

function syncPage(){
 var body=$('pvbody');if(!body||!ST.pages)return;
 var S=body.scrollTop,V=body.clientHeight,best=ST.page,bv=-1;
 for(var i=1;i<=ST.pages;i++){
  var P=ST.pv[i];if(!P)continue;
  var top=P.el.offsetTop,bot=top+P.el.offsetHeight;
  var vis=Math.min(S+V,bot)-Math.max(S,top);
  if(vis>bv){bv=vis;best=i;}
 }
 if(best!==ST.page){ST.page=best;bar();queueSave();}
}

function onScroll(){
 if(ST.raf)return;
 ST.raf=requestAnimationFrame(function(){ST.raf=0;renderVisible();syncPage();});
}

function layout(){
 var body=$('pvbody');if(!body||!ST.baseW)return;
 var cw=Math.max(200,Math.min(body.clientWidth-14,860));
 ST.fit=cw/ST.baseW;
 var sc=scaleNow();
 for(var i=1;i<=ST.pages;i++){
  var P=ST.pv[i];if(!P)continue;
  P.el.style.width=Math.max(40,Math.round((P.w||ST.baseW)*sc))+'px';
  P.el.style.height=Math.max(40,Math.round((P.h||ST.baseH)*sc))+'px';
  P.done=0;P.sc=0;
  if(P.ph)P.ph.style.display=P.painted?'none':'grid';
 }
 renderVisible();
 ensurePage(ST.page);
}

function buildPages(){
 var box=$('pvpages');if(!box)return;
 box.innerHTML='';ST.pv=[];
 var sc=scaleNow();
 for(var i=1;i<=ST.pages;i++){
  var el=document.createElement('div');
  el.className='pvpg';el.setAttribute('data-p',String(i));
  el.style.width=Math.max(40,Math.round(ST.baseW*sc))+'px';
  el.style.height=Math.max(40,Math.round(ST.baseH*sc))+'px';
  var cv=document.createElement('canvas');cv.className='pvcv';cv.width=1;cv.height=1;
  var hl=document.createElement('canvas');hl.className='pvhl';hl.width=1;hl.height=1;
  var ph=document.createElement('div');ph.className='pvph';ph.textContent=arN(i);
  el.appendChild(cv);el.appendChild(hl);el.appendChild(ph);
  box.appendChild(el);
  ST.pv[i]={el:el,cv:cv,hl:hl,ph:ph,ctx:cv.getContext('2d'),hctx:null,done:0,sc:0,rendering:0,painted:0,w:ST.baseW,h:ST.baseH};
 }
}

function bar(){
 var n=$('pvn'),p=$('pvp'),b=$('pvb-'),f=$('pvb+'),j=$('pvjump');
 if(n)n.innerHTML=ST.pages?('<span class="pvcur">'+arN(ST.page)+'</span> من <span class="pvtot">'+arN(ST.pages)+'</span>'):'…';
}

function fail(msg){
 /* لا تحويل لمتصفح: رسالة قصيرة بس تحت الشريط */
 var spin=$('pvspin');if(spin)spin.style.display='none';
 var body=$('pvbody');if(body)body.style.background='transparent';
 try{toast(msg||'مش قادر يفتح الملف');}catch(e){}
}

function note(n,txt){
 if(!n)return;
 n.textContent=txt;
 n.style.cssText='color:#93A3AB;font-size:11px;font-weight:700;background:#F3F6F8;border:1px solid #E4EAEE;border-radius:9px;padding:3px 9px;line-height:1.5';
}
var _tt=null;
function toast(txt){
 var old=$('pvtoast');if(old&&old.parentNode)old.parentNode.removeChild(old);
 var d=h('<div id="pvtoast"><span class="pvtxt"></span><i class="pvmark">!</i></div>');
 d.style.cssText='position:fixed;left:50%;bottom:150px;z-index:99999;transform:translateX(-50%) translateY(10px);background:#D6DCE0;border:1px solid #C6CED3;box-shadow:0 10px 26px rgba(14,46,54,.16);border-radius:13px;padding:8px 6px 7px;display:flex;flex-direction:column;align-items:center;gap:5px;opacity:0;transition:opacity .28s ease,transform .28s ease;pointer-events:none;font-family:inherit';
 d.querySelector('.pvtxt').textContent=txt;
 var t=d.querySelector('.pvtxt');
 t.style.cssText='font-size:10.5px;font-weight:700;color:#1B2A31;white-space:nowrap';
 var m=d.querySelector('.pvmark');
 m.style.cssText='width:19px;height:19px;border-radius:50%;background:#D93A2B;color:#fff;font-size:12px;font-weight:800;font-style:normal;display:flex;align-items:center;justify-content:center;line-height:1';
 document.body.appendChild(d);
 requestAnimationFrame(function(){d.style.opacity='1';d.style.transform='translateX(-50%) translateY(0)';});
 clearTimeout(_tt);
 _tt=setTimeout(function(){
  d.style.opacity='0';d.style.transform='translateX(-50%) translateY(8px)';
  setTimeout(function(){if(d.parentNode)d.parentNode.removeChild(d);},400);
 },2000);
}
function endNote(n){if(n)n.textContent='';toast('نهاية النتائج');}
function scanNote(n){if(n)n.textContent='';toast('الملف سكان، ابحث برقم الصفحة');}
function showNav(on){
 var r=$('pvres');
 if(r)r.className='pvres'+(on?' on':'');
}

function updateStat(){
 var n=$('pvstat');if(!n)return;
 if(!ST.qword||!ST.find){n.textContent='';return;}
 var total=(ST.mready&&ST.mpages)?ST.mpages.length:0;
 var rank=(ST.mready&&ST.midx)?(ST.midx[ST.find]||0):0;
 n.textContent=(total&&rank)?('نتيجة '+arN(rank)+' من '+arN(total)):('صفحة '+arN(ST.find));
 var a=$('pvprev'),b=$('pvnext');
 if(a)a.disabled=!!(total&&rank&&rank<=1);
 if(b)b.disabled=!!(total&&rank&&rank>=total);
}

/* count the pages that contain the word, in the background */
function indexAll(w){
 ST.mpages=[];ST.midx={};ST.mready=false;
 var i=1;
 var step=function(){
  if(ST.qword!==w)return;
  if(i>ST.pages){ST.mready=true;updateStat();return;}
  pageHas(i,w).then(function(yes){
   if(ST.qword!==w)return;
   if(yes){ST.mpages.push(i);ST.midx[i]=ST.mpages.length;}
   i++;step();
  });
 };
 step();
}

/* ---------- search ---------- */
function repaintAll(){
 for(var i=1;i<=ST.pages;i++){if(ST.pv[i]&&ST.pv[i].done)paint(i);}
}

function pageHas(i,w){
 return textModel(i).then(function(m){
  return (m.all.indexOf(w)>-1)||(m.rev.indexOf(w)>-1);
 }).catch(function(){return false;});
}

function scanFrom(w,start,dir,wrap,cb){
 var list=[],i;
 if(dir>0){
  for(i=Math.max(1,start);i<=ST.pages;i++)list.push(i);
  if(wrap)for(i=1;i<Math.max(1,start);i++)list.push(i);
 }else{
  for(i=Math.min(ST.pages,start);i>=1;i--)list.push(i);
  if(wrap)for(i=ST.pages;i>Math.min(ST.pages,start);i--)list.push(i);
 }
 var k=0;
 var step=function(){
  if(k>=list.length){cb(false);return;}
  var pg=list[k++];
  pageHas(pg,w).then(function(yes){
   if(ST.qword!==w)return;
   if(yes)cb(true,pg);else step();
  });
 };
 step();
}

function noResults(n){
 if(ST.scanned)scanNote(n);else endNote(n);
}

function findWord(){
 var q=$('pvq');if(!q||!ST.doc)return;
 var w=norm(q.value);if(!w)return;
 if(!ST.ui){ST.ui=true;setSearchUI(true);}
 if(ST.qword!==w){
  ST.qword=w;ST.find=0;ST.tried=0;ST.mpages=null;ST.midx={};ST.mready=false;
  var n0=$('pvstat');if(n0)n0.textContent='';
  showNav(false);repaintAll();indexAll(w);
  scanFrom(w,ST.page||1,1,true,function(ok,pg){
   if(ST.qword!==w)return;
   if(!ok){noResults($('pvstat'));return;}
   ST.find=pg;gotoPage(pg);showNav(true);updateStat();
  });
  return;
 }
 nextResult();
}

function nextResult(){
 var n=$('pvstat');
 if(!ST.qword)return;
 if(ST.mready&&ST.mpages&&ST.mpages.length){
  var idx=ST.midx[ST.find]||0;
  if(idx>=ST.mpages.length){toast('نهاية النتائج');return;}
  var pg=ST.mpages[idx];
  ST.find=pg;gotoPage(pg);updateStat();return;
 }
 scanFrom(ST.qword,(ST.find||0)+1,1,false,function(ok,pg){
  if(!ok){if(ST.find>0){if(ST.scanned){scanNote(n);}else{endNote(n);}}else{noResults(n);}return;}
  ST.find=pg;gotoPage(pg);updateStat();
 });
}

function findBack(){
 var n=$('pvstat');
 if(!ST.qword)return;
 if(ST.mready&&ST.mpages&&ST.mpages.length){
  var idx=ST.midx[ST.find]||0;
  if(idx<=1)return;
  var pg=ST.mpages[idx-2];
  ST.find=pg;gotoPage(pg);updateStat();return;
 }
 if(!ST.find)return;
 scanFrom(ST.qword,ST.find-1,-1,false,function(ok,pg){
  if(!ok)return;
  ST.find=pg;gotoPage(pg);updateStat();
 });
}

/* ---------- bottom bar: one search button, the rest appears on demand ---------- */
function setSearchUI(on){
 var bar=$('pvbar'),panel=$('pvsearch'),res=$('pvres');
 if(bar)bar.style.display=on?'none':'flex';
 if(panel)panel.className='pvsearch'+(on?' on':'');
 if(!on&&res)res.className='pvres';
 if(on&&ST.qword&&ST.find){showNav(true);updateStat();}
}

function toggleSearch(){
 ST.ui=!ST.ui;
 setSearchUI(ST.ui);
}

function gotoPage(n){
 if(!ST.pages)return;
 n=Math.max(1,Math.min(ST.pages,n));
 ST.page=n;
 var body=$('pvbody'),P=ST.pv[n];
 var jump=function(){
  if(P&&body)body.scrollTop=Math.max(0,P.el.offsetTop-6);
  bar();renderVisible();
  setTimeout(function(){syncPage();},40);
 };
 if(P&&body)ensurePage(n).then(jump);else jump();
 /* watchdog: if the page we moved to still has no pixels, force it */
 setTimeout(function(){
  var Q=ST.pv[n];
  if(Q&&(!Q.done||!Q.painted)){Q.rendering=0;renderPage(n);}
 },700);
}

/* ---------- open / close ---------- */
/* ---------- آخر صفحة لكل ملف ---------- */
function posKey(k){return 'pvpos:'+String(k);}
function savePos(){
 try{
  if(!ST.doc||!ST.pages||!ST.url)return;
  localStorage.setItem(posKey(ST.url),JSON.stringify({p:ST.page,n:ST.pages,t:Date.now()}));
 }catch(e){}
}
function readPos(k){
 try{
  var raw=localStorage.getItem(posKey(k));
  if(!raw)return null;
  if(raw.charAt(0)==='{'){var o=JSON.parse(raw);return (o&&o.p)?{p:+o.p,n:+o.n||0}:null;}
  var v=+raw;return v>0?{p:v,n:0}:null;
 }catch(e){return null;}
}
var _spt=null;
function queueSave(){if(_spt)return;_spt=setTimeout(function(){_spt=null;savePos();},500);}

function open(url,title){
 css();
 ST.url=(url&&url.__buf)?(title||'ملف'):url;ST.title=title||'ملف PDF';
 ST.doc=null;ST.pages=0;ST.zoom=1;ST.find=0;ST.qword='';ST.tried=0;
 ST.txt={};ST.pi={};ST.txq={};ST.pv=[];
 ST.ui=false;ST.mready=false;ST.mpages=null;ST.midx={};
 ST.dpr=Math.min(2,window.devicePixelRatio||1);
 var _sp=readPos(ST.url);ST.savedN=_sp?_sp.n:0;
 ST.page=(_sp&&_sp.p)?_sp.p:1;
 var old=$('pvov');if(old)old.parentNode.removeChild(old);
 var ov=h('<div id="pvov"><div class="pvhead"><button class="pvx" id="pvx" aria-label="إغلاق">✕</button><div class="pvt" id="pvt"></div></div>'
  +'<div class="pvbody" id="pvbody"><div id="pvpages"></div><div class="pvspin" id="pvspin">بيتفتح…</div></div>'
  +'<div class="pvfoot">'
  +'<div class="pvbar" id="pvbar"><span class="pvcount" id="pvn">…</span><span class="pvbrand">مرشد المعلم</span><button class="pvfindbtn" id="pvtoggle" type="button" aria-label="بحث"><span class="pvfindlbl">بحث</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.6"/><path d="M20 20l-4.7-4.7"/></svg></button></div>'
  +'<div class="pvsearch" id="pvsearch">'
  +'<div class="pvqrow"><button class="pvclose" id="pvclose" type="button" aria-label="إغلاق البحث">✕</button><input class="pvin2" id="pvq" placeholder="دوّر على كلمة في الملف"><button class="pvbtn on" id="pvfind" style="flex:0 0 62px">بحث</button></div>'
  +'<div class="pvres" id="pvres"><span class="pvnum" id="pvstat" style="color:#22A89B"></span><span style="margin-inline-start:auto;display:flex;gap:8px"><button class="pvarrow" id="pvprev" type="button" aria-label="النتيجة اللي قبلها"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></button><button class="pvarrow" id="pvnext" type="button" aria-label="النتيجة اللي بعدها"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button></span></div>'
  +'</div>'
  +'</div></div>');
 document.body.appendChild(ov);
 $('pvt').textContent=ST.title;
 document.documentElement.style.overflow='hidden';

 $('pvx').onclick=function(){close(true);};
 try{history.pushState({pv:1},'');}catch(e){}
 $('pvtoggle').onclick=toggleSearch;
 $('pvclose').onclick=function(){ST.ui=false;setSearchUI(false);};
 $('pvfind').onclick=findWord;
 $('pvnext').onclick=function(){findWord();};
 $('pvprev').onclick=function(){findBack();};
 $('pvq').addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();findWord();}});
 var jp=$('pvjump');
 if(jp)jp.addEventListener('keydown',function(e){
  if(e.key==='Enter'){e.preventDefault();var v=parseInt(String(jp.value).replace(/[٠-٩]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'.indexOf(d);}),10);if(v)gotoPage(v);jp.blur();}
 });

 var body=$('pvbody');
 body.addEventListener('scroll',onScroll,{passive:true});

 /* tap left/right half = next/prev page (extra, scrolling is the main way) */
 var px=0,py=0,pt=0;
 body.addEventListener('pointerdown',function(e){px=e.clientX;py=e.clientY;pt=Date.now();},{passive:true});
 body.addEventListener('pointerup',function(e){
  if(e.pointerType==='mouse'&&e.button!==0)return;
  var dx=e.clientX-px,dy=e.clientY-py,dt=Date.now()-pt;
  if(Math.abs(dx)>14||Math.abs(dy)>14||dt>650)return;
  if(e.target&&e.target.closest&&e.target.closest('button,input,a'))return;
  var r=body.getBoundingClientRect();
  if(e.clientX<r.left+r.width/2)gotoPage(ST.page+1);else gotoPage(ST.page-1);
 },{passive:true});

 /* pinch to zoom */
 var pinch0=0,z0=1,zooming=false;
 body.addEventListener('touchstart',function(e){
  if(e.touches.length===2){var a=e.touches[0],b=e.touches[1];pinch0=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);z0=ST.zoom;zooming=true;}
 },{passive:true});
 body.addEventListener('touchmove',function(e){
  if(e.touches.length===2&&pinch0>0){
   e.preventDefault();
   var a=e.touches[0],b=e.touches[1],d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
   ST.zoom=Math.max(0.6,Math.min(4,z0*(d/pinch0)));
  }
 },{passive:false});
 body.addEventListener('touchend',function(){
  if(!zooming)return;
  zooming=false;pinch0=0;
  clearTimeout(open._zt);
  open._zt=setTimeout(function(){var keep=ST.page;layout();gotoPage(keep);},140);
 },{passive:true});

 var rt=null;
 var relayout=function(){
  var keep=ST.page;
  layout();
  var P=ST.pv[keep],body=$('pvbody');
  if(P&&body)ensurePage(keep).then(function(){body.scrollTop=Math.max(0,P.el.offsetTop-6);bar();});
 };
 window.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(relayout,180);});
 try{
  if(window.visualViewport){
   var vvt=null;
   window.visualViewport.addEventListener('resize',function(){clearTimeout(vvt);vvt=setTimeout(relayout,120);});
  }
 }catch(e){}

 lib(function(err){
  var spin=$('pvspin');
  if(err){fail('مش قادر يفتح الملف');return;}
  var raw0=(url&&url.__buf)?url.__buf:null;
  var pristine=null;
  try{ if(raw0)pristine=raw0.slice(); }catch(e){}
  var src=raw0?{data:raw0,cMapUrl:'pdfjs/cmaps/',cMapPacked:true,standardFontDataUrl:'pdfjs/standard_fonts/'}
    :{url:url,disableAutoFetch:true,disableStream:false,rangeChunkSize:262144,cMapUrl:'pdfjs/cmaps/',cMapPacked:true,standardFontDataUrl:'pdfjs/standard_fonts/'};
  var go=function(left){
  pdfjsLib.getDocument(src).promise.then(function(doc){
   ST.doc=doc;ST.pages=doc.numPages;
   if(ST.savedN&&ST.savedN!==ST.pages){ST.page=1;ST.savedN=0;}
   pageInfo(1).then(function(o){
    ST.baseW=o.vp.width;ST.baseH=o.vp.height;
    buildPages();
    layout();
    var start=Math.max(1,Math.min(ST.pages,ST.page));
    ST.page=start;bar();
    if(spin)spin.style.display='none';
    renderVisible();
    if(start>1)setTimeout(function(){gotoPage(start);},80);
    /* scanned-file check */
    ST.scanned=false;
    var lim=Math.min(4,ST.pages),chk=1,txtLen=0;
    var nxt=function(){
     if(chk>lim){ST.scanned=(txtLen<20);return;}
     pageInfo(chk).then(function(x){return x.pg.getTextContent();}).then(function(tc){
      txtLen+=((tc.items||[]).map(function(x){return x.str||'';}).join('')).replace(/\s/g,'').length;
      chk++;nxt();
     }).catch(function(){chk++;nxt();});
    };
    nxt();
   });
  }).catch(function(e){
   try{console.warn('pv open failed',left,e&&e.name,e&&e.message);}catch(x){}
   if(left>0){
    /* محاولة تانية: ملف جديد من نسخة سليمة + قراءة على الـmain thread بدون worker */
    try{ if(pristine)src.data=pristine.slice(); }catch(x){}
    try{ pdfjsLib.GlobalWorkerOptions.workerSrc=''; }catch(x){}
    setTimeout(function(){go(left-1);},350);
   }else{
    fail('مش قادر يفتح الملف');
   }
  });
  };
  go(1);
 });
}

function close(back){
 var ov=$('pvov');if(!ov)return;
 if(ov&&ov.parentNode)ov.parentNode.removeChild(ov);
 document.documentElement.style.overflow='';
 savePos();
 if(back){try{if(history.state&&history.state.pv)history.back();}catch(e){}}
}

window.addEventListener('pagehide',savePos);
document.addEventListener('visibilitychange',function(){try{if(document.visibilityState==='hidden')savePos();}catch(e){}});
window.addEventListener('popstate',function(){var ov=document.getElementById('pvov');if(ov){close(false);}});
window.pvOpen=function(url,title){try{open(url,title);}catch(e){}};
window.pvPage=function(n){try{if(ST.doc)gotoPage(+n||1);}catch(e){}};
window.pvFind=function(q){try{var i=document.getElementById('pvq');if(i&&q!==undefined)i.value=q;if(!ST.ui){ST.ui=true;setSearchUI(true);}findWord();}catch(e){}};
})();
