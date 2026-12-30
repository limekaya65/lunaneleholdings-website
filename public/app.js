// Lunanele Holdings — shared site script (every page).
// 1. Enquiry forms (any <form class="enquiry">) post to /api/enquiry.
// 2. Opt-in Google Analytics (POPIA): loads only after the visitor clicks Allow.
// 3. Service status page (/status/) reads /api/status.
// 4. Closes the site menu on Escape or an outside click.
// 5. Living glass visuals: pauses their motion off-screen; on desktops, a light follows the pointer.
(function(){
  const EMAIL='relations@lunaneleholdings.com', WA='https://wa.me/27634195979';
  const okEmail=v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

  document.querySelectorAll('form.enquiry').forEach(form=>{
    const status=form.querySelector('.form-status');
    const opened=form.querySelector('input[name=opened]');if(opened)opened.value=String(Date.now());
    form.addEventListener('submit',async e=>{
      e.preventDefault();
      const d=Object.fromEntries(new FormData(form));
      d.consent=!!form.querySelector('input[name=consent]:checked');
      if(d.opened){d.elapsed=Date.now()-Number(d.opened);}delete d.opened;
      status.className='form-status';
      if(!(d.name||'').trim()||!okEmail(d.email||'')||(d.message||'').trim().length<10){
        status.className='form-status err';status.textContent='Please add your name, a valid email address and a short message.';return;
      }
      if(!d.consent){status.className='form-status err';status.textContent='Please confirm you have read the privacy notice so we can reply to you.';return;}
      const btn=form.querySelector('button[type=submit]'),label=btn.textContent;
      btn.disabled=true;btn.textContent='Sending…';
      try{
        const r=await fetch('/api/enquiry',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)});
        const j=await r.json().catch(()=>({}));
        if(!r.ok)throw new Error(j.error||'');
        window.lhTrack&&lhTrack('generate_lead',{topic:d.topic||'',source:d.source||''});
        form.innerHTML='<div class="ok" role="status"><h3>Thank you, we have your message.</h3><p class="lead" style="margin:0 auto">Reference '+(j.ref?String(j.ref).replace(/[^A-Z0-9-]/g,''):'issued')+'. We aim to reply within five business days.</p></div>';
      }catch(err){
        btn.disabled=false;btn.textContent=label;
        status.className='form-status err';
        status.textContent=(err&&err.message)?err.message+' ':'';
        status.insertAdjacentHTML('beforeend','If it keeps failing, please <a href="'+WA+'" target="_blank" rel="noopener">WhatsApp us</a> or email <a href="mailto:'+EMAIL+'">'+EMAIL+'</a>.');
      }
    });
  });

  // Service status
  const board=document.getElementById('status-board');
  if(board){
    const label={up:'Operational',degraded:'Degraded',down:'Unavailable',unknown:'Not checked'};
    fetch('/api/status',{headers:{Accept:'application/json'}}).then(r=>r.json()).then(s=>{
      board.querySelectorAll('[data-component]').forEach(row=>{
        const c=(s.components||{})[row.dataset.component]||{state:'unknown'};
        const out=row.querySelector('.state');
        out.innerHTML='<span class="dot '+c.state+'"></span>'+(label[c.state]||'Not checked');
      });
      const t=document.getElementById('status-checked');
      if(t&&s.checked_at)t.textContent='Checked '+new Date(s.checked_at).toLocaleString('en-ZA',{dateStyle:'medium',timeStyle:'short'});
    }).catch(()=>{
      const t=document.getElementById('status-checked');if(t)t.textContent='The status service could not be reached. Please try again shortly.';
    });
  }

  // Menu: close on Escape and outside click
  const menu=document.querySelector('details.menu');
  if(menu){
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary').focus();}});
    document.addEventListener('click',e=>{if(menu.open&&!menu.contains(e.target))menu.open=false;});
  }

  // Living glass: pause animation when off-screen (saves battery); pointer light and tilt on desktops only.
  const live=document.querySelectorAll('.glass-stage,.hero');
  if('IntersectionObserver' in window){
    const io=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('gs-off',!e.isIntersecting)));
    live.forEach(el=>io.observe(el));
  }
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches, fine=matchMedia('(hover: hover) and (pointer: fine)').matches;
  if(fine&&!still){
    document.querySelectorAll('.glass-stage,.card.link').forEach(el=>{
      let raf=0;const tilt=el.classList.contains('glass-stage');
      el.addEventListener('pointermove',e=>{
        const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
        cancelAnimationFrame(raf);
        raf=requestAnimationFrame(()=>{
          el.style.setProperty('--px',(x*100).toFixed(1)+'%');el.style.setProperty('--py',(y*100).toFixed(1)+'%');
          if(tilt){el.style.setProperty('--rx',((x-.5)*10).toFixed(2)+'deg');el.style.setProperty('--ry',((.5-y)*8).toFixed(2)+'deg');}
        });
      });
      el.addEventListener('pointerleave',()=>{cancelAnimationFrame(raf);['--rx','--ry'].forEach(p=>el.style.removeProperty(p));});
    });
  }

  // Google Analytics 4 (opt-in, POPIA). Only when <meta name="ga4-id"> holds a G- ID AND the visitor allows it.
  const id=(document.querySelector('meta[name="ga4-id"]')||{}).content||'';
  const bar=document.getElementById('consent'),reset=document.getElementById('consent-reset');
  const KEY='lh-analytics';
  const get=()=>{try{return localStorage.getItem(KEY)}catch(_){return null}};
  const set=v=>{try{localStorage.setItem(KEY,v)}catch(_){}};
  window.dataLayer=window.dataLayer||[];
  window.gtag=function(){dataLayer.push(arguments)};
  let loaded=false;
  function load(){
    if(loaded||!/^G-[A-Z0-9]+$/.test(id))return;loaded=true;
    gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'});
    const s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+id;document.head.appendChild(s);
    gtag('js',new Date());gtag('config',id,{anonymize_ip:true});
  }
  window.lhTrack=function(name,params){if(loaded)gtag('event',name,params||{})};
  document.addEventListener('click',e=>{
    const a=e.target.closest&&e.target.closest('a');if(!a)return;
    if(a.href.startsWith('https://wa.me/'))lhTrack('whatsapp_click');
    else if(a.href.startsWith('mailto:'))lhTrack('email_click');
    else if(a.pathname&&a.pathname.startsWith('/products/'))lhTrack('product_click',{product:a.textContent.trim().slice(0,60)});
  });
  if(!/^G-[A-Z0-9]+$/.test(id)){if(reset)reset.remove();return;}
  if(get()==='yes')load();else if(get()!=='no'&&bar)bar.hidden=false;
  bar&&bar.addEventListener('click',e=>{const v=e.target.dataset&&e.target.dataset.consent;if(!v)return;set(v);bar.hidden=true;if(v==='yes')load();});
  reset&&reset.addEventListener('click',e=>{e.preventDefault();set('');if(bar)bar.hidden=false;});
})();
