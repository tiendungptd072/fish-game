import * as T from 'three'

const surfaceNoise = `
      float hash(vec2 p){
        vec3 v=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
        v += dot(v,v.yzx+33.33);
        return fract((v.x+v.y)*v.z);
      }
      float noise(vec2 p) {
        vec2 i=floor(p), f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),
                   mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.)),f.x),f.y);
      }
`

export function makeSky() {
  return new T.Mesh(
    new T.SphereGeometry(180, 32, 20),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      vertexShader: `
      varying vec3 ray;
      void main(){
        ray = position-cameraPosition;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
      fragmentShader: `
      varying vec3 ray;
      ${surfaceNoise}
      void main(){
        vec3 d = normalize(ray);
        vec3 color = mix(vec3(1.,.86,.63),vec3(.16,.54,.84),smoothstep(-.03,.34,d.y));
        vec2 sky=d.xz*2.6/max(.09,d.y+.12);
        float cloud=.56*noise(sky)+.26*noise(sky*2.16)+.12*noise(sky*4.7)+.06*noise(sky*9.5);
        color=mix(color,vec3(1.,.96,.85),smoothstep(.49,.73,cloud)*smoothstep(.015,.17,d.y)*.84);
        float light = max(0.,dot(d, normalize(vec3(-.85,.34,-.66))));
        color += vec3(1.,.65,.24)*(pow(light,26.)*.46 + pow(light,300.)*.81 + smoothstep(.99943,.99958,light)*1.7);
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`,
    }),
  )
}

export function makeWater(reflection: T.Texture) {
  const uniforms = {
    lakeMirror: { value: reflection },
    clock: { value: 0 },
    viewport: { value: new T.Vector2() },
    hit: { value: new T.Vector2() },
    splash: { value: -1 },
    wake: { value: new T.Vector2() },
    strength: { value: 1 },
  }
  const geometry = new T.PlaneGeometry(90, 90, 170, 170).rotateX(-Math.PI / 2)
  const material = new T.ShaderMaterial({
    uniforms,
    vertexShader: `
      varying vec3 world;
      uniform float clock, strength;
      void main(){
        world = position;
        world.y += strength*(.014*sin(position.x*2.7+position.z*3.8-clock*1.7)
                            +.011*cos(position.z*4.6-position.x*1.6+clock*1.9));
        gl_Position = projectionMatrix * viewMatrix * vec4(world,1.);
      }`,
    fragmentShader: `
      varying vec3 world;
      uniform sampler2D lakeMirror;
      uniform vec2 viewport, hit, wake;
      uniform float clock, splash, strength;
      ${surfaceNoise}
      void main(){
        vec3 eye = normalize(cameraPosition-world);
        float distanceM=length(world.xz-cameraPosition.xz);
        vec2 uv=gl_FragCoord.xy/viewport;
        vec2 p=world.xz;
        float t=clock;
        float swell=noise(p*vec2(.64,1.6)+vec2(-.27,.51)*t);
        float chop=noise(p*vec2(1.9,5.5)+vec2(.46,-1.1)*t+swell*2.);
        float detail=noise(p*vec2(4.5,13.)+vec2(-1.,1.63)*t+chop*1.9);
        vec2 slope=vec2(swell+.36*detail-.68,chop+.35*detail-.675);
        float r=length(p-hit);
        float rings=0.;
        if(splash>=0.){
          float wave=r-2.4*splash;
          rings=sin(wave*19.)*smoothstep(-1.,-.12,wave)*(1.-smoothstep(-.1,.12,wave))*
            (1.-smoothstep(.18,1.55,splash));
          slope += rings*.31;
        }
        float nearWater=1.-smoothstep(4.,36.,distanceM);
        vec2 offset=(.006+.028*nearWater)*slope*vec2(.75,1.6);
        vec3 mirror=texture2D(lakeMirror,vec2(uv.x,1.-uv.y)+offset).rgb;
        vec3 deep=mix(vec3(.025,.35,.335),vec3(.009,.13,.15),nearWater);
        deep+=vec3(.009,.036,.032)*(swell+.34*chop);
        float fresnel=pow(1.-max(eye.y,0.),3.);
        deep+=vec3(.025,.084,.046)*smoothstep(16.,26.,length(p));
        // Grazing reflections give way to green water and the shade of the pier.
        float bank = smoothstep(21.5,26.6,length(p));
        vec3 color=mix(deep,mirror,.085+.58*fresnel);
        color *= 1.-.42*bank;
        float glare = smoothstep(.36,1.9,r);
        vec3 normal=normalize(vec3(.26*slope.x,1.,.38*slope.y));
        vec3 reflected=reflect(-eye,normal);
        float sun=max(dot(reflected,normalize(vec3(-.85,.34,-.66))),0.);
        color+=vec3(1.,.79,.45)*(pow(sun,44.)*.22+pow(sun,560.)*2.)*glare;
        float shine = smoothstep(.72,.84,detail*.35+chop*.46+swell*.19);
        color+=vec3(.24,.34,.30)*shine*(.19+.28*nearWater)*glare;
        vec2 glint=vec2(length(cameraPosition.xz-p),dot(p,normalize(eye.zx*vec2(-1.,1.))));
        float glimmer=smoothstep(.81,.94,noise(vec2(glint.x*4.,glint.y*.66)+t*.36+swell));
        color+=vec3(.56,.62,.54)*glare*glimmer*nearWater*smoothstep(.32,.83,detail);
        color+=vec3(.7,.92,.88)*max(0.,rings)*.86;
        if(dot(wake,wake)>.01){
          vec2 axis=normalize(wake);
          vec2 d=p-hit;
          float along=dot(axis,d), across=abs(dot(vec2(axis.y,-axis.x),d));
          float wakeSize=length(wake);
          float trail=across-.36*along-.15+.13*(chop-.5);
          float foam=(1.-smoothstep(.01,.095,abs(trail)))*smoothstep(-.14,.23,along)
            *(1.-smoothstep(.28,wakeSize,along));
          float ripple=fract(r*1.5-t*wakeSize+.06*chop);
          float rim=(1.-smoothstep(.018,.068,abs(ripple-.46)))*(1.-smoothstep(.21,1.2,r));
          color*=1.-.44*(1.-smoothstep(.14,.64,r));
          color+=vec3(.48,.82,.87)*(.55*rim+foam)*(.52+chop);
        }
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`,
  })
  return new T.Mesh(geometry, material)
}
