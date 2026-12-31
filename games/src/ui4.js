/* ===================== FREA! UI 4 (structure that CSS alone can't do) ===================== */
var FreaUI4=(function(){
  function el(i){return document.getElementById(i);}
  function side(){var nav=el('sm-nav'),pick=el('sm-pick');if(!nav||!pick||nav.parentNode.className==='u4-side')return;var s=document.createElement('div');s.className='u4-side';nav.parentNode.insertBefore(s,nav);s.appendChild(nav);s.appendChild(pick);
    var hero=el('sm-hero'),b=s.parentNode;function f(){b.classList.toggle('u4-nohero',!hero||getComputedStyle(hero).display==='none');}
    if(hero)new MutationObserver(f).observe(hero,{attributes:true});nav.addEventListener('click',function(){setTimeout(f,0);});f();}
  function pause(){var r=el('prestart-btn');if(!r||el('psettings-btn'))return;var t=document.querySelector('#pause-overlay .gtitle');if(t)t.textContent='Paused';var b=document.createElement('button');b.className='btn small';b.id='psettings-btn';b.setAttribute('data-testid','pause-settings-button');b.textContent='Settings';r.parentNode.insertBefore(b,r.nextSibling);
    b.addEventListener('click',function(){document.body.classList.add('frea-ingame');var g=el('ltop-gear');if(g)g.click();});
    ['resume-btn','prestart-btn','plobby-btn'].forEach(function(i){var e=el(i);if(e&&!e.dataset.testid)e.setAttribute('data-testid','pause-'+i);});}
  var liveT=0,lastMode='';
  function tick(){try{if(gameMode!==lastMode){lastMode=gameMode;document.body.dataset.fmode=gameMode;}
      if(STATE==='play'){if(!liveT)liveT=Date.now();}else liveT=0;document.body.classList.toggle('u4-settled',!!liveT&&Date.now()-liveT>5000);}catch(e){}}
  setTimeout(function(){side();pause();},120);setTimeout(side,1000);setInterval(tick,400);
  return {tick:tick};
})();
