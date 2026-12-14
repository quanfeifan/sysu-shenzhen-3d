// 从视线、立面法向和高度估计玻璃对天穹及远山的方向性反光。
// 反射与室内遮帘分别计算，避免天色把窗框直接涂亮。
import * as T from 'three';
export const isGlass=m=>/玻璃|幕墙|竖窗与|宿舍阳台/.test(m.name);
export function daylight(materials,campus){
 const dusk={value:0};
 for(let m of Object.values(materials)){
  if(m.alphaTest>0)m.alphaToCoverage=true;
  const glass=isGlass(m),ground=/草地与道路|环廊草坪|花岗岩广场|红陶面砖|米色基石/.test(m.name);
  if(!glass&&!ground)continue;
  m.customProgramCacheKey=()=>glass?'shenzhen_glazing_2':'shenzhen_ground_2';
  m.onBeforeCompile=s=>{
   s.uniforms.atDusk=dusk;
   s.vertexShader='varying vec3 cityP;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\ncityP=(modelMatrix*vec4(transformed,1.)).xyz;');
   s.fragmentShader=`
     varying vec3 cityP;
     uniform float atDusk;
     float hashSZ(vec2 p){
       vec3 p3=fract(p.xyx*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);
     }
     float noiseSZ(vec2 p){
       vec2 u=floor(p),f=fract(p);f=f*f*(3.-2.*f);
       return mix(mix(hashSZ(u),hashSZ(u+vec2(1,0)),f.x),mix(hashSZ(u+vec2(0,1)),hashSZ(u+1.),f.x),f.y);
     }
   `+s.fragmentShader.replace('#include <opaque_fragment>',(glass?`
    vec3 eye=normalize(cityP-cameraPosition);
    vec3 N=inverseTransformDirection(normal,viewMatrix);
    vec3 R=reflect(eye,N);
    float elev=R.y+.0018*cityP.y;
    vec2 region=R.xz*5.1+cityP.xz*.004;
    float silhouette=noiseSZ(region)*.13+.069*noiseSZ(region*4.)+.033*noiseSZ(region*12.);
    float sky=smoothstep(-.11,.12,elev-silhouette+.082);
    float clouds=.66*noiseSZ(region*2.4+elev*16.)+.34*noiseSZ(region*5.1+elev*32.);
    float edge=pow(1.-abs(dot(eye,N)),3.);
    float factor=smoothstep(.012,.071,diffuseColor.b);
    vec3 tint=mix(vec3(.17,.26,.245),mix(vec3(.33,.57,.79),vec3(.9,.93,.99),clouds*.91),sky);
    tint=mix(tint,vec3(.65,.47,.36)*(.72+clouds*.37),atDusk);
    outgoingLight=outgoingLight*(1.-factor*.23)+(.08+.15*sky+.24*edge)*tint*factor*(1.-.58*atDusk);
   `:`
    vec2 q=cityP.xz+cityP.y*vec2(.541,.823);
    float lo=noiseSZ(q*.26)-.5,hi=noiseSZ(q*1.3)-.5,grit=noiseSZ(q*7.)-.5;
    outgoingLight*=1.+.128*lo+.094*hi*(1.-smoothstep(65.,360.,vViewPosition.z))+.135*grit*(1.-smoothstep(8.,70.,vViewPosition.z));
   `)+ '\n#include <opaque_fragment>');
  }
 }
 campus.traverse(o=>{if(o.isInstancedMesh)o.material.alphaToCoverage=true});
 return dusk
}
