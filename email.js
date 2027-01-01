/* Email a CSV or PDF from the person's own mail app. Nothing goes through a server. */
(function(){
  var box=document.getElementById('mail'); if(!box)return;
  var KEY='site.email', want=false, file=null;
  box.innerHTML='<p style="margin:12px 0 4px"><label for="em">Email a copy to</label></p>'+
    '<input id="em" type="email" autocomplete="email" placeholder="you@example.com" style="width:100%;font:inherit;padding:10px;border-radius:10px;border:1px solid #8899a6;background:transparent;color:inherit">'+
    '<p style="margin:8px 0;display:flex;gap:8px;flex-wrap:wrap;justify-content:center"><button type="button" data-k="csv">Email CSV</button><button type="button" data-k="pdf">Email PDF</button><button type="button" id="emgo" hidden></button></p>'+
    '<p id="emmsg" role="status" style="margin:4px 0;font-size:14px"></p>';
  var input=box.querySelector('#em'), go=box.querySelector('#emgo'), msg=box.querySelector('#emmsg');
  [].forEach.call(box.querySelectorAll('button'),function(b){b.style.cssText='font:inherit;min-height:44px;padding:6px 14px;border-radius:10px;border:1px solid #8899a6;background:transparent;color:inherit;cursor:pointer'});
  go.hidden=true;go.style.display='none';
  try{input.value=localStorage.getItem(KEY)||''}catch(e){}
  function store(){try{if(!input.value)localStorage.removeItem(KEY);else if(input.checkValidity())localStorage.setItem(KEY,input.value.trim())}catch(e){}}
  input.addEventListener('change',store);
  function hide(){file=null;go.style.display='none';go.hidden=true}
  /* a real click on a download button means download, not email */
  document.addEventListener('click',function(e){if(e.isTrusted&&e.target.closest('[data-export]')){want=false;hide();msg.textContent=''}},true);
  [].forEach.call(box.querySelectorAll('[data-k]'),function(b){b.addEventListener('click',function(){
    hide();
    if(!input.value.trim()||!input.checkValidity()){msg.textContent='Enter a valid email address first.';input.focus();return}
    store();msg.textContent='Preparing…';want=true;
    document.querySelector('[data-export="'+b.dataset.k+'"]').click();
    if(!file&&b.dataset.k==='csv'){want=false;msg.textContent='Nothing to send yet.'}
  })});
  function save(f){var u=URL.createObjectURL(f),a=document.createElement('a');a.href=u;a.download=f.name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000)}
  window.Mailer={
    /* returns true when the file was kept for emailing instead of downloading */
    take:function(name,type,data){
      if(!want)return false;want=false;
      file=new File([data],name,{type:type.split(';')[0]});
      go.hidden=false;go.style.display='';go.textContent='Send '+name.split('.').pop().toUpperCase()+' now';msg.textContent='Ready.';
      return true;
    }
  };
  go.addEventListener('click',function(){
    if(!file)return;
    var to=input.value.trim(), f=file;
    function fallback(){
      save(f);
      var t=encodeURIComponent(to), su=encodeURIComponent('My '+f.name), bo=encodeURIComponent('Attached: '+f.name);
      msg.textContent=f.name+' is in your Downloads. Open your email below, attach it and send.';
      [['Gmail','https://mail.google.com/mail/?view=cm&fs=1&to='+t+'&su='+su+'&body='+bo],
       ['Outlook.com','https://outlook.live.com/mail/0/deeplink/compose?to='+t+'&subject='+su+'&body='+bo],
       ['Mail app','mailto:'+t.replace('%40','@')+'?subject='+su+'&body='+bo]].forEach(function(l){
        var k=document.createElement('a');k.textContent='Open '+l[0];k.href=l[1];
        if(l[0]!=='Mail app'){k.target='_blank';k.rel='noopener'}
        k.style.cssText='display:inline-block;margin:8px 12px 0 0;color:inherit;font-weight:700';msg.appendChild(k);
      });
    }
    var touch=window.matchMedia&&matchMedia('(pointer:coarse)').matches;
    if(touch&&navigator.canShare&&navigator.canShare({files:[f]})){
      if(navigator.clipboard)navigator.clipboard.writeText(to).catch(function(){});
      msg.textContent='Choose your mail app, then paste the address in “To”.';
      navigator.share({files:[f],title:f.name}).catch(function(e){if(e.name!=='AbortError')fallback()});
    }else fallback();
  });
})();
