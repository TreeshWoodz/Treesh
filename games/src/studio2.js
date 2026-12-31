/* ===================== FLEA MORPHS: applies sculpted proportions to every flea, everywhere ===================== */
(function(){var P=Flea.prototype;
  function sc(k,kx,cx,cy){var f=P[k];if(!f)return;P[k]=function(){var m=this.morph;if(!m)return f.apply(this,arguments);var s=kx(m,this);if(s[0]===1&&s[1]===1)return f.apply(this,arguments);var y=typeof cy==='function'?cy(this):cy;ctx.save();ctx.translate(cx,y);ctx.scale(s[0],s[1]);ctx.translate(-cx,-y);try{return f.apply(this,arguments);}finally{ctx.restore();}};}
  function ry(f){return (SHAPES[f.shape]||SHAPES.round).ry;}
  var one=function(k){return function(m){var v=m[k]||1;return [v,v];};};
  sc('drawEyes',one('ew'),2,-3.4);sc('drawBrows',one('ew'),2,-3.4);sc('drawGlasses',one('ew'),2,-3.4);sc('drawMouth',one('mw'),2,4);sc('drawWings',one('ws'),0,-2);
  sc('drawAntenna',function(m){return [m.aw||1,m.al||1];},0,function(f){return -ry(f);});
  sc('drawLegs',function(m){return [(m.lw||1)*Math.max(.8,Math.min(1.2,m.bw||1)),m.ll||1];},0,function(f){return ry(f)*.6;});
  /* body size: hats, hair, capes and antennae all read SHAPES, so they follow automatically */
  var _d=P.draw;P.draw=function(){var m=this.morph;if(!m||(!m.bw&&!m.bh))return _d.apply(this,arguments);var k=SHAPES[this.shape]?this.shape:'round',b=SHAPES[k];SHAPES[k]=Object.assign({},b,{rx:b.rx*(m.bw||1),ry:b.ry*(m.bh||1)});try{return _d.apply(this,arguments);}finally{SHAPES[k]=b;}};
})();
