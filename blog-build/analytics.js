// Reuse Sirat's existing consent, test-mode and first-touch schema.
(()=>{'use strict';
const b=document.body, qa=b.dataset.mode!=='production'||location.origin!=='https://zosql.github.io'||!/^\/reverse-recruiting-services\/blog\/(?:[a-z0-9-]+\/)?(?:index\.html)?$/.test(location.pathname)||new URLSearchParams(location.search).get('jl_test')==='1';
const id='G-5XBS7EEQGQ', key='sirat_production_analytics_v1', touch='sirat_production_first_touch_v1', article=document.querySelector('.reading'), byId=x=>document.getElementById(x), params=new URLSearchParams(location.search), events=[];
const clean=k=>{const v=params.get(k)||'';return /^[a-zA-Z0-9_.-]{1,64}$/.test(v)?v:''};
const campaign={submission_source:clean('utm_source'),submission_medium:clean('utm_medium'),submission_campaign:clean('utm_campaign')};
let allowed=false,loaded=false,engaged=false,seconds=0;
const path=location.origin+location.pathname,ref=(()=>{try{return document.referrer?new URL(document.referrer).origin:''}catch{return ''}})();
function emit(name,data={}){const p={page_id:article?'sirat_blog_article':'sirat_blog_index',source_code:'SS-WEB',event_schema_version:'2',test_mode:qa?'test':'normal',article_id:article?.dataset.id||undefined,article_slug:b.dataset.article||undefined,topic:b.dataset.topic||undefined,service_code:article?.dataset.service||undefined,...data};if(qa){if(allowed)events.push({name,...p});return}if(allowed&&loaded)window.gtag('event',name,{...p,send_to:id});}
if(qa)window.siratBlogPreviewEvents=events;
function pref(){try{return localStorage.getItem(key)}catch{return null}}
function set(on){allowed=on;byId('blog-consent').hidden=true;if(!qa){try{localStorage.setItem(key,on?'allow':'deny');if(on&&!sessionStorage.getItem(touch))sessionStorage.setItem(touch,JSON.stringify(campaign))}catch{}window['ga-disable-'+id]=!on}if(!on||loaded)return;loaded=true;if(!qa){window.dataLayer=window.dataLayer||[];window.gtag=function(){window.dataLayer.push(arguments)};gtag('js',new Date());gtag('config',id,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,page_location:path,page_referrer:ref,campaign_source:campaign.submission_source||undefined,campaign_medium:campaign.submission_medium||undefined,campaign_name:campaign.submission_campaign||undefined});const s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+id;document.head.append(s)}emit('page_view',{page_location:path,page_referrer:ref});}
byId('blog-privacy').onclick=()=>byId('blog-consent').hidden=false;byId('blog-allow').onclick=()=>set(true);byId('blog-deny').onclick=()=>set(false);
if(qa)byId('blog-consent').hidden=false;else if(pref()==='allow')set(true);else if(pref()!=='deny')byId('blog-consent').hidden=false;
document.addEventListener('click',e=>{const a=e.target.closest?.('[data-track]');if(a)emit(a.dataset.track,{cta_destination:a.dataset.destination||undefined});});
document.addEventListener('blog:shared',()=>emit('article_share_clicked'));
let searchUsed=false;document.addEventListener('input',e=>{if(!searchUsed&&allowed&&['search','theme','archive'].includes(e.target.id)){searchUsed=true;emit('article_search_used')}});
if(article)setInterval(()=>{if(allowed&&!engaged&&document.visibilityState==='visible'){seconds++;if(seconds>=30){engaged=true;emit('article_engaged',{engagement_seconds:30})}}},1000);
})();
