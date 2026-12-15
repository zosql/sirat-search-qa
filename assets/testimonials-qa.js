/* QA-only renderer. Does not transmit analytics or read customer data. */
(function(){
"use strict";
if(!/^\/sirat-search-qa(?:\/|$)/.test(location.pathname))return;
const groups=window.SS_TESTIMONIAL_QA;if(!Array.isArray(groups))return;
const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n;};
function icon(){const ns="http://www.w3.org/2000/svg",s=document.createElementNS(ns,"svg");s.setAttribute("viewBox","0 0 24 24");s.setAttribute("fill","none");s.setAttribute("stroke","currentColor");s.setAttribute("stroke-width","1.8");s.setAttribute("aria-hidden","true");for(const [tag,attrs] of [["rect",{x:3,y:3,width:18,height:18,rx:3}],["circle",{cx:15.5,cy:8.5,r:1.5}],["path",{d:"M3 16l5-5 7 7 3-3 3 3"}]]){const n=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,v));s.append(n);}return s;}
function placeholder(compact){const n=el("div","ss-t-image");n.append(icon());if(!compact)n.append(el("span","","QA screenshot placeholder"));return n;}
function usable(item){return item.qaOnly===true||item.status==="approved"&&typeof item.image==="string"&&/^(?:\.\.\/)?assets\/testimonials\/[\w./-]+\.(?:png|jpe?g|webp)$/i.test(item.image)&&typeof item.text==="string"&&item.text.trim();}
function media(item,compact=false){if(item.qaOnly){const n=placeholder(compact);return n;}const n=el("div","ss-t-image"),img=el("img");img.src=item.image;img.alt="Customer evidence screenshot; transcription follows";img.loading="lazy";img.decoding="async";n.append(img);return n;}
let dialog,returnFocus;
function openImage(item,trigger){if(!dialog){dialog=el("dialog","ss-t-dialog");dialog.setAttribute("aria-labelledby","ss-t-dialog-title");document.body.append(dialog);dialog.addEventListener("close",()=>{if(returnFocus&&returnFocus.isConnected)returnFocus.focus();});dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close();});}
 const header=el("header"),h=el("h2","","Screenshot enlargement");h.id="ss-t-dialog-title";const close=el("button","","Close");close.type="button";close.addEventListener("click",()=>dialog.close());header.append(h,close);
 dialog.replaceChildren(header,media(item),el("p","",item.qaOnly?"QA placeholder only. No customer screenshot is displayed.":item.text));returnFocus=trigger;dialog.showModal();close.focus();}
function imageButton(item,compact){const b=el("button","ss-t-image");b.type="button";b.setAttribute("aria-label",item.qaOnly?"Enlarge QA screenshot placeholder":"Enlarge customer screenshot");const m=media(item,compact);b.append(...m.childNodes);b.addEventListener("click",()=>openImage(item,b));return b;}
function evidenceText(item,container){container.append(el("p","",item.qaOnly?"Accessible verbatim transcription, service context and verified date will appear here.":item.text));if(item.qaOnly)container.append(el("p","ss-t-meta","QA fixture · not customer feedback"));else{const parts=[item.type,item.source,item.date].filter(Boolean);if(parts.length)container.append(el("p","ss-t-meta",parts.join(" · ")));}}
function linkFor(group,fromPage){return (fromPage?"../#service-":"testimonials/#feedback-")+(fromPage?Number(group.code==="09A"?"09":group.code):group.code);}
function navCard(g,single){const a=el("a","ss-t-navcard"+(single?" ss-t-single-nav":""));a.href=linkFor(g,false);a.target="_blank";a.rel="noopener noreferrer";a.setAttribute("aria-label","View all testimonials and referrals for "+g.label+" (opens in a new tab)");a.append(el("span","ss-t-nav-label","View all testimonials & referrals ↗"),el("span","ss-t-nav-service",g.label));a.style.flexDirection="column";a.style.gap="4px";a.lastElementChild.style.fontSize=".8125rem";a.lastElementChild.style.fontWeight="400";return a;}
document.querySelectorAll(".ss-t-inline[data-ss-t-group]").forEach(root=>{
 const group=groups.find(g=>g.code===root.dataset.ssTGroup);if(!group)return;
 const items=group.items.filter(usable).slice(0,5);if(!items.length)return;
 root.hidden=false;root.setAttribute("role","region");root.setAttribute("aria-label",group.label+" testimonials and referrals");
 const head=el("div","ss-t-head"),label=el("div"),heading=el("h4","","Customer testimonials and referrals");label.append(heading,el("span","ss-t-tag","QA preview"));if(group.code==="09A")label.append(el("span","ss-t-tag","Offer Negotiation"));head.append(label);const count=el("span","ss-t-count");count.setAttribute("aria-live","polite");head.append(count);
 const box=el("div","ss-t-box"),panels=items.map((item,i)=>{const p=el("div","ss-t-slide");p.setAttribute("role","group");p.setAttribute("aria-label","Evidence "+(i+1));p.append(imageButton(item,false),el("h5","",item.qaOnly?"Featured customer evidence · QA slot "+(i+1):item.title||"Featured customer evidence"));evidenceText(item,p);return p;});
 if(items.length>1){const last=el("div","ss-t-slide");last.append(navCard(group,false));panels.push(last);}
 box.append(...panels);root.append(head,box);
 let current=0,prev,next,dots=[];
 function show(i){current=Math.max(0,Math.min(i,panels.length-1));panels.forEach((p,j)=>p.hidden=j!==current);count.textContent=(current+1)+" of "+panels.length;if(prev){prev.disabled=current===0;next.disabled=current===panels.length-1;dots.forEach((d,j)=>d.setAttribute("aria-current",String(j===current)));}}
 if(items.length>1){const controls=el("div","ss-t-controls");prev=el("button","","‹");next=el("button","","›");prev.type=next.type="button";prev.setAttribute("aria-label","Previous evidence");next.setAttribute("aria-label","Next evidence");prev.onclick=()=>show(current-1);next.onclick=()=>show(current+1);controls.append(prev);panels.forEach((_,i)=>{const d=el("button","ss-t-dot");d.type="button";d.setAttribute("aria-label",i===panels.length-1?"Show all testimonials": "Evidence "+(i+1));d.append(el("span"));d.onclick=()=>show(i);dots.push(d);controls.append(d);});controls.append(next);box.append(controls);
 root.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();show(current+(e.key==="ArrowRight"?1:-1));}});
 let touch=null;box.addEventListener("touchstart",e=>{if(e.touches.length===1)touch=[e.touches[0].clientX,e.touches[0].clientY];},{passive:true});box.addEventListener("touchend",e=>{if(!touch)return;const t=e.changedTouches[0],dx=t.clientX-touch[0],dy=t.clientY-touch[1];touch=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5)show(current+(dx<0?1:-1));},{passive:true});box.addEventListener("touchcancel",()=>{touch=null;},{passive:true});
 }else{count.hidden=true;box.append(navCard(group,true));}
 show(0);
});
const feed=document.getElementById("ss-t-feed");
if(feed){const select=document.getElementById("ss-t-service-filter"),pills=[...document.querySelectorAll("[data-ss-t-type]")],empty=document.getElementById("ss-t-empty"),result=document.getElementById("ss-t-results");let type="All";
 groups.forEach(g=>{const items=g.items.filter(usable);if(!items.length)return;const opt=el("option","",g.label);opt.value=g.code;select.append(opt);const section=el("section","ss-t-group");section.id="feedback-"+g.code;section.dataset.service=g.code;section.setAttribute("aria-label",g.label);
 items.forEach(item=>{const card=el("article","ss-t-evidence");card.dataset.type=item.type||"Testimonial";const heading=el("h2","",g.label),title=el("h3","",item.qaOnly?"Customer testimonials and referrals · QA slot "+item.slot:item.title||"Customer testimonials and referrals");const row=el("div","ss-t-evidence-row"),copy=el("div");evidenceText(item,copy);if(item.qaOnly)copy.append(el("p","ss-t-meta","Sample filter category: "+item.type+""));const a=el("a","ss-t-return","Explore service →");a.href=linkFor(g,true);copy.append(a);row.append(imageButton(item,true),copy);card.append(heading,title,row);section.append(card);});feed.append(section);});
 function filter(){let count=0;feed.querySelectorAll(".ss-t-group").forEach(g=>{let visible=0;g.querySelectorAll(".ss-t-evidence").forEach(c=>{c.hidden=(select.value!=="All"&&select.value!==g.dataset.service)||(type!=="All"&&type!==c.dataset.type);if(!c.hidden)visible++;});g.hidden=!visible;count+=visible;});empty.hidden=count!==0;result.textContent=count+" QA preview item"+(count===1?"":"s");pills.forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.ssTType===type)));}
 select.addEventListener("change",filter);pills.forEach(b=>b.addEventListener("click",()=>{type=b.dataset.ssTType;filter();}));
 function anchor(){const m=location.hash.match(/^#feedback-(\w+)$/);if(m&&groups.some(g=>g.code===m[1])){select.value=m[1];type="All";filter();document.getElementById("feedback-"+m[1])?.scrollIntoView({block:"start"});}}
 filter();anchor();window.addEventListener("hashchange",anchor);
}
})();
