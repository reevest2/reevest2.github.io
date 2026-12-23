/* On a phone the numbered sections of a long page are rows to press, so that a thumb can skim them. */
(function(){
var small=matchMedia('(max-width:820px)').matches,all=document.querySelector('.c-everything'),K='sf-open:'+location.pathname,set=[];
if(all&&small)all.open=false;
window.sfOpen=function(t){for(var e=t;e;e=e.parentElement){if(e.tagName==='DETAILS'&&e!==t.parentElement)e.open=true;if(e.sfOpen)e.sfOpen(true)}};
if(!small||!document.querySelector('main.c-folds'))return;
function fold(head,parts,box,open){var b=document.createElement('button');b.type='button';b.className='c-fold';b.innerHTML=head.innerHTML;head.textContent='';head.append(b);
 box.sfOpen=function(v){b.setAttribute('aria-expanded',v);parts.forEach(function(p){p.classList.toggle('c-shut',!v)})};box.sfOpen(open);
 b.addEventListener('click',function(){box.sfOpen(b.getAttribute('aria-expanded')!=='true')});set.push(b)}
var secs=[].slice.call(document.querySelectorAll('main .c-sec[id]')).filter(function(s){return s.querySelector('.c-sec-h')&&!s.querySelector('.c-places')}),steps=[].slice.call(document.querySelectorAll('main .step,main .lang,main .claim'));
if(secs.length>=3)secs.forEach(function(s){fold(s.querySelector('.c-sec-h h2'),[s.querySelector('.c-sec-b')],s,false)});
else if(steps.length>=3)steps.forEach(function(s){var h=s.querySelector('h3');if(h)s.prepend(h);if(h)fold(h,[].slice.call(s.children).filter(function(c){return c!==h}),s,false)});
var kept;try{kept=JSON.parse(sessionStorage.getItem(K)||'[]')}catch(e){kept=[]}
var nav=(performance.getEntriesByType('navigation')[0]||{}).type;
if(nav==='back_forward'||nav==='reload')kept.forEach(function(i){if(set[i])set[i].click()});
function reach(){var t=location.hash&&document.getElementById(decodeURIComponent(location.hash.slice(1)));if(t){sfOpen(t);t.scrollIntoView()}}
reach();addEventListener('hashchange',reach);
addEventListener('pagehide',function(){try{sessionStorage.setItem(K,JSON.stringify(set.map(function(b,i){return b.getAttribute('aria-expanded')==='true'?i:-1}).filter(function(i){return i>=0})))}catch(e){}});
})();
