import * as T from 'three';
// 三维场景离屏渲染。按每像素深度重建相机空间位置，再估计短距离环境遮蔽。
export function compositor(renderer,camera){
 const cinema=location.hash.includes('cinema');
 const rate=cinema?1.5:1;
 const dim=new T.Vector2(),pass=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const rt=new T.WebGLRenderTarget(2,2,{samples:4,depthTexture:new T.DepthTexture(2,2),type:T.HalfFloatType});
 const motion=new T.Matrix4();
 const uniforms={air:{value:0},previous:{value:motion},colorMap:{value:rt.texture},dep:{value:rt.depthTexture},resolution:{value:dim},lens:{value:new T.Vector4()},ev:{value:1.105}};
 const shader=new T.ShaderMaterial({depthWrite:false,depthTest:false,uniforms,vertexShader:`
 varying vec2 tex;
 void main(){tex=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`
 uniform sampler2D colorMap,dep;
 uniform vec2 resolution;
 uniform vec4 lens;
 uniform float ev,air;
 uniform mat4 previous;
 varying vec2 tex;
 vec3 point(vec2 uv){
  float d=texture2D(dep,uv).x;
  float z=lens.x*lens.y/(lens.y-d*(lens.y-lens.x));
  return vec3((uv*2.-1.)*lens.zw*z,-z);
 }
 void main(){
  vec3 p=point(tex),rgb=texture2D(colorMap,tex).rgb;
  ${cinema?`
  // 缩小前在场景线性颜色空间积分邻域。两组旋转采样，减弱周期性窗框的方向性锯齿。
  vec2 u=vec2(.313,.117)/resolution,v=vec2(-.117,.313)/resolution;
  vec2 a=vec2(.49,-.37)/resolution,b=vec2(.37,.49)/resolution;
  rgb=rgb*.16+
   (texture2D(colorMap,tex+u).rgb+texture2D(colorMap,tex-u).rgb+
    texture2D(colorMap,tex+v).rgb+texture2D(colorMap,tex-v).rgb)*.152+
   (texture2D(colorMap,tex+a).rgb+texture2D(colorMap,tex-a).rgb+
    texture2D(colorMap,tex+b).rgb+texture2D(colorMap,tex-b).rgb)*.058;
  `:''}
  // 利用深度和快门前后的相机矩阵估计每个表面的屏幕速度，按速度积分快门。
  vec4 prior=previous*vec4(p,1.);
  vec2 d=(prior.xy/max(.01,prior.w)*.5+.5-tex)*resolution;
  float len=length(d);
  d*=min(1.,25./max(.001,len));
  vec3 accum=rgb*2.0;float weight=2.0;
  vec2 h=vec2(.217,.313)/resolution;
  for(int i=0;i<14;i++){
   float f=(float(i)-6.5)/14.;
   vec2 uv=tex+(d/resolution)*f+h*(i%2==0?1.:-1.);
   float z=point(uv).z;
   float w=(1.-.65*f*f)*(1.-.93*smoothstep(.065,.24,abs((z-p.z)/p.z)));
   accum+=texture2D(colorMap,uv).rgb*w;weight+=w;
  }
  rgb=mix(rgb,accum/weight,.94*smoothstep(.38,3.2,len));
  vec3 n=normalize(cross(dFdx(p),dFdy(p))+vec3(.0000001));
  vec2 dir=vec2(.75,.661438);
  float r=clamp(12./(-p.z*lens.w),.009,.078),occ=0.;
  if(-p.z<3300.){
   for(int i=0;i<18;i++){
    dir=mat2(-.737369,-.67549,.67549,-.737369)*dir;
    float f=float(i+1)/18.;
    vec2 dv=dir*(1.32+f*f*r*resolution.y)/resolution;
    vec3 v=point(tex+dv)-p;
    float l=length(v);
    occ+=max(0.,dot(n,v)/max(l,.0001)-.087)*(1.-smoothstep(4.,min(32.,5.-p.z*.032),l));
   }
   rgb*=1.-min(.52,occ*.089);
  }
  float haze=smoothstep(1450.,2370.,-p.z);
  rgb=mix(rgb,vec3(.99,.601,.359),.59*air*haze);
  rgb*=ev;
  rgb+=vec3(.005,.006,.008)*(1.-smoothstep(.012,.24,dot(rgb,vec3(.3,.6,.1))));
  vec2 q=tex*2.-1.;
  rgb*=1.-.115*dot(q,q);
  vec3 high=max(rgb-vec3(.73),vec3(0.));
  rgb=min(vec3(.73),rgb)+high/(1.+high*2.1);
  float tone=dot(rgb,vec3(.2126,.7152,.0722));
  rgb=mix(vec3(tone),rgb,1.033);
  rgb=1.055*rgb-vec3(.011,.009,.005)+vec3(.003,.012,.017)*(1.-smoothstep(.04,.35,tone));
  rgb+=vec3(.024,.009,.001)*smoothstep(.43,.91,tone);
  gl_FragColor=vec4(max(rgb,vec3(0.)),1.);
  #include <colorspace_fragment>
 }`});
 pass.add(new T.Mesh(new T.PlaneGeometry(2,2),shader));
 return (scene,prior)=>{
  uniforms.air.value=T.MathUtils.smoothstep(camera.position.y,168,770);
  motion.multiplyMatrices(prior.projectionMatrix,prior.matrixWorldInverse).multiply(camera.matrixWorld);
  renderer.getDrawingBufferSize(dim);
  if(rt.width!==dim.x*rate||rt.height!==dim.y*rate){rt.samples=4;rt.setSize(dim.x*rate,dim.y*rate)}
  let y=Math.tan(camera.fov*Math.PI/360);uniforms.lens.value.set(camera.near,camera.far,camera.aspect*y,y);
  renderer.setRenderTarget(rt);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(pass,cam)
 }
}
// 光线透过树冠的明暗起伏。用世界坐标采样，移动相机时纹理保持不动。
export function foliageShader(campus){
 let data=new Uint8Array(256*256),seed=1924;
 for(let j=0;j<data.length;j++){seed=(Math.imul(1664525,seed)+1013904223)>>>0;data[j]=seed>>>24}
 const noise=new T.DataTexture(data,256,256,T.RedFormat);
 noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.magFilter=T.LinearFilter;noise.minFilter=T.LinearMipMapLinearFilter;noise.generateMipmaps=true;noise.needsUpdate=true;
 campus.traverse(o=>{
  if(o.isInstancedMesh){
   o.material.onBeforeCompile=s=>{
    s.uniforms.grain={value:noise};
    s.vertexShader='varying vec3 foliage;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nfoliage=(instanceMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader='uniform sampler2D grain;varying vec3 foliage;\n'+s.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec2 q=(foliage.xz+foliage.y*vec2(.62,.79))*.016;
     float speck=texture2D(grain,q).r*.75+texture2D(grain,q*3.13).r*.82+texture2D(grain,q*.37).r*.64;
     diffuseColor.rgb*=clamp(speck*.7+.24,.53,1.43);
    `).replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal*=faceDirection;');
   }
  }
 })
}
