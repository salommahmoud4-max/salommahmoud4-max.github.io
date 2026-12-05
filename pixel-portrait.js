(function(){
  var wrap=document.getElementById('portrait');if(!wrap)return;
  var cv=wrap.querySelector('canvas'),ctx=cv.getContext('2d'),ctxMain=ctx;
  var img=new Image();img.src='photo.png?v=7';
  var layer,lctx,CELL=4,W,H,cols,rows,lv,tiny,tctx,mx=-999,my=-999,active=false,raf=null,dpr=Math.min(window.devicePixelRatio||1,2);
  function size(){
    var r=wrap.getBoundingClientRect();W=Math.round(r.width);H=Math.round(r.height);
    cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
    cols=Math.ceil(W/CELL);rows=Math.ceil(H/CELL);lv=new Float32Array(cols*rows);
    tiny=document.createElement('canvas');tiny.width=cols;tiny.height=rows;tctx=tiny.getContext('2d');
    // alpha-weighted average colour per cell, opaque, so edge cells keep their colour
    var tc=document.createElement('canvas');tc.width=img.width;tc.height=img.height;var c2=tc.getContext('2d');c2.drawImage(img,0,0);
    var d=c2.getImageData(0,0,img.width,img.height).data,n=cols*rows,R=new Float32Array(n),G=new Float32Array(n),B=new Float32Array(n),A=new Float32Array(n),C=new Float32Array(n);
    var sx0=img.width/W,sy0=img.height/H;
    for(var py=0;py<img.height;py++){var cy0=Math.min(rows-1,Math.floor(py/sy0/CELL));for(var px=0;px<img.width;px++){var cx0=Math.min(cols-1,Math.floor(px/sx0/CELL)),k=(py*img.width+px)*4,al=d[k+3]/255,j=cy0*cols+cx0;R[j]+=d[k]*al;G[j]+=d[k+1]*al;B[j]+=d[k+2]*al;A[j]+=al;C[j]++;}}
    var id=tctx.createImageData(cols,rows);
    for(var j2=0;j2<n;j2++){var q=j2*4;if(A[j2]>0.02){id.data[q]=R[j2]/A[j2];id.data[q+1]=G[j2]/A[j2];id.data[q+2]=B[j2]/A[j2];id.data[q+3]=255;}}
    tctx.putImageData(id,0,0);
    layer=document.createElement('canvas');layer.width=W*dpr;layer.height=H*dpr;lctx=layer.getContext('2d');
  }
  function draw(){
    var X=ctx;ctx=lctx;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.globalCompositeOperation='source-over';ctx.clearRect(0,0,W,H);
    ctx.imageSmoothingEnabled=false;ctx.drawImage(tiny,0,0,cols*CELL,rows*CELL);
    ctx.imageSmoothingEnabled=true;
    var sx=img.width/W,sy=img.height/H,R=wrap.offsetWidth*0.32,busy=false;
    for(var y=0;y<rows;y++)for(var x=0;x<cols;x++){
      var i=y*cols+x,cx=x*CELL+CELL/2,cy=y*CELL+CELL/2,l=lv[i];
      if(active){var d=Math.hypot(cx-mx,cy-my);if(d<R){var t=1-d/R;l=Math.max(l,Math.min(1,t*1.6));}}
      l=l*0.93;if(l<0.01)l=0;lv[i]=l;
      if(l>0){busy=true;ctx.globalAlpha=l;ctx.drawImage(img,x*CELL*sx,y*CELL*sy,CELL*sx,CELL*sy,x*CELL,y*CELL,CELL,CELL);}
    }
    ctx.globalAlpha=1;
    ctx.globalCompositeOperation='destination-in';ctx.drawImage(img,0,0,W,H);ctx.globalCompositeOperation='source-over';
    ctx=X;ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);ctx.drawImage(layer,0,0);ctx.setTransform(dpr,0,0,dpr,0,0);
    raf=(busy||active)?requestAnimationFrame(draw):null;
  }
  function kick(){if(!raf)raf=requestAnimationFrame(draw);}
  function pos(e){var r=cv.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top;active=true;kick();}
  wrap.addEventListener('pointermove',pos);
  wrap.addEventListener('pointerdown',pos);
  wrap.addEventListener('pointerleave',function(){active=false;kick();});
  wrap.addEventListener('pointerup',function(e){if(e.pointerType!=='mouse'){active=false;kick();}});
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function intro(){
    if(reduce){lv.fill(1);kick();return;}
    var t0=performance.now();(function sweep(n){var p=(n-t0)/1800;if(p>=1)return;mx=p*W;my=H*0.4+Math.sin(p*6)*H*0.2;active=true;kick();requestAnimationFrame(sweep);})(t0);
    setTimeout(function(){active=false;kick();},1900);
  }
  window.__portraitIntro=function(){size();draw();intro();};
  function init(){size();draw();intro();}
  function ready(){init();window.addEventListener('resize',function(){size();kick();});}
  if(img.complete)ready();else img.onload=ready;
})();
