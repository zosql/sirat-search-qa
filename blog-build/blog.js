(()=>{const $=id=>document.getElementById(id),filters=document.querySelector('.filters'),copy=document.querySelector('.copy');// Deter conventional copying without hiding readable HTML or breaking form inputs.
const reading=document.querySelector('.reading');
if(reading){document.addEventListener('copy',event=>{
 const target=event.target;if(target instanceof Element && target.closest('input,textarea,[contenteditable="true"]'))return;
 const selection=window.getSelection();
 if(selection && !selection.isCollapsed && selection.rangeCount && selection.getRangeAt(0).intersectsNode(reading)){
  event.preventDefault();const status=reading.querySelector('.status');if(status)status.textContent='Article copying is restricted. Use the citation link instead.';
 }
});}
if(copy&&navigator.clipboard){copy.hidden=false;copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(document.querySelector('link[rel="canonical"]').href);document.querySelector('.status').textContent='Link copied.';document.dispatchEvent(new Event('blog:shared'))}catch{document.querySelector('.status').textContent='Could not copy; use the address bar.'}})}if(!filters)return;const cards=[...document.querySelectorAll('.card')];let full=new Map();function apply(){const terms=$('search').value.toLowerCase().trim().split(/\s+/).filter(Boolean),theme=$('theme').value,archive=$('archive').value;let count=0;for(const c of cards){const t=(c.textContent+' '+(full.get(c.dataset.id)||'')).toLowerCase();c.hidden=!(terms.every(x=>t.includes(x))&&(!theme||c.dataset.theme===theme)&&(!archive||c.dataset.date.startsWith(archive)));if(!c.hidden)count++}$('count').textContent=count?count+' article'+(count===1?'':'s'):'No articles match your filters.'}filters.hidden=false;for(const id of ['search','theme','archive'])$(id).addEventListener('input',apply);$('reset').addEventListener('click',()=>{for(const id of ['search','theme','archive'])$(id).value='';apply();$('search').focus()});fetch('search-index.json').then(r=>{if(!r.ok)throw Error();return r.json()}).then(data=>{full=new Map(data.map(a=>[a.id,a.text+' '+a.tags.join(' ')]));apply()}).catch(()=>{});})();

