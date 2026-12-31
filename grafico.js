/* Geometria adaptada da apresentação Dryfit, meeting_chart_3d.js */
function bloco(T,width,height,depth,bevel=.065){
      const radius = Math.min(bevel, width * .12, height * .18);
      const halfWidth = width / 2;
      const halfHeight = height / 2;
      const shape = new T.Shape();
      shape.moveTo(-halfWidth + radius, -halfHeight);
      shape.lineTo(halfWidth - radius, -halfHeight);
      shape.quadraticCurveTo(halfWidth, -halfHeight, halfWidth, -halfHeight + radius);
      shape.lineTo(halfWidth, halfHeight - radius);
      shape.quadraticCurveTo(halfWidth, halfHeight, halfWidth - radius, halfHeight);
      shape.lineTo(-halfWidth + radius, halfHeight);
      shape.quadraticCurveTo(-halfWidth, halfHeight, -halfWidth, halfHeight - radius);
      shape.lineTo(-halfWidth, -halfHeight + radius);
      shape.quadraticCurveTo(-halfWidth, -halfHeight, -halfWidth + radius, -halfHeight);
      const geometry = new T.ExtrudeGeometry(shape, {
        depth, steps: 1, curveSegments: 5, bevelEnabled: true, bevelSegments: 3,
        bevelThickness: Math.min(bevel * .45, .035), bevelSize: Math.min(bevel, .055), bevelOffset: 0,
      });
      geometry.translate(0, 0, -depth / 2);
      geometry.computeVertexNormals();
      return geometry;
    }
/* Câmera ortográfica e luzes do comparativo, para dois modelos WAC. */
function montarGrafico(el){
 const T=window.THREE;
 if(!T)return;
 const canvas=document.createElement('canvas');
 let renderer;
 try{
   renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power',preserveDrawingBuffer:false});
 }catch{return}
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.75));
 renderer.setClearColor(0,0);renderer.outputColorSpace=T.SRGBColorSpace;
 el.append(canvas);el.classList.add('ready');canvas.setAttribute('aria-hidden','true');
 const scene=new T.Scene(), cam=new T.OrthographicCamera(-6,6,4,-1,.1,80);
 const light=new T.DirectionalLight(0xfff4d9,2.05);
 light.position.set(4,8,5);scene.add(light,new T.HemisphereLight(0xe6f4ff,0x607899,1.65));
 const rim=new T.DirectionalLight(0x9acaff,1.6);rim.position.set(-3,5,-4);scene.add(rim);
 const material=color=>new T.MeshStandardMaterial({color,roughness:.38,metalness:.15});
 const bars=[0xe2ae55,0x4dc3df].map(color=>new T.Mesh(bloco(T,1.5,1,1.27),material(color)));
 const base=new T.Mesh(bloco(T,7,.13,1.95),material(0x375573));
 base.position.y=-.085;scene.add(base,...bars);
 let val=.3,raf=0,scale=1;
 function draw(ratio){
   let w=el.clientWidth,h=el.clientHeight;
   if(!w||!h)return;
   let aspect=w/h,span=Math.max(4.64,7.8/aspect);
   cam.left=-aspect*span/2;cam.right=-cam.left;cam.top=span/2;cam.bottom=-cam.top;
   cam.position.set(0,5.7,14);cam.lookAt(0,1.93,0);cam.updateProjectionMatrix();
   let dist=aspect*span*.25;
   base.scale.x=(dist*2+2.52)/7;
   bars.forEach((bar,i)=>{
     let bh=(i?ratio:1)*3.24*Math.sqrt(scale*1.5);
     bar.scale.y=bh/1.09;bar.position.set(i?dist:-dist,bh/2,0);bar.rotation.y=-.27;
   });
   renderer.render(scene,cam);
 }
 function size(){if(el.clientWidth&&el.clientHeight){renderer.setSize(el.clientWidth,el.clientHeight,false);draw(val)}}
 new ResizeObserver(size).observe(el);
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();el.classList.remove('ready')});
 canvas.addEventListener('webglcontextrestored',()=>{el.classList.add('ready');size()});
 return function update(ratio,animate,volume){
   scale=volume;
   cancelAnimationFrame(raf);let origin=animate?0:val,now=performance.now();val=ratio;
   size();
   if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
   function loop(t){
     let p=Math.max(0,Math.min(1,(t-now)/(animate?820:390)));
     draw(origin+(val-origin)*(1-(1-p)**3));if(p<1)raf=requestAnimationFrame(loop);
   }
   raf=requestAnimationFrame(loop);
 };
}
