/* Demo interactiva Metaluz. JS puro, sin red. La fecha se procesa solo en este navegador: no se envía ni se guarda. */
(function(){
 var $=function(i){return document.getElementById(i)};
 var root=document.documentElement;
 var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(!RM)root.classList.add('js-m');
 window.__interactuo='no';
 function setInt(v){if(window.__interactuo===v)return;window.__interactuo=v;if(window.__setTallyInteractuo)window.__setTallyInteractuo(v)}
 // Reveal al hacer scroll
 var rv=document.querySelectorAll('.rv');
 if('IntersectionObserver' in window&&!RM){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.15});rv.forEach(function(x){io.observe(x)})}
 else rv.forEach(function(x){x.classList.add('in')});
 // Demo
 var demo=$('demo-box');if(!demo)return;
 var C=408.4,MAXR=90,steps=['s1','s2','s3','s4'],cur=0,days=0,examName='',dateTxt='',answered=null,raf=0;
 function go(n,focus){cur=n;steps.forEach(function(s,i){$(s).hidden=i!==n});
  var d=document.querySelectorAll('#dots i');d.forEach(function(x,i){x.classList.toggle('on',i===n)});
  $('paso').textContent='Paso '+(n+1)+' de 4';
  if(focus!==false){var h=$(steps[n]).querySelector('h3.st');if(h){h.setAttribute('tabindex','-1');h.focus({preventScroll:false})}}}
 function today(){var t=new Date();return Date.UTC(t.getFullYear(),t.getMonth(),t.getDate())}
 function iso(ms){var d=new Date(ms);return d.getUTCFullYear()+'-'+('0'+(d.getUTCMonth()+1)).slice(-2)+'-'+('0'+d.getUTCDate()).slice(-2)}
 var di=$('fecha');
 try{di.min=iso(today());di.max=iso(today()+730*864e5)}catch(e){}
 function parse(v){var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(v);if(!m)return null;var y=+m[1],mo=+m[2],d=+m[3];var ms=Date.UTC(y,mo-1,d);var t=new Date(ms);if(t.getUTCFullYear()!==y||t.getUTCMonth()!==mo-1||t.getUTCDate()!==d)return null;return ms}
 function err(t){var e=$('derr');document.querySelector('.chips').setAttribute('aria-invalid',/examen/i.test(t)?'true':'false');e.textContent=t;e.classList.toggle('show',!!t);di.classList.toggle('bad',!!t&&/fecha|pasó|lejos/i.test(t));di.setAttribute('aria-invalid',t&&/fecha|pasó|lejos/i.test(t)?'true':'false')}
 $('f1').addEventListener('submit',function(ev){
  ev.preventDefault();
  var ex=document.querySelector('input[name=ex]:checked');
  if(!ex){err('Elige tu examen para continuar.');var f0=document.querySelector('input[name=ex]');if(f0)f0.focus();return}
  var ms=parse(di.value);
  if(ms===null){err('Escribe una fecha válida, por ejemplo 15/06/2027.');di.focus();return}
  var n=Math.round((ms-today())/864e5);
  if(n<0){err('Esa fecha ya pasó. Escribe una fecha de hoy en adelante.');di.focus();return}
  if(n>730){err('Esa fecha está muy lejos. Escribe una fecha dentro de los próximos 2 años.');di.focus();return}
  err('');days=n;examName=ex.getAttribute('data-n');
  try{dateTxt=new Date(ms).toLocaleDateString('es-MX',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})}catch(e){dateTxt=di.value}
  startStep2()});
 function startStep2(){
  go(1);setInt('si');
  var ring=$('ring'),fg=ring.querySelector('.fg'),num=$('numd'),lbl=$('faltan'),tc=$('tcard');
  ring.classList.toggle('soon',days<=14);ring.classList.toggle('hoy',days===0);tc.hidden=true;$('go3').hidden=true;
  var frac=Math.min(days,MAXR)/MAXR;
  var txt=days===0?'Tu examen es hoy':days===1?'Falta 1 día':'Faltan '+days+' días';
  function fin(){num.textContent=days;$('ud').textContent=days===1?'día':'días';fg.style.strokeDashoffset=C*(1-frac);lbl.firstChild.nodeValue=txt;$('vlive').textContent=days===0?'Tu examen es hoy.':txt+' para tu examen '+examName+'.';
   $('ex-s').textContent='Examen '+examName+' · '+dateTxt;tc.hidden=false;$('go3').hidden=false;
   // 0 días: no hay "Faltan 0"
  }
  cancelAnimationFrame(raf);
  if(RM||days===0){fin();return}
  num.textContent='0';fg.style.strokeDashoffset=C;lbl.firstChild.nodeValue=' ';
  var dur=Math.min(1400,500+days*5),t0=null;
  function tick(t){if(t0===null)t0=t;var p=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-p,3);
   num.textContent=Math.round(days*e);fg.style.strokeDashoffset=C*(1-frac*e);
   if(p<1)raf=requestAnimationFrame(tick);else fin()}
  raf=requestAnimationFrame(tick)}
 $('back2').addEventListener('click',function(){cancelAnimationFrame(raf);go(0)});
 $('go3').addEventListener('click',function(){go(2)});
 // Pregunta de ejemplo: 3x + 5 = 20 -> x = 5
 var OPTS=[3,5,15,25],RIGHT=5;
 var ob=document.querySelectorAll('.opt-b');
 function tickSvg(){return '<svg class="tick pop" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M7 12.5l3.2 3.2L17 9"/></svg>'}
 ob.forEach(function(b){b.addEventListener('click',function(){
  if(answered!==null)return;var v=+b.getAttribute('data-v');answered=v;
  ob.forEach(function(x){x.disabled=true;var xv=+x.getAttribute('data-v');if(xv===RIGHT){x.classList.add('ok');x.querySelector('.mk').textContent='Correcta'}else if(xv===v){x.classList.add('no');x.querySelector('.mk').textContent='Tu respuesta'}});
  var fb=$('fb'),good=v===RIGHT;fb.className='fb show '+(good?'ok':'no');
  $('fbt').innerHTML=good?tickSvg()+' ¡Correcto!':'Casi. La respuesta correcta es 5.';
  $('recap-q').textContent=good?'Respondiste bien la pregunta de ejemplo.':'Practicaste una pregunta y viste cómo se resuelve.';
  $('go4').hidden=false;$('go4').focus()})});
 $('rep').addEventListener('click',function(){var m=$('repm');m.classList.add('show');m.textContent='Así podrías avisarnos si una pregunta está mal. Es una simulación: no se envió nada.'});
 $('go4').addEventListener('click',function(){
  $('r1').textContent=(days===0?'Tu examen es hoy.':days===1?'Falta 1 día para tu examen '+examName+'.':'Faltan '+days+' días para tu examen '+examName+'.');
  go(3)});
 $('again').addEventListener('click',function(){di.value='';var xs=document.querySelectorAll('input[name=ex]');xs.forEach(function(x){x.checked=false});err('');answered=null;ob.forEach(function(x){x.disabled=false;x.className='opt-b';x.querySelector('.mk').textContent=''});$('fb').className='fb';$('go4').hidden=true;$('repm').className='rep-msg';go(0)});
 $('tomail').addEventListener('click',function(){var t=$('correo');t.scrollIntoView({behavior:RM?'auto':'smooth',block:'start'});var e=$('email');if(e&&e.offsetParent)setTimeout(function(){e.focus({preventScroll:true})},RM?0:450)});
 $('skip').addEventListener('click',function(){var t=$('correo');t.scrollIntoView({behavior:RM?'auto':'smooth',block:'start'})});
 $('hero-demo').addEventListener('click',function(ev){ev.preventDefault();$('demo').scrollIntoView({behavior:RM?'auto':'smooth',block:'start'})});
})();
