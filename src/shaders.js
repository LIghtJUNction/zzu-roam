// The light pass runs once at startup. A reflected camera supplies the pond.
const common = `#version 300 es
precision highp float;
precision highp int;
uniform vec3 eye,side,front,top;
uniform vec2 aperture;
uniform float time, dusk;
uniform bool reflection;
const vec3 sun=vec3(-.479,-.751,.454);
vec3 lightCoord(vec3 p){
 vec3 v=p-vec3(0,-97,12);
 return vec3(dot(v,vec3(.843,-.538,0))/130., dot(v,vec3(.245,.383,.891))/92.,-dot(v,sun)/199.);
}
`
export const vertex =
  common +
  `
layout(location=0) in vec3 pos;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 color;
layout(location=3) in vec3 matUV;
out vec3 point,N,C;
out vec2 uv;
flat out int tag;
void main(){
 vec3 p=pos;tag=int(matUV.x+.5);uv=matUV.yz;
 if(tag==11){
  float a=uv.x,b=uv.y;
  float w=sin(7.*a-4.56*time+1.6*b)+.52*sin(13.*a-5.73*time+1.8*b);
  p.y+=a*(.49*w+.52*sin(2.3*time));p.x-=a*(.36+.14*cos(5.*a-3.5*time+b));
  p.z+=a*(-.74+.28*sin(5.*a-3.*time+2.6*b)+.09*sin(17.*a-7.*time-.9*b));
 }
 point=p; N=normal; C=color;
 vec3 d=p-eye;
 float w=dot(d,front);
 gl_Position=vec4(vec2(dot(d,side),dot(d,top))/aperture,w*1.00028-.180025,w);
}
`
export const shadow =
  common +
  `
layout(location=0) in vec3 pos;
void main(){ gl_Position=vec4(lightCoord(pos),1.); }
`
export const empty = `#version 300 es
precision highp float;
void main(){}
`
const air = `
float hash(vec2 p){
 vec3 v=fract(p.xyx*vec3(.1031,.11369,.13787));
 v+=dot(v,v.yzx+19.19);return fract((v.x+v.y)*v.z);
}
float noise(vec2 p){
 vec2 u=fract(p),q=floor(p);u=u*u*(3.-2.*u);
 return mix(mix(hash(q),hash(q+vec2(1,0)),u.x),mix(hash(q+vec2(0,1)),hash(q+1.),u.x),u.y);
}
vec3 sky(vec3 v){
 float h=smoothstep(-.14,.87,v.z);
 vec3 sky=mix(mix(vec3(.99,.912,.795),vec3(.31,.632,.823),h),mix(vec3(.95,.49,.31),vec3(.142,.123,.268),h),dusk);
 vec2 p=v.xy/(max(.025,v.z)+.13)*2.2+time*.004;
 float cloud=noise(p)*.53+noise(p*2.07)*.29+noise(p*6.4)*.18;
 sky=mix(sky,mix(vec3(1,.977,.896),vec3(1,.657,.47),dusk),.65*smoothstep(.48,.89,cloud)*smoothstep(.01,.23,v.z));
 float shine=max(0.,dot(v,normalize(vec3(sun.xy,mix(.45,.157,dusk)))));
 return sky+vec3(.68,.42,.24)*pow(shine,9.)+vec3(1,.94,.73)*smoothstep(.99932,.9997,shine);
}
`
export const skyVertex =
  common +
  `
out vec3 ray;
void main(){
 vec2 v=gl_VertexID==0?vec2(-1,-1):gl_VertexID==1?vec2(3,-1):vec2(-1,3);
 ray=front+side*v.x*aperture.x+top*v.y*aperture.y;
 gl_Position=vec4(v,1.,1.);
}
`
export const skyFragment =
  common +
  air +
  `
in vec3 ray;
out vec4 result;
void main(){result=vec4(sky(normalize(ray)),1.);}
`
export const fragment =
  common +
  air +
  `
in vec3 point,N,C;
in vec2 uv;
flat in int tag;
uniform highp sampler2DShadow shade;
uniform sampler2D mirror,groundTex,foliage,barkTex,bannerTex;
uniform vec2 viewport;
out vec4 result;
float shadowAt(vec3 p){
 vec3 proj=lightCoord(p)*.5+.5;
 if(any(lessThan(proj,vec3(.003)))||any(greaterThan(proj,vec3(.997))))return 1.;
 return texture(shade,proj-vec3(0,0,.00027));
}
float star(vec2 p,float r,float angle){
 float a=atan(p.x,-p.y)+angle;
 return step(length(p)*cos(abs(mod(a+.628319,1.256637)-.628319)-1.256637),r*.309017);
}
vec3 pavement(vec2 p,vec3 col,vec2 size){
 vec2 q=p/size;
 vec2 d=abs(fract(q)-.5);
 float aa=clamp(length(fwidth(q)),.002,.25);
 float line=1.-smoothstep(.006-aa,.006+aa,.5-max(d.x,d.y));
 return col*(1.+(hash(floor(q))*.093-.045-line*.28)*(1.-smoothstep(.13,.25,aa)));
}
void main(){
 vec3 p=point;
 if(reflection&&p.z<.124)discard;
 vec3 v=normalize(eye-p),n=normalize(N);
 if(dot(v,n)<0.)n=-n;
 vec3 c=C;
 float dist=length(eye-p);
 vec2 co=abs(n.z)>.5?p.xy:abs(n.x)>.7?p.yz:p.xz;
 if(tag==2){
   vec2 wave=vec2(noise(p.xy*vec2(1.8,4.)+time*.61),noise(p.xy*vec2(4.,2.)-time*.49))-.5;
   vec2 q=gl_FragCoord.xy/viewport;
   vec3 ref=texture(mirror,clamp(q+.006*wave,.001,.999)).rgb;
   float fresnel=pow(1.-abs(v.z),3.);
   c=mix(mix(vec3(.14,.39,.424),vec3(.19,.2,.32),dusk),ref,.4+.52*fresnel);
   c+=wave.y*.034;
   result=vec4(c,1);return;
 }
 if(tag==25){result=vec4(c,1);return;}
 if(tag==1||tag==8||tag==13){
   c=pavement(co,c,tag==1?vec2(.52,.26):tag==8?vec2(1.12):vec2(1.7,.74));
   c*=.981+.04*hash(floor(co*48.));
 }
 if(tag==7){
   vec3 a=texture(groundTex,p.xy*.24).rgb;
   vec3 b=texture(groundTex,mat2(.61,.79,-.79,.61)*p.xy*.367).rgb;
   c=mix(a,b,smoothstep(.18,.79,noise(p.xy*.24)))*vec3(1.13,1.11,1.04);
   c*=.88+.18*noise(p.xy*.48)+.086*noise(p.xy*12.);
 }
 if(tag==9)c=texture(bannerTex,uv).rgb;
 if(tag==23)c*=.46+1.34*texture(barkTex,co*vec2(1.36,.47)).r;
 if(tag==18){
   vec4 leaf=texture(foliage,uv);
   if(leaf.a<.48)discard;
   c*=.52+.85*leaf.r;
 }
 if(tag==13){
   float g=noise(co*vec2(2.,49.));
   c*=.944+.075*g+.047*noise(co*12.3);
 }
 if(tag==1||tag==8)c*=.942+.07*noise(co*11.)+.054*noise(co*87.);
 if(tag==4){
  float blind=hash(floor(co*vec2(1.,.67)));
  if(blind>.62)c*=.96+.08*step(.5,fract(co.y*14.));
 }
 if(tag==22){
   float win=step(.29,fract(p.z*.282))*step(.24,fract((p.x+p.y)*.272));
   c=mix(c,vec3(.275,.39,.46),.73*win);
 }
 if(tag==4){
   vec3 d=reflect(-v,n);
   c=mix(c,sky(d),.15+.36*pow(1.-abs(dot(n,v)),4.));
   if(dusk>.2&&hash(floor(co/vec2(1.2,3.6)))>.67)c+=dusk*vec3(.51,.295,.06);
 }
 if(tag==10){
   vec2 a=(uv-.5)*2.;float d=length(a);if(d>.98)discard;
   float arc=abs(d-.82);
   vec2 b=vec2(a.x,abs(a.y));
   float ink=min(abs(b.x*.38+b.y-.22),min(abs(b.x+.27),abs(b.x-.26)));
   c=vec3(.265,.181,.128);
   if(arc<.033||(d<.59&&ink<.062)||d>.91)c=vec3(1.,.824,.447);
 }
 if(tag==11){
   vec2 q=uv*vec2(30.,20.);
   float s=star(q-vec2(5,5),3.,0.);
   s+=star(q-vec2(10,2),1.,1.03)+star(q-vec2(12,4),1.,.36)+star(q-vec2(12,7),1.,.77)+star(q-vec2(10,9),1.,.94);
   c=mix(vec3(.83,.047,.063),vec3(1.,.862,.26),clamp(s,0.,1.));
   c*=1.+.13*sin(7.*uv.x-4.56*time+1.6*uv.y);
 }
 if(tag==12)c*=.84+.16*smoothstep(.07,.19,fract(p.x*2.5));
 if(tag==14)c*=.92+.13*hash(floor(p.xy*37.));
 if(tag==15){
   float leaf=noise(co*8.1)+noise(co*24.)*.56;
   if(leaf<.39)discard;
   c*=.49+leaf*.55+.16*noise(co*40.);
 }
 float lit=shadowAt(p+n*.048);
 float diffuse=.5+.5*dot(n,sun);
 vec3 ambient=mix(vec3(.66,.70,.74),vec3(.415,.401,.565),dusk);
 vec3 light=mix(vec3(.53,.424,.283),vec3(.65,.319,.126),dusk);
 float oc=1.;
 if(p.z<.1){
   oc-=.17*exp(-.12*pow(abs(abs(p.x)-49.45),2.));
   oc-=.13*exp(-.075*pow(abs(p.y+5.),2.));
 }
 c*=oc*(ambient*(.85+.13*n.z)+light*lit*diffuse);
 if(tag==3)c+=.28*pow(max(0.,dot(reflect(-v,n),sun)),6.);
 if(tag==6)c+=vec3(.42,.294,.105)*(.38+dusk);
 if(tag==11||tag==10||tag==9)c*=1.17;
 c=mix(c,mix(vec3(.952,.891,.826),vec3(.683,.468,.473),dusk),1.-exp(-.00072*dist-.000004*dist*dist));
 result=vec4((c-.42)*1.055+.424,1);
}
`
