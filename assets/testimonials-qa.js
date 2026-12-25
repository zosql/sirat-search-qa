/* QA-only renderer. Does not transmit analytics or read customer data. */
(function(){
"use strict";
if(!/^\/sirat-search-qa(?:\/|$)/.test(location.pathname))return;
const groups=window.SS_TESTIMONIAL_QA;if(!Array.isArray(groups))return;
const analytics=window.SS_QA_TESTIMONIAL_ANALYTICS;
const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n;};
function icon(){const ns="http://www.w3.org/2000/svg",s=document.createElementNS(ns,"svg");s.setAttribute("viewBox","0 0 24 24");s.setAttribute("fill","none");s.setAttribute("stroke","currentColor");s.setAttribute("stroke-width","1.8");s.setAttribute("aria-hidden","true");for(const [tag,attrs] of [["rect",{x:3,y:3,width:18,height:18,rx:3}],["circle",{cx:15.5,cy:8.5,r:1.5}],["path",{d:"M3 16l5-5 7 7 3-3 3 3"}]]){const n=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,v));s.append(n);}return s;}
function placeholder(compact){const n=el("div","ss-t-image");n.append(icon());if(!compact)n.append(el("span","","QA screenshot placeholder"));return n;}
function usable(item){return item.qaOnly===true||item.status==="approved"&&typeof item.image==="string"&&/^(?:\.\.\/)?assets\/testimonials\/[\w./-]+\.(?:png|jpe?g|webp)$/i.test(item.image)&&typeof item.text==="string"&&item.text.trim();}
function media(item,compact=false){if(item.qaOnly)return placeholder(compact);const n=el("div","ss-t-image"),frame=el("span","ss-t-frame"),img=el("img");const [x,y,w,h]=item.crop||[0,0,1,1];const ratio=item.width*w/(item.height*h);frame.style.setProperty("--ss-t-ratio",String(ratio));frame.style.setProperty("--ss-t-image-width",(100/w)+"%");frame.style.setProperty("--ss-t-image-left",(-100*x/w)+"%");frame.style.setProperty("--ss-t-image-top",(-100*y/h)+"%");img.src=new URL(item.image,location.origin+"/sirat-search-qa/").href;img.alt="Original customer evidence screenshot; relevant verbatim text follows";img.loading="lazy";img.decoding="async";frame.append(img);n.append(frame);return n;}
const titleCase=s=>{const re=/[A-Za-z]+(?:['’][A-Za-z]+)?/g,minor=new Set("a an and as at but by for in of on or the to via with from into per nor so yet".split(" ")),words=[...s.matchAll(re)];return s.replace(re,(w,i)=>{const boundary=i===words[0]?.index||i===words.at(-1)?.index||/[:.!?]\s*$/.test(s.slice(0,i));return !boundary&&minor.has(w.toLowerCase())?w.toLowerCase():w[0].toUpperCase()+w.slice(1);});};
let dialog,returnFocus;
function openImage(item,trigger,data){if(dialog?.open)return;if(!dialog){dialog=el("dialog","ss-t-dialog");dialog.setAttribute("aria-labelledby","ss-t-dialog-title");document.body.append(dialog);dialog.addEventListener("close",()=>{if(returnFocus&&returnFocus.isConnected)returnFocus.focus();});dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close();});}
 const header=el("header"),h=el("h2","","Screenshot Enlargement");h.id="ss-t-dialog-title";const close=el("button","","Close");close.type="button";close.addEventListener("click",()=>dialog.close());header.append(h,close);
 dialog.replaceChildren(header,media(item),el("p","",item.qaOnly?"QA placeholder only. No customer screenshot is displayed.":item.text));returnFocus=trigger;dialog.showModal();analytics?.enlarged(data);close.focus();}
function imageButton(item,compact,data){const b=el("button","ss-t-image");b.type="button";b.setAttribute("aria-label",item.qaOnly?"Enlarge QA screenshot placeholder":"Enlarge customer screenshot");const m=media(item,compact);b.append(...m.childNodes);b.addEventListener("click",()=>openImage(item,b,data));analytics?.watch(b,data);return b;}
function evidenceText(item,container){container.append(el("p","",item.qaOnly?"Accessible verbatim transcription, service context and verified date will appear here.":item.text));if(item.qaOnly)container.append(el("p","ss-t-meta","QA fixture · not customer feedback"));else{const parts=[item.type,item.source,item.date].filter(Boolean);if(parts.length)container.append(el("p","ss-t-meta",parts.join(" · ")));}}
function linkFor(group,fromPage){return (fromPage?"../#service-":"testimonials/#feedback-")+(fromPage?Number(group.code==="09A"?"09":group.code):group.code);}
function navCard(g,single){const a=el("a","ss-t-navcard"+(single?" ss-t-single-nav":""));a.href=linkFor(g,false);a.target="_blank";a.rel="noopener noreferrer";a.setAttribute("aria-label","View all testimonials and success stories for "+g.label+" (opens in a new tab)");a.append(el("span","ss-t-nav-label","View All Testimonials & Success Stories ↗"),el("span","ss-t-nav-service",g.label));a.style.flexDirection="column";a.style.gap="4px";a.lastElementChild.style.fontSize=".8125rem";a.lastElementChild.style.fontWeight="400";return a;}
document.querySelectorAll(".ss-t-inline[data-ss-t-group]").forEach(root=>{
 const group=groups.find(g=>g.code===root.dataset.ssTGroup);if(!group)return;
 const items=group.items.filter(item=>usable(item)&&item.featured===true).sort((a,b)=>a.featuredOrder-b.featuredOrder).slice(0,5);if(!items.length)return;
 root.hidden=false;root.setAttribute("role","region");root.setAttribute("aria-label",group.label+" testimonials and success stories");
 const head=el("div","ss-t-head"),label=el("div"),heading=el("h4","","Customer Testimonials & Success Stories");label.append(heading,el("span","ss-t-tag","QA preview"));if(group.code==="09A")label.append(el("span","ss-t-tag","Offer Negotiation"));head.append(label);const count=el("span","ss-t-count");count.setAttribute("aria-live","polite");head.append(count);
 const box=el("div","ss-t-box"),stage=el("div","ss-t-stage"),track=el("div","ss-t-track"),caption=el("div","ss-t-caption"),panels=items.map((item,i)=>{const p=el("div","ss-t-slide");p.setAttribute("role","group");p.setAttribute("aria-label","Evidence "+(i+1));const b=imageButton(item,false,analytics?.context(item,"carousel",group.code)),transcript=el("p","ss-t-sr-only",item.text||"QA screenshot placeholder");transcript.id="ss-t-transcript-"+group.code+"-"+i;b.setAttribute("aria-describedby",transcript.id);p.append(b,transcript);return p;});
 if(items.length>1){const last=el("div","ss-t-slide");last.append(navCard(group,false));panels.push(last);}
 track.append(...panels);stage.append(track);box.append(stage,caption);root.append(head,box);
 let current=0,prev,next,dots=[];
 function show(i){current=Math.max(0,Math.min(i,panels.length-1));panels.forEach((p,j)=>p.hidden=j!==current);count.textContent=(current+1)+" of "+panels.length;const item=items[current];caption.replaceChildren();caption.hidden=!item;if(item){caption.append(el("h5","",titleCase(item.title||"Featured Customer Evidence")));const parts=[item.type==="Referral"?null:item.type,item.source,item.date].filter(Boolean);if(parts.length)caption.append(el("p","ss-t-meta",parts.join(" · ")));}if(prev){prev.disabled=current===0;next.disabled=current===panels.length-1;dots.forEach((d,j)=>d.setAttribute("aria-current",String(j===current)));}}
 if(items.length>1){stage.classList.add("ss-t-controls");const controls=el("div","ss-t-dots");prev=el("button","ss-t-prev","‹");next=el("button","ss-t-next","›");prev.type=next.type="button";prev.setAttribute("aria-label","Previous evidence");next.setAttribute("aria-label","Next evidence");prev.onclick=()=>show(current-1);next.onclick=()=>show(current+1);stage.append(prev);panels.forEach((_,i)=>{const d=el("button","ss-t-dot");d.type="button";d.setAttribute("aria-label",i===panels.length-1?"Show all testimonials and success stories": "Evidence "+(i+1));d.append(el("span"));d.onclick=()=>show(i);dots.push(d);controls.append(d);});stage.append(controls,next);
 root.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();show(current+(e.key==="ArrowRight"?1:-1));}});
 let touch=null;box.addEventListener("touchstart",e=>{if(e.touches.length===1)touch=[e.touches[0].clientX,e.touches[0].clientY];},{passive:true});box.addEventListener("touchend",e=>{if(!touch)return;const t=e.changedTouches[0],dx=t.clientX-touch[0],dy=t.clientY-touch[1];touch=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5)show(current+(dx<0?1:-1));},{passive:true});box.addEventListener("touchcancel",()=>{touch=null;},{passive:true});
 }else{count.hidden=true;box.append(navCard(group,true));}
 show(0);
});
const feed=document.getElementById("ss-t-feed");
if(feed){
 const select=document.getElementById("ss-t-service-filter"),pills=[...document.querySelectorAll("[data-ss-t-type]")],empty=document.getElementById("ss-t-empty"),result=document.getElementById("ss-t-results");let type="All";
 const placements=[];groups.forEach(g=>{const items=g.items.filter(usable);if(!items.length)return;const opt=el("option","",g.label);opt.value=g.code;select.append(opt);items.forEach(item=>placements.push({group:g,item}));});
 // Preserve source classification; only referrals with explicit feedback belong to Testimonials.
 function publicType(p){return p.item.type==="Referral"?((p.group.code==="02"&&[5,13].includes(p.item.slot))?"Testimonial":null):p.item.type||"Testimonial";}
 function render(){
  analytics?.unwatchWithin(feed);
  const matching=placements.filter(p=>(select.value==="All"||select.value===p.group.code)&&(type==="All"||publicType(p)===type));
  const unique=new Map();matching.forEach(p=>{const key=p.item.image||p.group.code+":"+p.item.slot;if(!unique.has(key))unique.set(key,[]);unique.get(key).push(p);});
  const fragment=document.createDocumentFragment();let index=0;
  unique.forEach(entries=>{
   const p=entries.find(x=>publicType(x)==="Success story")||entries[0],item=p.item,card=el("article","ss-t-gallery-card");card.dataset.type=publicType(p)||"";const data=analytics?.galleryContext(item,groups);
   const b=el("button","ss-t-gallery-image");b.type="button";b.setAttribute("aria-label","Enlarge customer screenshot: "+item.title);const img=el("img");img.src=new URL(item.image,location.origin+"/sirat-search-qa/").href;img.width=item.width;img.height=item.height;img.alt="Original customer evidence screenshot";img.loading="lazy";img.decoding="async";b.append(img);
   const transcript=el("p","ss-t-sr-only",item.text||"");transcript.id="ss-t-gallery-transcript-"+index++;b.setAttribute("aria-describedby",transcript.id);b.addEventListener("click",()=>openImage(item,b,data));analytics?.watch(b,data);
   const copy=el("div","ss-t-gallery-copy"),title=el("h2","",titleCase(item.title||"Customer Experience"));copy.append(title);
   const parts=[publicType(p)==="Success story"?"Success story":null,item.source,item.date].filter(Boolean);if(parts.length)copy.append(el("p","ss-t-gallery-meta",parts.join(" · ")));
   const links=el("div","ss-t-gallery-services");const seen=new Set();entries.forEach(e=>{if(seen.has(e.group.code))return;seen.add(e.group.code);const a=el("a","ss-t-gallery-service",e.group.label+" ↗");a.href=linkFor(e.group,true);a.setAttribute("aria-label","Explore "+e.group.label);a.addEventListener("click",()=>analytics?.serviceClicked(data,e.group.code));links.append(a);});copy.append(links);
   card.append(b,copy,transcript);fragment.append(card);
  });
  feed.replaceChildren(fragment);empty.hidden=unique.size!==0;result.textContent=unique.size+" "+(unique.size===1?"experience":"experiences");pills.forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.ssTType===type)));
 }
 select.addEventListener("change",render);pills.forEach(b=>b.addEventListener("click",()=>{type=b.dataset.ssTType;render();}));
 function anchor(){const m=location.hash.match(/^#feedback-(\w+)$/);if(m&&groups.some(g=>g.code===m[1])){select.value=m[1];type="All";render();document.getElementById("ss-t-gallery-start").scrollIntoView({block:"start"});}}
 render();anchor();analytics?.galleryOpened(groups);window.addEventListener("hashchange",anchor);
}
})();
