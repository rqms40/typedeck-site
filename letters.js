// Puffy letters drawn live with WebGL. Each file in /letters is one letter of one font:
// positions, normals and baked shade, made from the font's own outline.
const VERT = `attribute vec3 p,n;attribute float s;uniform mat4 view;uniform mat3 turn;uniform vec3 at;uniform float size;
varying vec3 N,V;varying float S;void main(){vec3 w=turn*p*size+at;N=turn*n;V=w;S=s;gl_Position=view*vec4(w,1.);}`;
// A glossy balloon in a photo studio: a soft light above, a tall one to the side, and a cool rim behind.
const FRAG = `precision highp float;varying vec3 N,V;varying float S;uniform vec3 tint,rim,eye;
float box(vec3 r,vec3 d,vec3 u,vec3 v,vec2 h,float soft){float k=dot(r,d);if(k<=0.)return 0.;vec2 q=abs(vec2(dot(r,u),dot(r,v))/k)-h;return smoothstep(soft,-soft,max(q.x,q.y));}
void main(){vec3 n=normalize(N),e=normalize(eye-V),r=reflect(-e,n);
float key=max(dot(n,normalize(vec3(-.45,.75,.55))),0.),fill=max(dot(n,normalize(vec3(.8,.1,.55))),0.),sky=.5+.5*n.y,ao=S*S;
float f=pow(1.-max(dot(n,e),0.),4.);
float white=min(tint.r,min(tint.g,tint.b));vec3 deep=mix(tint*tint*.7+tint*.1,tint*vec3(.5,.54,.7),white*white);
vec3 c=mix(deep,tint,clamp((.26+.22*sky+.62*key+.2*fill)*mix(.4,1.,ao),0.,1.06));
c+=tint*(1.-S)*.1;
float top=box(r,normalize(vec3(-.42,.78,.46)),normalize(vec3(.88,.47,0.)),normalize(vec3(-.22,.41,-.88)),vec2(.34,.2),.06);
float side=box(r,normalize(vec3(.86,.12,.5)),normalize(vec3(-.5,0.,.86)),vec3(0.,1.,0.),vec2(.09,.5),.05);
c=mix(c,vec3(1.),(top*.8+side*.42)*ao);
c+=rim*f*.55*(.4+.6*sky)*ao;
gl_FragColor=vec4(c,1.);}`;

const shapes = new Map();
export function shape(name) {
  if (!shapes.has(name)) shapes.set(name, load(name).catch((error) => { shapes.delete(name); throw error; }));
  return shapes.get(name);
}
async function load(name) {
  const file = await fetch(`/letters/${name}.bin`);
  if (!file.ok) throw new Error(`No letter called ${name}`);
  const data = await new Response(file.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const [count, corners] = new Uint32Array(data, 0, 2), reach = new Float32Array(data, 8, 1)[0];
  const steps = new Int16Array(data, 12, count * 7), back = new Uint16Array(data, 12 + count * 14, corners);
  const points = new Float32Array(count * 7);
  for (let c = 0; c < 7; c++) for (let i = 0, v = 0; i < count; i++) { v += steps[c * count + i]; points[i * 7 + c] = v / (c < 3 ? 2047 / reach : c < 6 ? 127 : 255); }
  const index = new Uint16Array(corners);
  for (let i = 0, high = 0; i < corners; i++) { index[i] = high - back[i]; if (index[i] >= high) high = index[i] + 1; }
  return { points, index, reach };
}

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const still = matchMedia('(prefers-reduced-motion: reduce)');

/** Letters on one canvas. Each is { name, colour, at: [x, y, z], size, tilt: [x, y, z] }. Drag to spin them. */
export class Letters {
  constructor(canvas) {
    this.canvas = canvas; this.items = []; this.lean = [0, 0]; this.to = [0, 0]; this.spin = 0; this.push = 0; this.visible = false;
    const gl = this.gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true });
    if (!gl) return;
    const program = this.program = gl.createProgram();
    for (const [kind, code] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const s = gl.createShader(kind); gl.shaderSource(s, code); gl.compileShader(s); gl.attachShader(program, s); }
    gl.linkProgram(program); gl.useProgram(program); gl.enable(gl.DEPTH_TEST);
    this.where = (n) => (this['_' + n] ??= gl.getUniformLocation(program, n));
    new ResizeObserver(() => { this.resize(); this.wake(); }).observe(canvas);
    new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; this.wake(); }, { rootMargin: '80px' }).observe(canvas);
    addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse' || this.grip) return; this.to = [e.clientY / innerHeight - .5, e.clientX / innerWidth - .5]; }, { passive: true });
    canvas.addEventListener('pointerdown', (e) => { this.grip = e.clientX; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', (e) => { if (this.grip === undefined) return; this.push = (e.clientX - this.grip) * .012; this.spin += this.push; this.grip = e.clientX; this.wake(); });
    for (const end of ['pointerup', 'pointercancel']) canvas.addEventListener(end, () => { this.grip = undefined; });
    canvas.addEventListener('webglcontextlost', () => canvas.classList.remove('live'));
  }
  resize() {
    const k = Math.min(devicePixelRatio || 1, 2), w = Math.round(this.canvas.clientWidth * k), h = Math.round(this.canvas.clientHeight * k);
    if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; }
  }
  /** Swaps in new letters. The old ones spin away while the new ones spin in. */
  async show(items) {
    if (!this.gl) return;
    const mine = this.turn = (this.turn || 0) + 1, gl = this.gl;
    const ready = await Promise.all(items.map((i) => shape(i.name)));
    if (mine !== this.turn) return;
    const now = performance.now();
    this.items = items.map((item, i) => {
      const old = this.items[i], points = gl.createBuffer(), index = gl.createBuffer();
      if (old?.name === item.name) { gl.deleteBuffer(points); gl.deleteBuffer(index); return { ...old, ...item, tint: rgb(item.colour) }; }
      gl.bindBuffer(gl.ARRAY_BUFFER, points); gl.bufferData(gl.ARRAY_BUFFER, ready[i].points, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, index); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ready[i].index, gl.STATIC_DRAW);
      if (old) { gl.deleteBuffer(old.points); gl.deleteBuffer(old.index); }
      return { ...item, tint: rgb(item.colour), points, index, count: ready[i].index.length, born: now + i * 90 };
    });
    this.canvas.classList.add('live'); this.wake();
  }
  wake() { if (!this.frame && this.items.length) this.frame = requestAnimationFrame((t) => this.draw(t)); }
  draw(now) {
    this.frame = 0;
    const { gl, canvas } = this; if (!canvas.width || !canvas.height) return;
    const calm = still.matches, ease = 1 - .001 ** (Math.min(50, now - (this.last || now)) / 1000); this.last = now;
    for (const i of [0, 1]) this.lean[i] += (this.to[i] - this.lean[i]) * ease;
    if (this.grip === undefined) { this.push *= .95; this.spin += this.push; const rest = Math.round(this.spin / (2 * Math.PI)) * 2 * Math.PI; if (Math.abs(this.push) < .02) this.spin += (rest - this.spin) * ease * .6; }
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    // The camera always fits a 6 by 6 square, so letters keep their place on any canvas.
    const z = 13, f = z / 3, a = canvas.width / canvas.height, near = 1, far = 40, sx = a > 1 ? f / a : f, sy = a > 1 ? f : f * a;
    gl.uniformMatrix4fv(this.where('view'), false, [sx, 0, 0, 0, 0, sy, 0, 0, 0, 0, -(far + near) / (far - near), -1, 0, 0, z * (far + near) / (far - near) - 2 * far * near / (far - near), z]);
    gl.uniform3f(this.where('eye'), 0, 0, z); gl.uniform3f(this.where('rim'), .8, .88, 1);
    let busy = false;
    this.items.forEach((item, i) => {
      const age = calm ? 1 : Math.min(1, Math.max(0, (now - item.born) / 900)), out = 1 - (1 - age) ** 4, back = 1 + 2.2 * (age - 1) ** 3 + 1.2 * (age - 1) ** 2; busy ||= age < 1;
      const drift = calm ? 0 : now / 1000, x = item.tilt[0] + (calm ? 0 : this.lean[0] * .5 + Math.sin(drift * .9 + i * 2) * .05), y = item.tilt[1] + (calm ? 0 : this.lean[1] * .9 + Math.sin(drift * .7 + i * 1.7) * .09) + this.spin + (1 - out) * -4.2, w = item.tilt[2];
      const [cx, snx, cy, sny, cz, snz] = [Math.cos(x), Math.sin(x), Math.cos(y), Math.sin(y), Math.cos(w), Math.sin(w)];
      gl.uniformMatrix3fv(this.where('turn'), false, [cy * cz, snx * sny * cz + cx * snz, -cx * sny * cz + snx * snz, -cy * snz, -snx * sny * snz + cx * cz, cx * sny * snz + snx * cz, sny, -snx * cy, cx * cy]);
      gl.uniform3f(this.where('at'), item.at[0], item.at[1] + (calm ? 0 : Math.sin(drift * .8 + i * 2.4) * .06), item.at[2]);
      gl.uniform1f(this.where('size'), item.size * Math.max(.001, back)); gl.uniform3fv(this.where('tint'), item.tint);
      gl.bindBuffer(gl.ARRAY_BUFFER, item.points); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, item.index);
      for (const [name, size, from] of [['p', 3, 0], ['n', 3, 12], ['s', 1, 24]]) { const at = this['@' + name] ??= gl.getAttribLocation(this.program, name); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, size, gl.FLOAT, false, 28, from); }
      gl.drawElements(gl.TRIANGLES, item.count, gl.UNSIGNED_SHORT, 0);
    });
    if (this.visible && !document.hidden && (!calm || busy || this.grip !== undefined || Math.abs(this.push) > .001)) this.wake();
  }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) dispatchEvent(new Event('resize')); });
