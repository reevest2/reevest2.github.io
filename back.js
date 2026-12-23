/* Going back. One press of Back always leaves the page you are on and returns you to the place you came from. When you
   came from nowhere on this site, it takes you to the page this one stands under. */
(function(){
var K='sf-from',framed=self!==top,here=norm(location.pathname),practice=/\/try\/(?!user-guide)[^/]+$/.test(here),root=document.documentElement;
function norm(p){return p.replace(/\/$/,'/index.html')}
function save(v){try{sessionStorage.setItem(K,JSON.stringify(v))}catch(e){}}
function take(){try{var v=JSON.parse(sessionStorage.getItem(K));sessionStorage.removeItem(K);return v}catch(e){return null}}
function depth(){return framed?0:((history.state||{}).sf||0)}
function again(){if(depth())save({to:here,d:depth()});location.replace(location.pathname)}
if(practice&&!framed){
 var g=take();if(g&&g.to===here&&g.d)history.replaceState({sf:g.d},'');
 /* a practice you come back to starts at its beginning */
 var n=(performance.getEntriesByType('navigation')[0]||{}).type;if(n==='back_forward'&&location.search)again();
 addEventListener('pageshow',function(e){if(e.persisted)again()});
}
var from='';try{from=new URL(document.referrer)}catch(e){}
var inside=practice||(from&&from.origin===location.origin&&norm(from.pathname)!==here&&history.length>1);
if(inside&&!framed)root.classList.add('c-canback');
function out(steps,href){if(steps&&history.length>steps)history.go(-steps);else location.href=href}
if(!/(^| )sf-in-walk( |$)/.test(root.className))document.addEventListener('click',function(e){
 var a=e.target.closest&&e.target.closest('a[href]');if(!a||e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 if(a.closest('.shot')){e.preventDefault();return}
 if(a.closest('.stage'))return;
 if(a.classList.contains('c-back')){e.preventDefault();practice?out(depth()?1:0,a.href):inside?history.back():location.href=a.href;return}
 if(a.classList.contains('leave')){e.preventDefault();out(depth(),a.href);return}
 if(a.closest('.ifs')){e.preventDefault();if(depth())save({to:here,d:depth()});location.replace(a.href);return}
 var u=new URL(a.href),p=norm(u.pathname);if(u.origin!==location.origin||a.id==='play')return;
 if(p===here&&!framed){e.preventDefault();var t=u.hash&&document.getElementById(u.hash.slice(1));
  if(t){if(window.sfOpen)sfOpen(t);t.scrollIntoView();t.tabIndex=-1;t.style.outline='0';t.focus({preventScroll:true})}else scrollTo(0,0);
  if(u.hash)history.replaceState(history.state,'',u.hash);return}
 if(/\/try\/(?!user-guide)[^/]+$/.test(p))save({to:p,d:practice&&!framed?(depth()?depth()+1:0):1});
},true);
})();
