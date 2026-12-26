// Clearer picture with the graphics processor: each frame is enlarged along its edges to the size it is shown at and
// then sharpened, instead of the plain stretching a browser does. It works on every graphics card.
// The two steps follow AMD FidelityFX Super Resolution 1.0 (EASU and RCAS), MIT licence, see NOTICE.md.
import { T } from './strings.js';

export const LEVELS = [[0, 'Off'], [1, 'Balanced'], [2, 'Strong']];
export const upscaleLevel = () => Number(localStorage.getItem('rafiq_upscale')) || 0;
let changed = () => {};
export const onChange = (f) => { changed = f; };
export function setUpscale(n) { localStorage.setItem('rafiq_upscale', n); all.forEach((u) => u.apply()); changed(n); }
window.addEventListener('storage', (e) => { if (e.key === 'rafiq_upscale') { all.forEach((u) => u.apply()); changed(upscaleLevel()); } });     // another window of the program
export const nextLevel = () => (upscaleLevel() + 1) % LEVELS.length;
export const levelName = () => T(LEVELS[upscaleLevel()][1]);
const all = new Set();
let tell = () => {};
export const onTooSlow = (f) => { tell = f; };

const VERT = '#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}';
const HEAD = '#version 300 es\nprecision highp float;precision highp int;uniform sampler2D t;uniform vec2 size;out vec4 o;\nvec3 at(ivec2 p){return texelFetch(t,clamp(p,ivec2(0),textureSize(t,0)-1),0).rgb;}\nfloat lum(vec3 c){return c.b*.5+c.r*.5+c.g;}\n';
const EASU = `${HEAD}
void tap(inout vec3 aC,inout float aW,vec2 off,vec2 dir,vec2 len,float lob,float clp,vec3 c){
  vec2 v=vec2(dot(off,dir),dot(off,vec2(-dir.y,dir.x)))*len;
  float d2=min(dot(v,v),clp),wB=.4*d2-1.,wA=lob*d2-1.;
  wB*=wB;wA*=wA;wB=1.5625*wB-.5625;
  float w=wB*wA;aC+=c*w;aW+=w;
}
void edge(inout vec2 dir,inout float len,float w,float a,float b,float c,float d,float e){
  float dx=d-b,lx=max(abs(d-c),abs(c-b));dir.x+=dx*w;lx=lx>0.?clamp(abs(dx)/lx,0.,1.):0.;len+=lx*lx*w;
  float dy=e-a,ly=max(abs(e-c),abs(c-a));dir.y+=dy*w;ly=ly>0.?clamp(abs(dy)/ly,0.,1.):0.;len+=ly*ly*w;
}
void main(){
  vec2 pp=gl_FragCoord.xy*vec2(textureSize(t,0))/size-.5,fp=floor(pp);pp-=fp;ivec2 q=ivec2(fp);
  vec3 b=at(q+ivec2(0,-1)),c=at(q+ivec2(1,-1)),e=at(q+ivec2(-1,0)),f=at(q),g=at(q+ivec2(1,0)),h=at(q+ivec2(2,0)),
    i=at(q+ivec2(-1,1)),j=at(q+ivec2(0,1)),k=at(q+ivec2(1,1)),l=at(q+ivec2(2,1)),n=at(q+ivec2(0,2)),r=at(q+ivec2(1,2));
  float bL=lum(b),cL=lum(c),eL=lum(e),fL=lum(f),gL=lum(g),hL=lum(h),iL=lum(i),jL=lum(j),kL=lum(k),lL=lum(l),nL=lum(n),rL=lum(r);
  vec2 dir=vec2(0.);float len=0.;
  edge(dir,len,(1.-pp.x)*(1.-pp.y),bL,eL,fL,gL,jL);
  edge(dir,len,pp.x*(1.-pp.y),cL,fL,gL,hL,kL);
  edge(dir,len,(1.-pp.x)*pp.y,fL,iL,jL,kL,nL);
  edge(dir,len,pp.x*pp.y,gL,jL,kL,lL,rL);
  float d2=dot(dir,dir);
  dir=d2<1./32768.?vec2(1.,0.):dir*inversesqrt(d2);
  len*=.5;len*=len;
  float stretch=1./max(abs(dir.x),abs(dir.y)),lob=.5-.29*len;
  vec2 len2=vec2(1.+(stretch-1.)*len,1.-.5*len);
  vec3 mn=min(min(f,g),min(j,k)),mx=max(max(f,g),max(j,k)),aC=vec3(0.);float aW=0.,clp=1./lob;
  tap(aC,aW,vec2(0.,-1.)-pp,dir,len2,lob,clp,b);tap(aC,aW,vec2(1.,-1.)-pp,dir,len2,lob,clp,c);
  tap(aC,aW,vec2(-1.,1.)-pp,dir,len2,lob,clp,i);tap(aC,aW,vec2(0.,1.)-pp,dir,len2,lob,clp,j);
  tap(aC,aW,-pp,dir,len2,lob,clp,f);tap(aC,aW,vec2(-1.,0.)-pp,dir,len2,lob,clp,e);
  tap(aC,aW,vec2(1.)-pp,dir,len2,lob,clp,k);tap(aC,aW,vec2(2.,1.)-pp,dir,len2,lob,clp,l);
  tap(aC,aW,vec2(2.,0.)-pp,dir,len2,lob,clp,h);tap(aC,aW,vec2(1.,0.)-pp,dir,len2,lob,clp,g);
  tap(aC,aW,vec2(1.,2.)-pp,dir,len2,lob,clp,r);tap(aC,aW,vec2(0.,2.)-pp,dir,len2,lob,clp,n);
  o=vec4(clamp(aC/aW,mn,mx),1.);
}`;
// noise and the blocks of a compressed stream are sharpened less than real edges
const RCAS = `${HEAD}uniform float power;
void main(){
  ivec2 q=ivec2(gl_FragCoord.x,size.y-gl_FragCoord.y);
  vec3 b=at(q+ivec2(0,-1)),d=at(q+ivec2(-1,0)),e=at(q),f=at(q+ivec2(1,0)),h=at(q+ivec2(0,1));
  float bL=lum(b),dL=lum(d),eL=lum(e),fL=lum(f),hL=lum(h);
  float range=max(max(max(bL,dL),max(fL,hL)),eL)-min(min(min(bL,dL),min(fL,hL)),eL);
  float nz=1.-.5*clamp(abs(.25*(bL+dL+fL+hL)-eL)/max(range,1e-4),0.,1.);
  vec3 mn=min(min(b,d),min(f,h)),mx=max(max(b,d),max(f,h));
  vec3 lo=min(mn,e)/max(4.*mx,vec3(1e-4)),hi=(1.-max(mx,e))/min(4.*mn-4.,vec3(-1e-4)),lb=max(-lo,hi);
  float lobe=max(-.1875,min(max(lb.r,max(lb.g,lb.b)),0.))*power*nz;
  o=vec4((lobe*(b+d+f+h)+e)/(4.*lobe+1.),1.);
}`;

export class Upscaler {
  constructor(video) {
    this.video = video;
    all.add(this);
    this.resize = new ResizeObserver(() => { if (this.canvas) this.frame(); });
    this.resize.observe(video);
    this.apply();
  }

  apply() {
    if (this.broken) return;
    if (upscaleLevel() && !this.canvas) this.open();
    else if (!upscaleLevel() && this.canvas) this.shut();
    else if (this.canvas) this.frame();
  }

  open() {
    const c = (this.canvas = document.createElement('canvas'));
    c.className = 'up-canvas';
    const gl = (this.gl = c.getContext('webgl2', { alpha: false, antialias: false, depth: false, desynchronized: false, powerPreference: 'high-performance' }));
    if (!gl) { this.canvas = null; this.broken = true; return; }
    c.addEventListener('webglcontextlost', () => { this.shut(); setTimeout(() => this.apply(), 2000); });
    const program = (code) => {
      const p = gl.createProgram();
      for (const [kind, text] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, code]]) { const s = gl.createShader(kind); gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(p, s); this.log = gl.getShaderInfoLog(s) || this.log; }
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(this.log || gl.getProgramInfoLog(p));
      return { p, size: gl.getUniformLocation(p, 'size'), power: gl.getUniformLocation(p, 'power') };
    };
    const texture = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
    try { this.easu = program(EASU); this.rcas = program(RCAS); } catch (e) { console.warn('upscale', e.message); this.broken = true; this.canvas = null; return; }
    this.input = texture();
    this.middle = texture();
    this.target = gl.createFramebuffer();
    this.wide = 0;
    this.watch = null;
    const next = () => { this.wait = this.video.requestVideoFrameCallback((_t, m) => { if (!this.canvas) return; this.frame(m); next(); }); };
    next();
    if (this.video.readyState >= 2) this.frame();
  }

  shut() {
    this.video.cancelVideoFrameCallback?.(this.wait);
    const c = this.canvas;
    this.canvas = null;
    c?.remove();
    this.gl?.getExtension('WEBGL_lose_context')?.loseContext();
    this.gl = null;
  }

  frame(meta) {
    const v = this.video, c = this.canvas, gl = this.gl, w = v.videoWidth, h = v.videoHeight, W = v.offsetWidth, H = v.offsetHeight;
    if (!w || !h || !W || !H || v.readyState < 2 || getComputedStyle(v).visibility === 'hidden') { c.style.display = 'none'; return; }
    if (c.previousElementSibling !== v) v.after(c);
    const st = getComputedStyle(v), box = [v.offsetLeft, v.offsetTop, W, H, st.objectFit, v.style.transform].join();
    if (box !== this.box || c.style.display) {
      this.box = box;
      Object.assign(c.style, { display: '', left: `${v.offsetLeft}px`, top: `${v.offsetTop}px`, width: `${W}px`, height: `${H}px`, objectFit: st.objectFit, transform: v.style.transform, transformOrigin: v.style.transformOrigin });
    }
    // as large as it is seen, never smaller than the stream itself
    const cover = st.objectFit === 'cover', k = Math[cover ? 'max' : 'min']((W * devicePixelRatio) / w, (H * devicePixelRatio) / h), scale = Math.max(1, Math.min(k, 3840 / w, this.plain ? 1 : 9)), ow = Math.round(w * scale), oh = Math.round(h * scale);
    try {
      gl.bindTexture(gl.TEXTURE_2D, this.input);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, v);
    } catch (e) { this.broken = true; this.shut(); return; }          // a picture the page may not read
    if (c.width !== ow || c.height !== oh) { c.width = ow; c.height = oh; }
    if (scale > 1.01) {
      if (this.wide !== `${ow}x${oh}`) {
        this.wide = `${ow}x${oh}`;
        gl.bindTexture(gl.TEXTURE_2D, this.middle);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, ow, oh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.target);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.middle, 0);
        gl.bindTexture(gl.TEXTURE_2D, this.input);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.target);
      gl.viewport(0, 0, ow, oh);
      gl.useProgram(this.easu.p);
      gl.uniform2f(this.easu.size, ow, oh);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.bindTexture(gl.TEXTURE_2D, this.middle);
    }
    gl.viewport(0, 0, ow, oh);
    gl.useProgram(this.rcas.p);
    gl.uniform2f(this.rcas.size, ow, oh);
    gl.uniform1f(this.rcas.power, upscaleLevel() === 2 ? 1 : 0.6);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    this.scale = scale;
    this.drawn = (this.drawn || 0) + 1;
    if (meta) this.pace(meta);
  }

  // A device that cannot keep up only sharpens; one that cannot do that either turns this off.
  pace(meta) {
    const now = performance.now(), w = this.watch;
    if (!w || meta.presentedFrames < w.last || now - w.seen > 700 || document.hidden) { this.watch = { at: now, seen: now, first: meta.presentedFrames, last: meta.presentedFrames, n: 0 }; return; }
    w.seen = now;
    w.last = meta.presentedFrames;
    w.n++;
    if (now - w.at < 5000) return;
    const shown = w.last - w.first, kept = w.n / Math.max(1, shown), rate = (w.n * 1000) / (now - w.at);
    this.watch = null;
    this.rate = Math.round(rate);
    if (kept > 0.7 && rate > 18) { this.bad = 0; return; }
    if ((this.bad = (this.bad || 0) + 1) < 2) return;
    this.bad = 0;
    if (!this.plain) this.plain = true;
    else { setUpscale(0); tell(T('This device is too slow to improve the picture, so it was turned off')); }
  }

  close() { all.delete(this); this.resize.disconnect(); if (this.canvas) this.shut(); }
}
