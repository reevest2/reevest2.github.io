/* The tour: four things on the site's own pages. One thing is marked and one sentence says what to do. */
(function(){
var K='sf-tour',up=document.documentElement.dataset.up||'',S=[["index.html","[data-stop=\"part-opening\"]","This is what the site is about. Read it, then go on."],["mocks.html","[data-stop=\"choose-brand\"]","Press “Happy Paws”. The same product puts on another look.","change"],["documents/one-rule-changed.html","[data-stop=\"placed-changed-part-1\"]","One number was changed in one rule. This is what followed by itself."],["behind-the-scenes.html","[data-stop=\"part-matching-parts\"]","Press “How many”. That part lights up in the rule, the sentence and the page.","click"]];
function get(){try{var v=sessionStorage.getItem(K);return v===null?-1:+v}catch(e){return -1}}
function set(n){try{n<0?sessionStorage.removeItem(K):sessionStorage.setItem(K,n)}catch(e){}}
function here(p){var h=location.pathname.replace(/\/$/,'/index.html');return h.slice(-p.length-1)==='/'+p}
var box,lit;
function clear(){if(box)box.remove();if(lit)lit.classList.remove('sf-lit');box=lit=null}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e}
function leave(){set(-1);clear()}
function go(n){set(n);if(n<S.length&&!here(S[n][0])){location.href=up+S[n][0];return}show(true)}
function show(first){clear();var n=get();if(n<0)return;
 if(n<S.length&&!here(S[n][0]))for(var m=n-1;m>=0;m--)if(here(S[m][0])){set(n=m);break}
 var done=n>=S.length,s=S[n],on=!done&&here(s[0]);if(done&&!here(S[S.length-1][0]))return leave();
 box=el('section','sf-tour');box.setAttribute('aria-label',"The tour");box.tabIndex=-1;
 var p=el('p','',done?"That was the tour. Now try the garden rota yourself.":on?s[2]:"You are off the tour. It goes on where you left it.");p.setAttribute('role','status');
 if(!done)box.append(el('small','',(n===0&&on?"Welcome. Four things to see, about two minutes."+' ':'')+"{n} of {m}".replace('{n}',n+1).replace('{m}',S.length)));
 box.append(p);var row=el('div'),next;
 if(done){next=el('a','c-btn c-main',"Take a turn");next.href=up+"try/take-a-turn.html";next.onclick=function(){set(-1)}}
 else{next=el('button','c-btn c-main',on?(n===S.length-1?"Finish":"Next"):"Go on with the tour");next.type='button';next.onclick=function(){go(on?n+1:n)}}
 var bye=el('button','bye',done?"Close":"Leave the tour");bye.type='button';bye.onclick=leave;row.append(next,bye);box.append(row);document.body.append(box);
 if(on){lit=document.querySelector(s[1]);if(lit){lit.classList.add('sf-lit');lit.scrollIntoView({block:'center'});
  if(s[3])lit.addEventListener(s[3],function(){if(box&&get()===n)p.textContent="That is it. Go on when you have seen it."},{once:true})}}
 if(first)box.focus({preventScroll:true})}
document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('[data-tour]')){e.preventDefault();go(0)}});
addEventListener('pageshow',function(){show(false)});
})();
