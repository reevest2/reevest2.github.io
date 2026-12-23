/* "Change the look": another brand file, and nothing else. The choice is kept in this browser only. */
(function(){
var K='sf-look',names=["blueprint","paper","workshop"],link=document.getElementById('c-brand'),now='';
function kept(){try{return localStorage.getItem(K)}catch(e){return null}}
function put(v){if(names.indexOf(v)<0)v="blueprint";if(v!==now){now=v;link.href=link.href.replace(/brand-[a-z]+\.css/,'brand-'+v+'.css')}
 document.querySelectorAll('.c-look button').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.look===v))})}
put(kept());
document.addEventListener('DOMContentLoaded',function(){var box=document.querySelector('.c-look');if(!box)return;box.hidden=false;put(kept());
 box.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;try{localStorage.setItem(K,b.dataset.look)}catch(x){}put(b.dataset.look)})});
addEventListener('pageshow',function(e){if(e.persisted)put(kept())});
})();
