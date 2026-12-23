/* A page of this site when it stands in the frame of the tour: it rings what it is asked to, and says what was pressed. */
(function(){
if(self===top||window.name!=='sf-walk')return;
var root=document.documentElement,ringed=null,want=null;root.classList.add('sf-framed','sf-in-walk');
function here(p){return p.replace(/^.*?\/(?=((try|documents|dogtrainer|stories)\/)?[^/]*$)/,'').replace(/^$/,'index.html')}
function say(m){m.sf='page';parent.postMessage(m,'*')}
function find(w){return document.querySelector(w.css)}
function clear(){if(ringed){ringed.classList.remove('sf-now');ringed.removeAttribute('data-n')}ringed=null}
function ring(m){if(m.keep){if(ringed)ringed.dataset.n=m.n;return}clear();want=m.ring;if(!want)return;ringed=find(want);if(!ringed)return;
 if(window.sfOpen)sfOpen(ringed);ringed.classList.add('sf-now');ringed.dataset.n=m.n;
 var a=ringed.getBoundingClientRect();scrollTo(0,scrollY+a.top-Math.max(12,(innerHeight-a.height)*.62))}
addEventListener('message',function(e){if(e.source!==parent||!e.data||e.data.sf!=='walk')return;if(e.data.top)scrollTo(0,0);if('ring'in e.data)ring(e.data)});
document.addEventListener('click',function(e){
 var c=e.target.closest('a[href],button,summary,label');if(!c||c.closest('.c-do')&&c.tagName!=='A')return;
 if(c.closest('.c-sec-h,.step h3')&&!c.matches('a'))return;
 var label=(c.textContent||'').trim().slice(0,60);
 if(c.tagName==='A'){e.preventDefault();e.stopImmediatePropagation();if(c.closest('.c-do'))return;var u=new URL(c.href),same=u.origin===location.origin&&(location.protocol!=='file:'||/\.html$/.test(u.pathname));
  if(!same||/\.gif$/.test(u.pathname))return say({kind:'other',label:label});
  var p=here(u.pathname);say({kind:'link',to:p,label:label});if(p!==here(location.pathname))location.replace(u.pathname+'?in-the-tour'+u.hash);return}
 var hit=ringed&&(c===ringed);setTimeout(function(){say(hit?{kind:'more',thing:want.thing,label:label}:{kind:'other',label:label})},0)},true);
/* a practice says when it is done */
addEventListener('DOMContentLoaded',function(){var c=document.querySelector('.c-do .card');if(c)new MutationObserver(function(){if(c.querySelector('.sf-then')&&!c.dataset.told){c.dataset.told=1;say({kind:'done'})}}).observe(c,{childList:true,subtree:true})});
addEventListener('load',function(){say({here:here(location.pathname)})});
})();
