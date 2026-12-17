import { count, portraitSurface, sculpture } from './sculptures.ts'

const vertex = `#version 300 es
precision highp float;
in vec4 source;
in vec4 target;
uniform bool skin, daylight;
out vec3 normal;
out vec3 model;
uniform vec2 scale;
uniform vec3 hue;
uniform float head, sound;
uniform float zoom, time, yaw, pitch, progress;
out vec3 color;
float rand(float n) {return fract(sin(n*38.824)*14942.7383);}
void main(){
  mat2 turn=mat2(cos(yaw),sin(yaw),-sin(yaw),cos(yaw));
  mat2 tilt=mat2(cos(pitch),sin(pitch),-sin(pitch),cos(pitch));
  if(skin){
    model=source.xyz;
    normal=target.xyz;
    vec3 v=model;
    normal.xz=turn*normal.xz;
    normal.yz=tilt*normal.yz;
    v.xz=turn*v.xz;
    v.yz=tilt*v.yz;
    gl_Position=vec4(v.xy*scale/(1.-v.z*.011), -v.z*.02, 1.);
    return;
  }
  float id=float(gl_VertexID);
  float a=rand(id), b=rand(id+131.), c=rand(id+324.);
  float t=smoothstep(0.,1.,progress*1.42-.42*a);
  vec4 p=mix(source,target,t);
  vec3 v=p.xyz;
  float scatter=sin(t*3.14159);
  v+=vec3((a-.5)*12.,(b-.5)*10.,(c-.5)*11.)*scatter;
  float flow=head*(1.-smoothstep(-12.,1.,v.z));
  float dust=pow(rand(id+13.),23.);
  v+=dust*(1.-head*.75*smoothstep(2.,6.,v.z))*vec3(4.*(c-.5),6.*(b-.5),10.*(a-.5));
  v.y+=flow*(sin(time*.75+v.z*.35+v.y*.42)*.88+sin(time*.32+v.x*.52)*.6);
  v.x+=flow*cos(time*.5+v.z*.25+v.y*.24)*1.3;
  v.y+=sound*(.13*v.y*sin(time*2.2-v.x*.64+v.z*.32)+.19*sin(v.x*.86-time*2.4));
  v.xz=turn*v.xz;
  v.yz=tilt*v.yz;
  float k=1./(1.-v.z*.011);
  gl_Position=vec4(v.xy*scale*k,-(v.z+.16)*.02,1.);
  float sparkle=pow(a,12.);
  gl_PointSize=zoom*k*(.9+sparkle*2.18+b*.48);
  float intensity=p.w*(.72+b*.74)*(.86+.14*sin(3.*time+25.*c));
  vec3 amber=hue;
  vec3 ivory=mix(vec3(.94,1.,1.),vec3(1.,.9,.82),head);
  color=mix(amber,ivory,smoothstep(.18,.98,c*.48+.62*p.w-flow*.65));
  color=mix(color,vec3(1.,.93,.84),sparkle*.65);
  if(daylight) color*=1.-.21*head;
  color*=intensity*(1.-scatter*.65);
}`

const fragment = `#version 300 es
precision highp float;
in vec3 color;
in vec3 normal;
in vec3 model;
uniform bool skin, daylight;
uniform float head,time;
out vec4 pixel;
void main(){
  if(skin){
    float fade=smoothstep(.4,1.,head)*smoothstep(-1.5,6.,model.z);
    if(fade<.03) discard;
    vec3 n=normalize(normal);
    float key=max(0.,dot(n,normalize(vec3(-.72,.72,.32))));
    float rim=pow(1.-max(0.,n.z),3.);
    float gloss=pow(max(0.,dot(n,normalize(vec3(-.43,.54,.76)))),16.);
    float contour=.5+.5*sin(model.y*28.+model.z*5.);
    vec3 copper=vec3(1.,.41,.16);
    vec3 gold=vec3(1.,.78,.57);
    vec3 light=copper*(.045+key*.39+rim*.53)+gold*(gloss*.31+key*key*.24);
    light*=.69+.31*contour;
    vec2 eye=vec2(abs(model.x)-3.14,model.y-2.625);
    float lid=length(eye/vec2(1.24,.354));
    if(model.z>4.){
      float iris=length(eye-vec2(-.12,.075));
      vec3 pupil=copper*(.03+1.7*exp(-abs(iris-.32)*14.))+gold*.16*smoothstep(.42,.53,iris);
      pupil+=gold*1.6*(1.-smoothstep(.02,.088,length(eye-vec2(-.225,.16))));
      light=mix(pupil,light,smoothstep(.79,.97,lid));
      light+=gold*.18*exp(-abs(lid-1.)*16.);
      float brow=abs(eye.y-1.02+.135*eye.x*eye.x);
      light*=1.-.78*(1.-smoothstep(.04,.25,brow))*(1.-smoothstep(1.15,1.82,abs(eye.x)));
      light*=1.-.92*(1.-smoothstep(.03,.2,abs(model.y+4.22)))*(1.-smoothstep(1.6,2.32,abs(model.x)));
    }
    // Fine bands follow the facial surface and break up at the temple.
    float temple=smoothstep(3.8,7.5,abs(model.x));
    float radial=length(vec2(model.z-2.3,model.y-2.3));
    float arc=pow(.5+.5*cos(radial*7.),14.);
    light+=copper*temple*arc*(.05+.17*pow(.5+.5*sin(radial*2.-time*1.65),3.));
    // Light mode composites the particles like ink on paper. Decrease ink
    // density at the highlights to keep the lighting direction consistent.
    if(daylight){
      float luma=dot(light,vec3(.49,.41,.10));
      light=mix(vec3(.85,.72,.61),vec3(.14,.035,.01),smoothstep(0.,.45,luma));
    }
    pixel=vec4(light*fade,1.);
    return;
  }
  float d=length(gl_PointCoord-.5);
  pixel=vec4(color*(1.-smoothstep(.19,.5,d)),1.);
}`

export function createRenderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2',{alpha:false, antialias:false})
  if (!gl) return null
  const program = gl.createProgram()!
  for (const [type, source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader,source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(String(gl.getShaderInfoLog(shader)))
    gl.attachShader(program,shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(String(gl.getProgramInfoLog(program)))
  gl.useProgram(program)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE,gl.ONE)
  const buffers = new Map<number, WebGLBuffer>()
  const uniform = (name:string)=>gl.getUniformLocation(program,name)
  const hues = [[1,.25,.05],[.03,.86,.63],[.07,.4,1],[.52,.17,1]]
  const params = ['time','yaw','pitch','progress','zoom','scale','hue','head'].map(uniform)
  const sound = uniform('sound')
  const skin = uniform('skin')
  const daylight = uniform('daylight')
  let face: { buffer: WebGLBuffer; elements: WebGLBuffer; size: number } | undefined
  const sourceId = gl.getAttribLocation(program,'source')
  const targetId = gl.getAttribLocation(program,'target')
  function load(id: number, scene: number) {
    if (!gl) return
    if (!buffers.has(scene)) {
      const buf = gl.createBuffer()!
      buffers.set(scene,buf)
      gl.bindBuffer(gl.ARRAY_BUFFER,buf)
      gl.bufferData(gl.ARRAY_BUFFER,sculpture(scene),gl.STATIC_DRAW)
    } else gl.bindBuffer(gl.ARRAY_BUFFER,buffers.get(scene)!)
    gl.enableVertexAttribArray(id)
    gl.vertexAttribPointer(id,4,gl.FLOAT,false,0,0)
  }
  return {
    draw(from:number, to:number, progress:number, time:number, yaw:number, pitch:number) {
      const { width:w, height:h } = canvas
      gl.viewport(0,0,w,h)
      gl.depthMask(true)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      gl.uniform1i(daylight,document.documentElement.dataset.theme === 'light' ? 1 : 0)
      gl.uniform1f(params[0],time)
      gl.uniform1f(params[1],yaw)
      gl.uniform1f(params[2],pitch)
      gl.uniform1f(params[3],progress)
      const unit = Math.min(w/35,h/27)
      gl.uniform1f(params[4],unit/24)
      gl.uniform2f(params[5],unit*2/w,unit*2/h)
      gl.uniform3fv(params[6], hues[to].map((n,i)=>n*progress+hues[from][i]*(1-progress)))
      const opacity = (from === 0 ? 1-progress : 0)+(to === 0 ? progress : 0)
      gl.uniform1f(params[7], opacity)
      gl.uniform1f(sound, (from === 3 ? 1-progress : 0) + (to === 3 ? progress : 0))
      if (opacity > .4) {
        if (!face) {
          const {data, indices} = portraitSurface()
          face = {buffer: gl.createBuffer()!, elements: gl.createBuffer()!, size: indices.length}
          gl.bindBuffer(gl.ARRAY_BUFFER, face.buffer)
          gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW)
          gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,face.elements)
          gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW)
        }
        gl.disable(gl.BLEND)
        gl.enable(gl.DEPTH_TEST)
        gl.uniform1i(skin,1)
        gl.bindBuffer(gl.ARRAY_BUFFER,face.buffer)
        gl.enableVertexAttribArray(sourceId)
        gl.enableVertexAttribArray(targetId)
        gl.vertexAttribPointer(sourceId,3,gl.FLOAT,false,24,0)
        gl.vertexAttribPointer(targetId,3,gl.FLOAT,false,24,12)
        gl.drawElements(gl.TRIANGLES,face.size,gl.UNSIGNED_SHORT,0)
        gl.enable(gl.BLEND)
        gl.depthMask(false)
      }
      gl.uniform1i(skin,0)
      load(sourceId,from)
      load(targetId,to)
      gl.drawArrays(gl.POINTS,0,count)
      gl.disable(gl.DEPTH_TEST)
    },
    dispose() {
      for (const buffer of buffers.values()) gl.deleteBuffer(buffer)
      if (face) { gl.deleteBuffer(face.buffer); gl.deleteBuffer(face.elements) }
      gl.deleteProgram(program)
    }
  }
}
