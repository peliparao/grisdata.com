/* GrisData · acceso. Valida contra el servicio PHP del subdominio api.grisdata.com (base grisdatalabs). */
(function(){
 var API=(window.GD_API||'https://api.grisdata.com/huv').replace(/\/$/,'');
 var S=document.currentScript,BASE=S&&S.src?new URL('../',S.src).href:'/huv/';
 var HOME=BASE+'proyectos.html';
 function call(path,opt){return fetch(API+'/'+path,Object.assign({credentials:'include'},opt||{})).then(function(r){return r.json().catch(function(){return null}).then(function(d){return{ok:r.ok,status:r.status,data:d}})})}
 function post(path,body){return call(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}).then(function(r){if(!r.ok)throw new Error((r.data&&r.data.error)||'No se pudo completar la acción.');return r.data},function(){throw new Error('No se pudo conectar con el servidor.')})}
 var pwDlg;
 function dlgClave(){
  if(!pwDlg){pwDlg=document.createElement('dialog');pwDlg.style.cssText='border:1px solid #c9d4ec;border-radius:16px;padding:20px;max-width:380px;width:92%;box-shadow:0 20px 50px rgba(23,59,112,.25);color:#1c2a44';
   pwDlg.innerHTML='<h3 style="margin:0 0 4px;color:#173b70">Cambiar contraseña</h3><p style="margin:0 0 12px;font-size:.84rem;color:#5b6b84">Mínimo 10 caracteres, combinando letras y números.</p><form id="gd-pf" style="display:grid;gap:10px"><div><label style="font-size:.84rem;font-weight:600">Contraseña actual</label><input type="password" id="gd-p0" autocomplete="current-password" required></div><div><label style="font-size:.84rem;font-weight:600">Nueva contraseña</label><input type="password" id="gd-p1" autocomplete="new-password" required></div><div><label style="font-size:.84rem;font-weight:600">Repite la nueva contraseña</label><input type="password" id="gd-p2" autocomplete="new-password" required></div><div class="err" id="gd-pe" role="alert" style="min-height:1em"></div><button type="submit" id="gd-pb">Guardar contraseña</button><button type="button" class="ghost" id="gd-pc">Cancelar</button></form>';
   document.body.appendChild(pwDlg);var f=pwDlg.querySelector('#gd-pf'),e=pwDlg.querySelector('#gd-pe'),b=pwDlg.querySelector('#gd-pb');
   pwDlg.querySelector('#gd-pc').onclick=function(){pwDlg.close()};
   f.onsubmit=function(ev){ev.preventDefault();e.style.color='';e.textContent='';var a=f['gd-p0']?f['gd-p0'].value:pwDlg.querySelector('#gd-p0').value,n=pwDlg.querySelector('#gd-p1').value,n2=pwDlg.querySelector('#gd-p2').value;
    if(n!==n2){e.textContent='Las contraseñas nuevas no coinciden.';return}
    b.disabled=true;GD.cambiarClave(a,n).then(function(){e.style.color='#1e6b3a';e.textContent='Contraseña actualizada.';f.reset();setTimeout(function(){pwDlg.close();e.textContent='';e.style.color=''},1200)}).catch(function(x){e.textContent=x.message}).then(function(){b.disabled=false})}}
  pwDlg.showModal()}
 function sinAcceso(){var m=document.querySelector('main')||document.body,ft=m.querySelector('.ft');
  Array.prototype.slice.call(m.children).forEach(function(c){if(!c.classList.contains('topbar')&&!c.classList.contains('ft')&&c.tagName!=='SCRIPT')c.remove()});
  Array.prototype.forEach.call(document.querySelectorAll('nav,.tabs,[role=tablist]'),function(e){e.hidden=true});
  var s=document.createElement('section');s.className='card';s.innerHTML='<h2 style="margin-top:0">Sin acceso a este proyecto</h2><p>Tu usuario no tiene permiso para este proyecto. Si lo necesitas, solicítalo al administrador.</p><p><a class="lnk" href="'+HOME+'">← Volver a proyectos</a></p>';
  m.insertBefore(s,ft||null)}
 var GD={base:BASE,home:HOME,
  cambiarClave:function(actual,nueva){return post('cambiar_clave.php',{actual:actual,nueva:nueva})},
  recuperar:function(usuario){return post('recuperar.php',{usuario:usuario})},
  restablecer:function(t,clave){return post('restablecer.php',{t:t,clave:clave})},
  me:function(){return call('verify.php').then(function(r){return r.ok&&r.data&&r.data.ok?r.data:null}).catch(function(){return null})},
  login:function(usuario,clave){return call('login.php',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({usuario:usuario,clave:clave})})
    .then(function(r){if(!r.ok)throw new Error((r.data&&r.data.error)||'No se pudo iniciar sesión.');return r.data},
          function(){throw new Error('No se pudo conectar con el servidor de acceso.')})},
  logout:function(){return call('logout.php',{method:'POST'}).catch(function(){}).then(function(){location.href=BASE})},
  guard:function(proyecto){return GD.me().then(function(u){
    if(!u){var rel=location.href.slice(BASE.length).split('#')[0];location.replace(BASE+(rel?'?next='+encodeURIComponent(rel):''));return null}
    document.body.classList.remove('gd-lock');
    var box=document.getElementById('gd-user');
    if(box){var n=u.nombre||'Usuario',p=n.trim().split(/\s+/);
     document.getElementById('gd-av').textContent=((p[0]||'')[0]||'U').toUpperCase()+((p[1]||'')[0]||'').toUpperCase();
     document.getElementById('gd-un').textContent=n;box.hidden=false;
     var out=document.getElementById('gd-out');out.onclick=GD.logout;
     if(!document.getElementById('gd-pw')){var pw=document.createElement('button');pw.type='button';pw.id='gd-pw';pw.className='ghost';pw.textContent='Contraseña';pw.title='Cambiar mi contraseña';pw.onclick=dlgClave;box.insertBefore(pw,out)}}
    if(proyecto&&u.proyectos&&u.proyectos.indexOf(proyecto)<0){sinAcceso();return null}
    return u})},
  data:function(id){return call('datos.php?id='+encodeURIComponent(id)).then(function(r){if(r.status===401){var rel=location.href.slice(BASE.length).split('#')[0];location.replace(BASE+(rel?'?next='+encodeURIComponent(rel):''));throw new Error('Sesión vencida')}if(!r.ok||!r.data)throw new Error('No se pudo cargar');return r.data})},
  nextUrl:function(){var n=new URLSearchParams(location.search).get('next');
    return n&&/^[\w\-.\/]*(\?[\w=&%.\-]*)?$/.test(n)&&n.indexOf('..')<0&&n.charAt(0)!=='/'?BASE+n:HOME}
 };
 window.GD=GD})();
