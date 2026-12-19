(function(){
"use strict";
var K="organizador-v1",$=function(s){return document.querySelector(s)};
var MES=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
var DIA=["domingo","lunes","martes","miércoles","jueves","viernes","sábado"];
var REM=[["","Sin aviso"],["0","A la hora"],["5","5 min antes"],["15","15 min antes"],["30","30 min antes"],["60","1 hora antes"]];
function uid(){return Math.random().toString(36).slice(2,10)}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function def(){return{cats:[{id:"trabajo",name:"Trabajo",color:"#d9733b"},{id:"personal",name:"Personal",color:"#3b82d9"},{id:"gestiones",name:"Gestiones",color:"#8b5cf6"},{id:"ocio",name:"Ocio",color:"#16a34a"},{id:"salud",name:"Salud",color:"#e5484d"}],
blocks:{},tasks:{},notes:{},tpl:{0:[["08:00","16:00"]],1:[],2:[["08:00","16:00"]],3:[["08:00","16:00"]],4:[["08:00","16:00"]],5:[["08:00","16:00"],["19:30","00:00"]],6:[["08:00","16:00"],["19:30","00:00"]]},tplTitle:"Trabajo",tplCat:"trabajo",
set:{sound:true,tone:"campana"},fired:{}}}
var S;try{S=JSON.parse(localStorage.getItem(K))||def()}catch(e){S=def()}
var dd=def();for(var k in dd)if(S[k]==null)S[k]=dd[k];
function save(){try{localStorage.setItem(K,JSON.stringify(S))}catch(e){toast("No se pudo guardar")}}
function madrid(){var p={};new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Madrid",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(new Date()).forEach(function(x){p[x.type]=x.value});return{date:p.year+"-"+p.month+"-"+p.day,min:(+p.hour)*60+(+p.minute)}}
function ymd(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function pd(s){var a=s.split("-");return new Date(+a[0],a[1]-1,+a[2])}
function tm(s){if(!s)return null;var a=s.split(":");return(+a[0])*60+(+a[1])}
function endm(s,e){var x=tm(e);return(x<=tm(s))?1440:x}
function cat(id){return S.cats.find(function(c){return c.id===id})||{name:"Sin categoría",color:"#9a948c"}}
var sec="org",sel=madrid().date,view=pd(sel),mtab="h";
function blocks(d){return(S.blocks[d]||[]).slice().sort(function(a,b){return tm(a.s)-tm(b.s)})}
function tasks(d){return S.tasks[d]||[]}
function toast(t){var x=$("#toast");x.textContent=t;x.classList.remove("hidden");clearTimeout(toast.t);toast.t=setTimeout(function(){x.classList.add("hidden")},5000)}
/* sonido */
var AC;function tone(){if(!S.set.sound)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();AC.resume();var n=AC.currentTime;
var cfg={campana:{f:[880,1320,660],type:"sine",d:1.4,gap:.18},suave:{f:[523,659,784],type:"triangle",d:.9,gap:.22},claro:{f:[1046,1046,1568],type:"square",d:.25,gap:.16}}[S.set.tone]||{};
cfg.f.forEach(function(f,i){var o=AC.createOscillator(),g=AC.createGain();o.type=cfg.type;o.frequency.value=f;var t=n+i*cfg.gap;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(S.set.tone==="claro"?.08:.25,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+cfg.d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+cfg.d+.05)})}catch(e){}}
function notify(title,body){tone();toast("🔔 "+title+(body?" · "+body:""));
if("Notification"in window&&Notification.permission==="granted"){var o={body:body,icon:"./icons/icon-192.png",tag:title+body};
if(navigator.serviceWorker&&navigator.serviceWorker.ready)navigator.serviceWorker.ready.then(function(r){r.showNotification(title,o)}).catch(function(){new Notification(title,o)});else try{new Notification(title,o)}catch(e){}}}
function check(){var n=madrid();[n.date].forEach(function(d){
blocks(d).forEach(function(b){fire(d,b,b.s,"Bloque: "+b.t)});tasks(d).forEach(function(t){if(!t.done)fire(d,t,t.time,"Tarea: "+t.t)})});
/* bloques de mañana con aviso antes de medianoche */ }
function fire(d,it,time,title){if(it.rem===""||it.rem==null||!time)return;var n=madrid();if(d!==n.date)return;var at=tm(time)-(+it.rem);var key=d+"|"+it.id+"|"+time+"|"+it.rem;
if(n.min>=at&&n.min<=at+10&&!S.fired[key]){S.fired[key]=1;save();notify(title,(+it.rem?"Empieza en "+it.rem+" min":"Ahora")+" ("+time+")")}}
setInterval(check,20000);setTimeout(check,1500);
/* render */
function render(){document.querySelectorAll("#nav>button").forEach(function(b){b.classList.toggle("on",b.dataset.sec===sec)});
var m=$("#main");if(sec!=="org"){var info={fin:["💶","Finanzas","Ingresos, gastos y balance por mes."],act:["🏠","Activos","Bienes, ahorros e inversiones con su valor total."],neg:["💼","Negocios","Un espacio para cada negocio con notas, tareas y cuentas."]}[sec];
m.innerHTML='<div class="soon card"><div>'+info[0]+'</div><h2>'+info[1]+'</h2><p><b>Próximamente.</b> '+info[2]+'</p><p>Este apartado se añadirá en la siguiente fase.</p></div>';return}
var dt=pd(sel);var keepScroll=$(".tl")?$(".tl").scrollTop:null;
m.innerHTML='<div class="head"><h1>'+DIA[dt.getDay()]+", "+dt.getDate()+" de "+MES[dt.getMonth()]+'</h1><button class="btn" id="bHab">🗓️ Horario habitual</button><button class="btn" id="bCat">🎨 Categorías</button><button class="btn" id="bNot">🔔 Avisos</button><button class="btn" id="bDat">⚙️ Datos</button><button class="btn pri" id="bAdd">+ Bloque</button></div>'+
'<div class="tabs"><button data-t="h">Horario</button><button data-t="t">Tareas y notas</button><button data-t="m">Mes</button></div>'+
'<div class="grid"><div class="card" id="cM">'+monthHTML()+'</div><div class="card" id="cH"><h3>Horario</h3><div class="tl" id="tl">'+dayHTML()+'</div></div><div class="card" id="cT">'+tasksHTML()+'</div></div>';
document.querySelectorAll(".tabs button").forEach(function(b){b.classList.toggle("on",b.dataset.t===mtab);b.onclick=function(){mtab=b.dataset.t;render()}});
$("#cM").classList.toggle("vis",mtab==="m");$("#cH").classList.toggle("vis",mtab==="h");$("#cT").classList.toggle("vis",mtab==="t");
$("#bAdd").onclick=function(){blockModal(null,"09:00")};$("#bHab").onclick=tplModal;$("#bCat").onclick=catModal;$("#bNot").onclick=notifModal;$("#bDat").onclick=dataModal;
$("#pm").onclick=function(){view=new Date(view.getFullYear(),view.getMonth()-1,1);render()};$("#nm").onclick=function(){view=new Date(view.getFullYear(),view.getMonth()+1,1);render()};
$("#hoy").onclick=function(){sel=madrid().date;view=pd(sel);render();scrollTL(true)};
document.querySelectorAll(".cal .d").forEach(function(e){e.onclick=function(){sel=e.dataset.d;view=pd(sel);if(innerWidth<=900)mtab="h";render();scrollTL(true)}});
document.querySelectorAll(".hr").forEach(function(e){e.onclick=function(ev){if(ev.target===e)blockModal(null,e.dataset.h)}});
document.querySelectorAll(".blk").forEach(function(e){e.onclick=function(){blockModal(e.dataset.id)}});
$("#tAdd").onclick=function(){taskModal(null)};$("#notes").oninput=function(){S.notes[sel]=this.value;save()};
document.querySelectorAll(".task input[type=checkbox]").forEach(function(c){c.onchange=function(){var t=tasks(sel).find(function(x){return x.id===c.dataset.id});t.done=c.checked;save();render()}});
document.querySelectorAll(".task .tt").forEach(function(e){e.onclick=function(){taskModal(e.dataset.id)}});
if(keepScroll!=null)$(".tl").scrollTop=keepScroll;else scrollTL(true)}
function scrollTL(){setTimeout(function(){var t=$(".tl");if(!t)return;var n=madrid();var mm=(sel===n.date)?Math.max(0,n.min-90):450;t.scrollTop=mm/60*52},0)}
function monthHTML(){var y=view.getFullYear(),mo=view.getMonth();var first=new Date(y,mo,1);var off=(first.getDay()+6)%7;var st=new Date(y,mo,1-off);var today=madrid().date;
var h='<div class="head"><h1 style="font-size:18px">'+MES[mo]+" "+y+'</h1><button class="btn" id="pm">‹</button><button class="btn" id="hoy">Hoy</button><button class="btn" id="nm">›</button></div><div class="cal">';
["L","M","X","J","V","S","D"].forEach(function(x){h+='<div class="dn">'+x+'</div>'});
for(var i=0;i<42;i++){var d=new Date(st.getFullYear(),st.getMonth(),st.getDate()+i),k=ymd(d);var cols=[];blocks(k).forEach(function(b){cols.push(cat(b.cat).color)});tasks(k).forEach(function(t){cols.push(t.cat?cat(t.cat).color:"#9a948c")});
var u=cols.filter(function(c,i){return cols.indexOf(c)===i}).slice(0,4);
h+='<button class="d'+(d.getMonth()!==mo?" o":"")+(k===today?" t":"")+(k===sel?" s":"")+'" data-d="'+k+'">'+d.getDate()+'<span class="dots">'+u.map(function(c){return'<i style="background:'+c+'"></i>'}).join("")+'</span></button>'}
return h+'</div>'}
function dayHTML(){var h="";for(var i=0;i<24;i++){var hh=String(i).padStart(2,"0")+":00";h+='<div class="hr" data-h="'+hh+'">'+hh+'</div>'}
blocks(sel).forEach(function(b){var s=tm(b.s),e=endm(b.s,b.e);h+='<div class="blk" data-id="'+b.id+'" style="top:'+(s/60*52)+'px;height:'+Math.max(24,(e-s)/60*52-2)+'px;background:'+cat(b.cat).color+'"><b>'+esc(b.t)+'</b> '+(b.rem!==""&&b.rem!=null?"🔔":"")+'<br><small>'+b.s+"–"+b.e+'</small></div>'});
var n=madrid();if(n.date===sel)h+='<div class="now" style="top:'+(n.min/60*52)+'px"></div>';return h}
function tasksHTML(){var h='<div class="head"><h3 style="margin:0 auto 0 0">Tareas del día</h3><button class="btn" id="tAdd">+ Tarea</button></div>';
var l=tasks(sel).slice().sort(function(a,b){return(a.time||"99")<(b.time||"99")?-1:1});if(!l.length)h+='<p class="note">Sin tareas para este día.</p>';
l.forEach(function(t){h+='<div class="task'+(t.done?" dn":"")+'"><input type="checkbox" style="width:auto" data-id="'+t.id+'"'+(t.done?" checked":"")+'><span class="chip" style="background:'+(t.cat?cat(t.cat).color:"transparent")+'"></span><span class="tt" data-id="'+t.id+'">'+(t.time?"<b>"+t.time+"</b> ":"")+esc(t.t)+(t.rem!==""&&t.rem!=null&&t.time?" 🔔":"")+'</span></div>'});
return h+'<h3 style="margin-top:18px">Notas rápidas</h3><textarea id="notes" placeholder="Escribe aquí tus notas del día…">'+esc(S.notes[sel]||"")+'</textarea>'}
/* modales */
function open(h,bind){$("#sheet").innerHTML=h;$("#modal").classList.remove("hidden");bind&&bind()}
function close(){$("#modal").classList.add("hidden")}
$("#modal").onclick=function(e){if(e.target.id==="modal")close()};
function catOpts(v,none){return(none?'<option value="">Sin categoría</option>':"")+S.cats.map(function(c){return'<option value="'+c.id+'"'+(c.id===v?" selected":"")+'>'+esc(c.name)+'</option>'}).join("")}
function remOpts(v){v=v==null?"":String(v);return REM.map(function(r){return'<option value="'+r[0]+'"'+(r[0]===v?" selected":"")+'>'+r[1]+'</option>'}).join("")}
function blockModal(id,hour){var b=id?blocks(sel).find(function(x){return x.id===id}):null;var s=b?b.s:hour,e=b?b.e:String(Math.min(23,tm(hour)/60+1)).padStart(2,"0")+":00";if(!b&&tm(hour)>=1380)e="00:00";
open('<h3>'+(b?"Editar bloque":"Nuevo bloque")+'</h3><label>Título<input id="fT" value="'+esc(b?b.t:"")+'" placeholder="Ej. Reunión"></label><div class="row"><label>Inicio<input type="time" id="fS" value="'+s+'"></label><label>Fin<input type="time" id="fE" value="'+e+'"></label></div><label>Categoría<select id="fC">'+catOpts(b?b.cat:"personal")+'</select></label><label>Aviso<select id="fR">'+remOpts(b?b.rem:"")+'</select></label><label>Nota<textarea id="fN" style="min-height:60px">'+esc(b?b.note:"")+'</textarea></label><div class="row">'+(b?'<button class="btn" id="fD" style="color:var(--red)">Borrar</button>':"")+'<button class="btn" id="fX">Cancelar</button><button class="btn pri" id="fOk">Guardar</button></div>',function(){
$("#fX").onclick=close;if(b)$("#fD").onclick=function(){S.blocks[sel]=S.blocks[sel].filter(function(x){return x.id!==id});save();close();render()};
$("#fOk").onclick=function(){var o={id:b?b.id:uid(),t:$("#fT").value.trim()||"Sin título",s:$("#fS").value||"09:00",e:$("#fE").value||"10:00",cat:$("#fC").value,rem:$("#fR").value,note:$("#fN").value};
var l=S.blocks[sel]=S.blocks[sel]||[];var i=l.findIndex(function(x){return x.id===o.id});if(i>=0)l[i]=o;else l.push(o);save();close();render()};setTimeout(function(){if(!b)$("#fT").focus()},50)})}
function taskModal(id){var t=id?tasks(sel).find(function(x){return x.id===id}):null;
open('<h3>'+(t?"Editar tarea":"Nueva tarea")+'</h3><label>Tarea<input id="fT" value="'+esc(t?t.t:"")+'" placeholder="Ej. Llamar al banco"></label><div class="row"><label>Hora (opcional)<input type="time" id="fH" value="'+(t&&t.time||"")+'"></label><label>Categoría<select id="fC">'+catOpts(t?t.cat:"",true)+'</select></label></div><label>Aviso (necesita hora)<select id="fR">'+remOpts(t?t.rem:"")+'</select></label><div class="row">'+(t?'<button class="btn" id="fD" style="color:var(--red)">Borrar</button>':"")+'<button class="btn" id="fX">Cancelar</button><button class="btn pri" id="fOk">Guardar</button></div>',function(){
$("#fX").onclick=close;if(t)$("#fD").onclick=function(){S.tasks[sel]=S.tasks[sel].filter(function(x){return x.id!==id});save();close();render()};
$("#fOk").onclick=function(){var v=$("#fT").value.trim();if(!v){$("#fT").focus();return}var o={id:t?t.id:uid(),t:v,time:$("#fH").value,cat:$("#fC").value,rem:$("#fR").value,done:t?t.done:false};
if(o.rem!==""&&!o.time){toast("Pon una hora para poder avisarte");return}
var l=S.tasks[sel]=S.tasks[sel]||[];var i=l.findIndex(function(x){return x.id===o.id});if(i>=0)l[i]=o;else l.push(o);save();close();render()};setTimeout(function(){if(!t)$("#fT").focus()},50)})}
var DN=[1,2,3,4,5,6,0];
function tplModal(){var h='<h3>Horario habitual</h3><p class="note">Plantilla editable. Formato por día: tramos separados por coma, ej. <b>08:00-16:00, 19:30-00:00</b>. Vacío = libre.</p><div class="row"><label>Título de los bloques<input id="tT" value="'+esc(S.tplTitle)+'"></label><label>Categoría<select id="tC">'+catOpts(S.tplCat)+'</select></label></div>';
DN.forEach(function(d){h+='<label style="text-transform:capitalize">'+DIA[d]+'<input data-tp="'+d+'" value="'+(S.tpl[d]||[]).map(function(r){return r[0]+"-"+r[1]}).join(", ")+'" placeholder="Libre"></label>'});
h+='<div class="row"><button class="btn" id="tX">Cerrar</button><button class="btn" id="tW">Aplicar a esta semana</button><button class="btn pri" id="tM">Aplicar a este mes</button></div>';
open(h,function(){function rd(){S.tplTitle=$("#tT").value.trim()||"Trabajo";S.tplCat=$("#tC").value;document.querySelectorAll("[data-tp]").forEach(function(i){S.tpl[i.dataset.tp]=i.value.split(",").map(function(x){return x.trim().split("-").map(function(y){y=y.trim();return/^\d{1,2}:\d{2}$/.test(y)?y.padStart(5,"0"):null})}).filter(function(r){return r.length===2&&r[0]&&r[1]})});save()}
function apply(days){var n=0;days.forEach(function(d){var k=ymd(d);(S.tpl[d.getDay()]||[]).forEach(function(r){var l=S.blocks[k]=S.blocks[k]||[];if(!l.some(function(b){return b.s===r[0]&&b.e===r[1]})){l.push({id:uid(),t:S.tplTitle,s:r[0],e:r[1],cat:S.tplCat,rem:"",note:"",tpl:1});n++}})});save();close();render();toast(n?("Añadidos "+n+" bloques"):"No había bloques nuevos que añadir")}
$("#tX").onclick=function(){rd();close();render()};
$("#tW").onclick=function(){rd();var d=pd(sel),off=(d.getDay()+6)%7,a=[];for(var i=0;i<7;i++)a.push(new Date(d.getFullYear(),d.getMonth(),d.getDate()-off+i));apply(a)};
$("#tM").onclick=function(){rd();var y=view.getFullYear(),m=view.getMonth(),a=[];for(var i=1;i<=new Date(y,m+1,0).getDate();i++)a.push(new Date(y,m,i));apply(a)}})}
function catModal(){var h='<h3>Categorías</h3>';S.cats.forEach(function(c,i){h+='<div class="row" style="align-items:center"><input type="color" data-cc="'+i+'" value="'+c.color+'" style="flex:0 0 52px;padding:2px;height:40px"><input data-cn="'+i+'" value="'+esc(c.name)+'"></div>'});
h+='<div class="row"><button class="btn" id="cA">+ Nueva categoría</button><button class="btn pri" id="cOk">Guardar</button></div>';
open(h,function(){function rd(){document.querySelectorAll("[data-cc]").forEach(function(e){S.cats[e.dataset.cc].color=e.value});document.querySelectorAll("[data-cn]").forEach(function(e){S.cats[e.dataset.cn].name=e.value.trim()||"Categoría"})}
$("#cA").onclick=function(){rd();S.cats.push({id:uid(),name:"Nueva",color:"#0ea5a4"});save();catModal()};$("#cOk").onclick=function(){rd();save();close();render()}})}
function notifModal(){var p="Notification"in window?Notification.permission:"no";var ios=/iPhone|iPad/.test(navigator.userAgent),sa=navigator.standalone||matchMedia("(display-mode: standalone)").matches;
open('<h3>Avisos y sonido</h3><p class="note">Estado de notificaciones: <b>'+({granted:"activadas",denied:"bloqueadas (cámbialo en Ajustes del navegador)","default":"sin activar",no:"no disponibles en este navegador"}[p])+'</b></p>'+
(ios&&!sa?'<p class="note">📱 En iPhone: abre esta página en Safari, pulsa <b>Compartir → «Añadir a pantalla de inicio»</b> y abre la app desde el icono. Así funciona como una app y puede mostrar notificaciones.</p>':"")+
'<button class="btn pri" id="nP">Activar notificaciones</button><label style="flex-direction:row;align-items:center;gap:10px;color:var(--tx)"><input type="checkbox" id="nS" style="width:auto"'+(S.set.sound?" checked":"")+'> Sonido de aviso activado</label><label>Tono<select id="nT"><option value="campana">Campana</option><option value="suave">Suave</option><option value="claro">Claro</option></select></label><button class="btn" id="nTest">🔔 Probar aviso y sonido</button><p class="note">Los avisos saltan mientras la app está abierta (se comprueban cada 20 segundos). Elige el aviso en cada bloque o tarea.</p><button class="btn" id="nX">Cerrar</button>',function(){
$("#nT").value=S.set.tone;$("#nT").onchange=function(){S.set.tone=this.value;save();tone()};$("#nS").onchange=function(){S.set.sound=this.checked;save()};
$("#nP").onclick=function(){tone();if(!("Notification"in window)){toast(ios?"Añade la app a la pantalla de inicio para activar notificaciones":"Este navegador no admite notificaciones");return}Notification.requestPermission().then(function(r){toast(r==="granted"?"Notificaciones activadas ✅":"Permiso no concedido");notifModal()})};
$("#nTest").onclick=function(){notify("Aviso de prueba","Así sonarán tus avisos")};$("#nX").onclick=close})}
function dataModal(){open('<h3>Datos y copia de seguridad</h3><p class="note">Todo se guarda automáticamente en este dispositivo. Para pasar tus datos entre el iPhone y el Mac, exporta una copia en uno e impórtala en el otro.</p><button class="btn pri" id="dE">⬇️ Exportar copia (.json)</button><label class="btn" style="text-align:center;color:var(--tx)">⬆️ Importar copia (.json)<input type="file" id="dI" accept="application/json,.json" style="display:none"></label><button class="btn" id="dX">Cerrar</button>',function(){
$("#dE").onclick=function(){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(S,null,1)],{type:"application/json"}));a.download="organizador-copia-"+madrid().date+".json";document.body.appendChild(a);a.click();a.remove()};
$("#dI").onchange=function(){var f=this.files[0];if(!f)return;var r=new FileReader();r.onload=function(){try{var o=JSON.parse(r.result);if(!o.cats||!o.blocks)throw 0;if(!confirm("¿Reemplazar los datos actuales por la copia?"))return;S=o;for(var k in dd)if(S[k]==null)S[k]=def()[k];save();close();render();toast("Copia importada ✅")}catch(e){toast("El archivo no es una copia válida")}};r.readAsText(f)};$("#dX").onclick=close})}
document.querySelectorAll("#nav>button").forEach(function(b){b.onclick=function(){sec=b.dataset.sec;render()}});
$("#btnNotif2").onclick=notifModal;$("#btnDatos2").onclick=dataModal;
setInterval(function(){if(sec==="org"&&$("#modal").classList.contains("hidden")&&document.activeElement.id!=="notes")render()},60000);
render();scrollTL();
if("serviceWorker"in navigator)navigator.serviceWorker.register("./sw.js").catch(function(){});
})();