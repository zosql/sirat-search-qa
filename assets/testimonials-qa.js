/* T-02 QA carousel: no tracking, storage, third-party requests or customer data. */
(function(){
"use strict";
if(!/^\/sirat-search-qa(?:\/|$)/.test(location.pathname))return;
const groups=window.SS_TESTIMONIAL_QA;
if(!Array.isArray(groups))return;
const node=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text)el.textContent=text;return el;};
document.querySelectorAll(".ss-t-carousel[data-ss-t-group]").forEach((root)=>{
 const group=groups.find(g=>g.code===root.dataset.ssTGroup);
 if(!group||!Array.isArray(group.items)||!group.items.length)return;
 const items=group.items;
 root.setAttribute("role","group");root.setAttribute("aria-label",group.label+" testimonial QA preview");
 const panels=items.map((item,i)=>{
   const panel=node("div","ss-t-panel");panel.setAttribute("role","group");panel.setAttribute("aria-label","Preview item "+(i+1)+" of "+items.length);
   panel.append(node("p","ss-t-kicker","QA placeholder · not customer feedback"));
   panel.append(node("p","","Testimonial slot "+(i+1)+" for "+group.label+"."));
   panel.append(node("p","","Actual feedback, attribution and any source link are withheld until publication clearance."));
   return panel;
 });
 root.replaceChildren(...panels);
 let active=0;
 let prev,next,status;
 function show(index){active=Math.max(0,Math.min(index,panels.length-1));panels.forEach((p,i)=>p.hidden=i!==active);if(status){status.textContent=(active+1)+" of "+panels.length;prev.disabled=active===0;next.disabled=active===panels.length-1;}}
 if(panels.length>1){
   const controls=node("div","ss-t-controls");prev=node("button","","Previous");next=node("button","","Next");prev.type=next.type="button";prev.setAttribute("aria-label","Previous "+group.label+" preview");next.setAttribute("aria-label","Next "+group.label+" preview");
   status=node("span","ss-t-status");status.setAttribute("role","status");status.setAttribute("aria-live","polite");status.setAttribute("aria-atomic","true");
   prev.addEventListener("click",()=>show(active-1));next.addEventListener("click",()=>show(active+1));
   controls.append(prev,status,next);root.append(controls);
 }
 show(0);
});
})();
