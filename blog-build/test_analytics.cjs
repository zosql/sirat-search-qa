const vm=require('node:vm'),assert=require('node:assert/strict'),fs=require('node:fs');
const code=fs.readFileSync(__dirname+'/analytics.js','utf8');
function simulate({qa=false,test=false,pref=null,ref='https://www.google.com/search?q=private'}={}){
 const listeners={},els={},sent=[],storage=new Map(pref?[['sirat_production_analytics_v1',pref]]:[]),session=new Map(),scripts=[],timers=[];
 const get=id=>els[id]??=( {hidden:true} );
 const article={dataset:{id:'public-article',service:'02'}};
 const location={origin:'https://zosql.github.io',pathname:qa?'/sirat-search-qa/blog/example/':'/reverse-recruiting-services/blog/example/',search:test?'?jl_test=1':'?utm_source=linkedin&utm_medium=social&utm_campaign=example'};
 const document={body:{dataset:{mode:qa?'qa':'production',article:'example',topic:'Topic'}},querySelector:()=>article,getElementById:get,referrer:ref,visibilityState:'visible',addEventListener:(k,fn)=>listeners[k]=fn,createElement:()=>({}),head:{append:s=>scripts.push(s)}};
 const api={URL,URLSearchParams,location,document,localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},sessionStorage:{getItem:k=>session.get(k),setItem:(k,v)=>session.set(k,v)},setInterval:fn=>timers.push(fn)};
 api.window=api;vm.createContext(api);vm.runInContext(code,api);
 return {api,els,storage,session,scripts,timers,listeners,get,click:()=>listeners.click({target:{closest:()=>({dataset:{track:'article_cta_clicked',destination:'02'}})}})};
}
let qa=simulate({qa:true});assert.equal(qa.scripts.length,0);qa.click();assert.equal(qa.api.siratBlogPreviewEvents.length,0);qa.get('blog-allow').onclick();qa.click();assert.equal(qa.api.siratBlogPreviewEvents.length,2);assert.equal(qa.api.siratBlogPreviewEvents[1].test_mode,'test');assert.equal(qa.storage.size,0);assert.equal(qa.session.size,0);qa.get('blog-deny').onclick();qa.click();assert.equal(qa.api.siratBlogPreviewEvents.length,2);
let test=simulate({test:true,pref:'allow'});assert.equal(test.scripts.length,0);test.get('blog-allow').onclick();assert.equal(test.api.siratBlogPreviewEvents[0].test_mode,'test');
let deny=simulate({pref:'deny'});deny.click();assert.equal(deny.scripts.length,0);assert.equal(deny.api.dataLayer,undefined);
let prod=simulate();assert.equal(prod.scripts.length,0);prod.get('blog-allow').onclick();assert.equal(prod.scripts.length,1);assert.equal(prod.session.size,1);prod.click();for(let i=0;i<30;i++)prod.timers[0]();prod.listeners.input({target:{id:'search',value:'private name'}});prod.listeners.input({target:{id:'search',value:'private name'}});prod.listeners['blog:shared']();let calls=prod.api.dataLayer.map(a=>Array.from(a));assert.equal(calls.filter(a=>a[0]==='event'&&a[1]==='page_view').length,1);assert.equal(calls.filter(a=>a[1]==='article_engaged').length,1);assert.equal(calls.filter(a=>a[1]==='article_search_used').length,1);assert(!JSON.stringify(calls).includes('private name'));assert(!JSON.stringify(calls).includes('q=private'));prod.get('blog-deny').onclick();const n=prod.api.dataLayer.length;prod.click();assert.equal(prod.api.dataLayer.length,n);assert.equal(prod.api['ga-disable-G-5XBS7EEQGQ'],true);
console.log('PASS: QA isolation, test isolation, denial, consent, first-touch, page-view, engagement, search minimisation, citation, revocation (simulated DOM)');
