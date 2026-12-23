/* The rules behind a step (practice pages), and the matching parts (behind the scenes). */
(function(){
document.querySelectorAll('.trace').forEach(function(s){
 var kept='';function show(k){s.querySelectorAll('[data-k]').forEach(function(e){e.classList.toggle('on',!!k&&e.dataset.k===k)})}
 function near(e){var x=e.target.closest&&e.target.closest('[data-k]');return x&&x.dataset.k}
 s.addEventListener('mouseover',function(e){show(near(e)||kept)});s.addEventListener('mouseleave',function(){show(kept)});
 s.addEventListener('click',function(e){var k=near(e);if(!k)return;kept=kept===k?'':k;show(kept);s.querySelectorAll('.chips button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.k===kept)})});
});
var data=document.getElementById('sf-rules'),card=document.querySelector('.practice .card');if(!data||!card)return;
var R=JSON.parse(data.textContent),box=document.getElementById('behind'),btn=document.querySelector('.sf-see'),last='';
function add(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;e.textContent=text;box.append(e)}
function draw(){var at=card.dataset.at;if(!at||at===last)return;last=at;var a=at.split(','),c=R[a[0]][a[1]],k=a[2],many=c.r.length>1;
 box.textContent='';box.scrollTop=0;
 add('p','head',k==='start'?'Coming up':k==='end'?(c.no?'This rule said no':(c.free?'What this step wrote down':many?'None of these rules said no, so it was done':'The rule allowed it')):k==='look'?'This rule says no here':/request|yes/.test(k)?(c.free?'What this step writes down':c.no?'This rule will say no':many?'Your press will be held against these rules':'Your press will be held against this rule'):'This step only gets you ready. The rules come with the last press');
 c.r.forEach(function(x){add('p','',x[1]);if(x[2])add('p','by',x[2]);add('pre','',x[0])})}
function open(on){box.hidden=!on;btn.setAttribute('aria-expanded',on);document.body.classList.toggle('sf-open',on);if(on){last='';draw()}dispatchEvent(new Event('resize'))}
btn.addEventListener('click',function(){open(box.hidden)});
card.addEventListener('click',function(e){if(e.target.closest('.ifs a')&&!box.hidden)try{sessionStorage.setItem('sf-see','1')}catch(x){}},true);
new MutationObserver(function(){if(!box.hidden){draw();dispatchEvent(new Event('resize'))}}).observe(card,{childList:true,attributes:true});
try{if(sessionStorage.getItem('sf-see')){sessionStorage.removeItem('sf-see');open(true)}}catch(x){}
})();
