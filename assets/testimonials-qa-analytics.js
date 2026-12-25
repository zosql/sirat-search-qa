/* Phase 2D: QA-local Schema v2 collector. No network transport. */
(function(){
"use strict";
if(location.origin!=="https://zosql.github.io"||!/^\/sirat-search-qa(?:\/|$)/.test(location.pathname)||window.SS_QA_TESTIMONIAL_ANALYTICS)return;
const gallery=/^\/sirat-search-qa\/testimonials(?:\/index\.html|\/)?$/.test(location.pathname);
const pageId=gallery?"sirat_testimonials":"sirat_services",events=window.__qaAnalyticsEvents=[];
const viewed=new Set(),watched=new Map();
function record(payload){
 if(payload.test_mode!=="test"||String(payload.event_schema_version)!=="2"||payload.source_code!=="SS-WEB")return;
 const entry=Object.freeze({...payload});events.push(entry);console.info("[QA analytics]",entry);
}
function emit(name,data={}){
 const payload={name,...data,page_id:pageId,source_code:"SS-WEB",event_schema_version:"2",test_mode:"test"};
 record(payload);
 if(Array.isArray(window.siratPreviewEvents))window.siratPreviewEvents.push({...payload});
}
const serviceCode=code=>/^\d{2}A?$/.test(code)&&Number(code.slice(0,2))>=1&&Number(code.slice(0,2))<=10?"svc_"+code.slice(0,2):"multi_service";
function evidenceId(item){
 if(!item||item.qaOnly||item.status!=="approved"||!item.image)return null;
 const path=new URL(item.image,"https://zosql.github.io/sirat-search-qa/").pathname;
 // Stable ID of the approved screenshot, independent of group, slot or rank.
 let hash=2166136261;for(let i=0;i<path.length;i++)hash=Math.imul(hash^path.charCodeAt(i),16777619);
 return "ev_"+(hash>>>0).toString(16).padStart(8,"0");
}
const evidenceType=type=>({"Testimonial":"testimonial","Success story":"success_story","Referral":"referral"}[type]||"testimonial");
function context(item,surface,code){
 const evidence_id=evidenceId(item);if(!evidence_id)return null;
 return {evidence_id,testimonial_surface:surface,evidence_type:evidenceType(item.type),service_code:serviceCode(code)};
}
function galleryContext(item,groups){
 const data=context(item,"gallery","");if(!data)return null;
 const codes=new Set(groups.filter(g=>g.items.some(i=>evidenceId(i)===data.evidence_id)).map(g=>serviceCode(g.code)));
 data.service_code=codes.size===1?[...codes][0]:"multi_service";return data;
}
const key=data=>data.testimonial_surface+"|"+data.evidence_id;
function cancel(state){clearTimeout(state.timer);state.timer=null;}
function visible(node){
 if(!node.isConnected||document.visibilityState!=="visible"||node.closest("[hidden]")||!node.getClientRects().length)return false;
 const r=node.getBoundingClientRect(),w=document.documentElement.clientWidth,h=document.documentElement.clientHeight;
 const area=r.width*r.height,intersection=Math.max(0,Math.min(r.right,w)-Math.max(r.left,0))*Math.max(0,Math.min(r.bottom,h)-Math.max(r.top,0));
 return area>0&&intersection/area>=0.5;
}
function arm(node,state){
 if(state.timer!==null||!state.eligible||viewed.has(key(state.data))||!visible(node))return;
 state.timer=setTimeout(()=>{
  state.timer=null;if(!state.eligible||!visible(node)||viewed.has(key(state.data)))return;
  viewed.add(key(state.data));emit("testimonial_viewed",state.data);
 },1000);
}
const observer=typeof IntersectionObserver==="function"?new IntersectionObserver(entries=>{
 for(const entry of entries){const state=watched.get(entry.target);if(!state)continue;
  state.eligible=entry.isIntersecting&&entry.intersectionRatio>=0.5;
  if(state.eligible)arm(entry.target,state);else cancel(state);
 }
},{threshold:[0,0.5,1]}):null;
function watch(node,data){
 if(!observer||!data||viewed.has(key(data)))return;
 watched.set(node,{data,eligible:false,timer:null});observer.observe(node);
}
function unwatchWithin(root){
 for(const [node,state] of watched)if(root.contains(node)){cancel(state);observer.unobserve(node);watched.delete(node);}
}
document.addEventListener("visibilitychange",()=>{
 for(const [node,state] of watched){cancel(state);if(document.visibilityState==="visible")arm(node,state);}
});
function enlarged(data){if(data)emit("testimonial_enlarged",data);}
function serviceClicked(data,code){if(data)emit("testimonial_service_clicked",{...data,service_code:serviceCode(code)});}
function galleryOpened(groups){
 if(!gallery||events.some(e=>e.name==="testimonial_gallery_opened"))return;
 const match=location.hash.match(/^#feedback-(\w+)$/);
 const code=match&&groups.some(g=>g.code===match[1])?serviceCode(match[1]):"multi_service";
 emit("page_view",{testimonial_surface:"gallery",page_location:location.origin+location.pathname});
 emit("testimonial_gallery_opened",{testimonial_surface:"gallery",service_code:code});
}
window.SS_QA_TESTIMONIAL_ANALYTICS=Object.freeze({record,evidenceId,serviceCode,context,galleryContext,watch,unwatchWithin,enlarged,serviceClicked,galleryOpened});
})();
