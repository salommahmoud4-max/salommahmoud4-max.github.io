(function(){
  var wrap=document.getElementById('portrait');if(!wrap)return;
  var cv=wrap.querySelector('canvas'),ctx=cv.getContext('2d');
  var img=new Image();img.src='photo.jpg?v=2';
  var CELL=14,W,H,cols,rows,lv,tiny,tctx,mx=-999,my=-999,active=false,raf=null,dpr=Math.min(window.devicePixelRatio||1,2);
  function size(){
    var r=wrap.getBoundingClientRect();W=Math.round(r.width);H=Math.round(r.height);
    cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
    cols=Math.ceil(W/CELL);rows=Math.ceil(H/CELL);lv=new Float32Array(cols*rows);
    tiny=document.createElement('canvas');tiny.width=cols;tiny.height=rows;tctx=tiny.getContext('2d');
    tctx.imageSmoothingEnabled=true;tctx.drawImage(img,0,0,cols,rows);
  }
  function draw(){
    ctx.imageSmoothingEnabled=false;ctx.drawImage(tiny,0,0,cols*CELL,rows*CELL);
    ctx.imageSmoothingEnabled=true;
    var sx=img.width/W,sy=img.height/H,R=wrap.offsetWidth*0.28,busy=false;
    for(var y=0;y<rows;y++)for(var x=0;x<cols;x++){
      var i=y*cols+x,cx=x*CELL+CELL/2,cy=y*CELL+CELL/2,l=lv[i];
      if(active){var d=Math.hypot(cx-mx,cy-my);if(d<R){var t=1-d/R;l=Math.max(l,Math.min(1,t*1.6));}}
      l=l*0.93;if(l<0.01)l=0;lv[i]=l;
      if(l>0){busy=true;ctx.globalAlpha=l;ctx.drawImage(img,x*CELL*sx,y*CELL*sy,CELL*sx,CELL*sy,x*CELL,y*CELL,CELL,CELL);}
    }
    ctx.globalAlpha=1;
    raf=(busy||active)?requestAnimationFrame(draw):null;
  }
  function kick(){if(!raf)raf=requestAnimationFrame(draw);}
  function pos(e){var r=cv.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top;active=true;kick();}
  wrap.addEventListener('pointermove',pos);
  wrap.addEventListener('pointerdown',pos);
  wrap.addEventListener('pointerleave',function(){active=false;kick();});
  wrap.addEventListener('pointerup',function(e){if(e.pointerType!=='mouse'){active=false;kick();}});
  function init(){
    size();ctx.imageSmoothingEnabled=false;ctx.drawImage(tiny,0,0,cols*CELL,rows*CELL);
    // intro: reveal sweeps across once
    var t0=performance.now();(function sweep(n){var p=(n-t0)/1800;if(p>=1)return;mx=p*W;my=H*0.4+Math.sin(p*6)*H*0.2;active=true;kick();requestAnimationFrame(sweep);})(t0);
    setTimeout(function(){active=false;kick();},1900);
  }
  function ready(){init();window.addEventListener('resize',function(){size();kick();});}
  if(img.complete)ready();else img.onload=ready;
})();
