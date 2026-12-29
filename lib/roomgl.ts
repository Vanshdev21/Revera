/** The layers are log encoded and the curve below was fitted to Blender's own output (render/cal.mjs).
 *  Four photos of one room, each lit by a single light, added together in linear light and tinted by a wall mask. */
const VERT = `attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}`
const FRAG = `precision highp float;varying vec2 v;
uniform sampler2D day,cove,spots,lamp,mask;uniform vec4 lv;uniform vec3 pa,pb;uniform float wipe;uniform vec2 sc,of;
vec3 L(sampler2D t,vec2 u){return (exp2(texture2D(t,u).rgb*7.91289)-1.)/30.;}
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec3 agx(vec3 c){
 c=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104)*c;
 c=clamp((log2(max(c,1e-10))+12.47393)/16.5,0.,1.);vec3 a=c*c,b=a*a;
 c=15.5*b*a-40.14*b*c+31.96*b-6.868*a*c+.4298*a+.1191*c-.00232;
 c=pow(max(c*1.05+.02,0.),vec3(1.6));
 return mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116)*c;}
void main(){vec2 u=v*sc+of;
 vec3 sky=mix(vec3(.5,.68,1.),vec3(1.),smoothstep(.0,.7,lv.x));
 vec3 c=L(day,u)*lv.x*sky+L(cove,u)*lv.y*vec3(1.,.93,.97)+L(spots,u)*lv.z+L(lamp,u)*lv.w*vec3(1.,.95,.98);
 float e=u.y+(n(u*vec2(26.,14.))+.5*n(u*vec2(70.,40.)))*.07;
 float w=smoothstep(0.,.012,wipe*1.25-e);
 c*=mix(vec3(1.),mix(pa,pb,w),texture2D(mask,u).r);
 gl_FragColor=vec4(clamp(agx(c),0.,1.),1.);}`

const NEUTRAL = '#CFCDC6'
const lin = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
const tint = (hex: string) => { const n = lin(NEUTRAL); return lin(hex).map((v, i) => v / n[i]) }

export type Levels = [number, number, number, number]
export class RoomGL {
  gl: WebGLRenderingContext
  ready: Promise<void>
  levels: Levels = [1.5, 0, 0, 0]
  target: Levels = [1.5, 0, 0, 0]
  wipe = 0
  wipeTo = 0
  focus = 0.42
  private from: number[] = [1, 1, 1]
  private to: number[] = [1, 1, 1]
  private u: Record<string, WebGLUniformLocation | null> = {}
  private raf = 0
  private last = 0
  private loaded = false
  constructor(private canvas: HTMLCanvasElement, base: string) {
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' })
    if (!gl) throw new Error('no webgl')
    this.gl = gl
    const sh = (t: number, s: string) => { const o = gl.createShader(t)!; gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o) ?? 'shader'); return o }
    const p = gl.createProgram()!
    gl.attachShader(p, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(p); gl.useProgram(p)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const a = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0)
    for (const k of ['lv', 'pa', 'pb', 'wipe', 'sc', 'of']) this.u[k] = gl.getUniformLocation(p, k)
    this.ready = Promise.all(['day', 'cove', 'spots', 'lamp', 'mask'].map(async (n, i) => {
      const img = new Image(); img.src = `${base}/${n}.webp`; await img.decode()
      gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img)
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v)
      gl.uniform1i(gl.getUniformLocation(p, n), i)
    })).then(() => { this.loaded = true; this.kick() })
  }
  /** New paint: rolled over the old one if the wall is already painted. */
  paint(hex: string, roll = true) {
    if (roll && this.wipe > 0.5) { this.from = this.to; this.wipe = 0 }
    this.to = tint(hex); this.kick()
  }
  bare() { this.from = [1, 1, 1]; this.wipeTo = 0; this.kick() }
  kick = () => { if (!this.raf && this.loaded) { this.last = performance.now(); this.raf = requestAnimationFrame(this.frame) } }
  private frame = (now: number) => {
    const dt = Math.min(0.05, (now - this.last) / 1000); this.last = now
    let moving = false
    this.levels = this.levels.map((v, i) => { const d = this.target[i] - v; if (Math.abs(d) < 0.004) return this.target[i]; moving = true; return v + d * (1 - Math.exp(-dt * 7)) }) as Levels
    if (this.wipe !== this.wipeTo) { const s = dt / 1.25; this.wipe = this.wipeTo > this.wipe ? Math.min(this.wipeTo, this.wipe + s) : Math.max(this.wipeTo, this.wipe - s * 2); moving = true }
    this.draw()
    this.raf = moving ? requestAnimationFrame(this.frame) : 0
  }
  private draw() {
    const { gl, canvas: c, u } = this
    const dpr = Math.min(window.devicePixelRatio || 1, 2), w = Math.round(c.clientWidth * dpr), h = Math.round(c.clientHeight * dpr)
    if (!w || !h) return
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h }
    gl.viewport(0, 0, w, h)
    const a = w / h / (16 / 9), sx = Math.min(1, a), sy = Math.min(1, 1 / a)
    gl.uniform2f(u.sc, sx, sy); gl.uniform2f(u.of, (1 - sx) * this.focus, (1 - sy) * 0.4)
    gl.uniform4fv(u.lv, this.levels); gl.uniform3fv(u.pa, this.from); gl.uniform3fv(u.pb, this.to); gl.uniform1f(u.wipe, this.wipe)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
  dispose() { cancelAnimationFrame(this.raf); this.raf = 0; this.loaded = false; this.gl.getExtension('WEBGL_lose_context')?.loseContext() }
}
