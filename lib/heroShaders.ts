// The surface and its loose pieces share a grid in object space. One wave
// peels the physical finish off a CAD triangle and releases the matching bit.
const motes = 1480;
const laneCount = 18;
const laneLength = 512;
export const loose = motes + laneLength * laneCount;
// These points live outside the square used by the poster and film.
export const field = 7680;
const common = `#version 300 es
precision highp float;
uniform vec2 scale, origin;
uniform mat3 rotation;
uniform vec3 shift;
uniform float cycle, travel, scatter, cell, dark;
uniform int model, orbit;
const float PI = 3.14159265;
const float TAU = 6.28318531;

float hash(vec3 v) {
  v = fract(v * vec3(0.1031, 0.1030, 0.0973));
  v += dot(v, v.yxz + 33.33);
  return fract((v.x + v.y) * v.z);
}
mat2 spin(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, s, -s, c);
}
vec4 project(vec3 p) {
  return vec4(origin + (p.xy + shift.xy) * scale, -p.z * .24, 1.);
}
float detach(vec3 tile) {
  vec3 p = tile * cell;
  float ripple = sin(5.*p.y + 2.*p.x - p.z) * .046;
  float order = clamp(.50 - .46*p.x - .35*p.y + ripple +
    .15*(hash(tile)-.5) + .08*p.z, .015, .985);
  return smoothstep(.0, .35, scatter - .65 * order);
}
vec3 clay(float id) {
  if(id < .5) return vec3(.94,.957,.925);
  if(id < 1.5) return vec3(.098,.17,.177);
  if(id < 2.5) return vec3(.32,.81,.73);
  if(id < 3.5) return vec3(1.,.41,.155);
  if(id < 4.5) return vec3(.042,.104,.119);
  if(id < 5.5) return vec3(.036,.39,.29);
  if(id < 6.5) return vec3(1.,.67,.2);
  if(id < 7.5) return vec3(.248,.326,.325);
  if(id < 10.5) return vec3(.038,.073,.080);
  return vec3(.21,.46,.415);
}
`;

export const surfaceVertex =
  common +
  `
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec2 finish;
out vec3 objectP, objectN;
out vec2 material;
void main() {
  objectP = position;
  objectN = normal;
  material = finish;
  gl_Position = project(rotation * position);
}`;

export const surfaceFragment =
  common +
  `
in vec3 objectP, objectN;
in vec2 material;
uniform float blink;
out vec4 color;
void main() {
  vec3 g = objectP / cell;
  vec3 tile = floor(g + .5);
  float leave = detach(tile);
  if (leave > .027) discard;
  float id = material.x;
  vec3 n = normalize(objectN);
  vec3 q = g - tile;
  vec3 v = rotation * n;
  if (v.z < 0.) { v = -v; n = -n; }
  // Porcelain tiles and polished bevels, with uninterrupted optical surfaces.
  float shell = float(id < .5 || (id > 4.5 && id < 5.5) || id > 10.5);
  float polish = smoothstep(.04, .5, scatter);
  vec3 tangent = smoothstep(vec3(.025), vec3(.42), 1.-abs(n));
  vec3 edge = smoothstep(vec3(.36),vec3(.5),abs(q))*tangent;
  edge *= mix(shell*.47, 1., polish);
  float seam = max(edge.x, max(edge.y,edge.z));
  vec3 N = normalize(v + rotation*(sign(q)*edge*.56));
  float rough = id < .5 ? .5 : .22;
  vec3 L = normalize(vec3(-.4,.85,.55));
  vec3 R = reflect(vec3(0.,0.,-1.), N);
  float grazing = pow(clamp(1.-N.z,0.,1.),3.);
  float upper = max(dot(L,N),0.);
  vec3 base = clay(id);
  // Dark anodized fan surround, nickel silver connectors and gold pins.
  if (model==1) {
    if (id < .5) base=vec3(.69,.716,.70);
    if (id>1.5 && id<2.5) base=vec3(.265,.308,.316);
    if (id>4.5 && id<5.5) base=vec3(.068,.225,.183);
    if (id>10.5) base=vec3(.22,.29,.30);
  }
  if (model==2 && id>1.5 && id<2.5) base=vec3(.52,.83,.87);
  if (model==3 && abs(id-7.)<.5) base=mix(base,vec3(.67,.80,.84),dark);
  float grain = hash(tile);
  base *= 1. + (grain-.5)*(.044 + .13*polish)*shell;
  vec3 soft = mix(vec3(.275,.381,.428),vec3(.84,.899,.93),N.y*.5+.5);
  vec3 fill = soft + vec3(.43,.39,.31)*upper;
  vec3 c = base*fill*(material.y*.92+.065);
  // Two soft boxes, a narrow jade rim and a warm low bounce.
  float stripe = smoothstep(.69,.98,dot(R,normalize(vec3(.77,.52,-.23))));
  float key = pow(max(0., dot(R,normalize(vec3(-.4,.8,.34)))),18.);
  float metal = float(model==1);
  c += vec3(.77,.91,1.)*(stripe*.27+key*.28)*(1.1-rough);
  c += vec3(.029,.12,.14)*max(-N.y,0.)*float(id<.5);
  c += vec3(1.,.65,.39)*.135*pow(max(dot(N,normalize(vec3(.87,-.52,.03))),0.),4.);
  c += vec3(.42,.90,.79)*(.24+dark*.33)*grazing;
  c += vec3(.52,.69,.71)*metal*pow(max(dot(N,normalize(vec3(.25,.85,.45))),0.),9.)*.21;
  // Broad moving reflections in the camera lenses. The narrow glints are
  // locked to the studio, so they roll across the glass as the head turns.
  if (model==3 && abs(id-10.)<.5) {
    vec2 eye=vec2(abs(objectP.x)-.123,objectP.y-.074);
    eye.x*=sign(objectP.x);
    vec2 glint=eye-.042*vec2(-.65,.65)-.019*rotation[2].xy;
    c+=vec3(.23,.39,.41)*exp(-1080.*dot(glint,glint));
    c+=vec3(.90,.98,1.)*(1.-smoothstep(.005,.012,length(glint)));
    c+=vec3(.65,.82,.84)*(1.-smoothstep(.004,.007,length(glint+vec2(.023,.006))));
  }
  if (model==0 && id>.5 && objectP.y<-.31) {
    float shadow=smoothstep(.30,.47,abs(objectP.z));
    c*=mix(.73,1.,shadow);
  }
  if (model==1 && id<.5)
    c+=vec3(.15,.17,.18)*pow(.5+.5*sin(33.*objectP.y+4.*N.x),6.);
  // Roll off polished highlights instead of clipping the top of the shell.
  vec3 high = max(c-.78,vec3(0.));
  c = min(c,vec3(.78))+.22*(1.-exp(-high/.22));
  c *= 1.-.22*seam;
  if(model == 0 && abs(id-4.) < .1) {
    // LCD coordinates come from the measured front panel of the M5 CAD.
    vec2 uv = objectP.xy / (1.38/28.) - vec2(.118,3.48);
    if(length(max(abs(uv)-8.34,0.)) > 1.09) discard;
    float eye = length(vec2(abs(uv.x)-3.93,(uv.y-.9)/blink)) - .76;
    float mouth = length(vec2(max(abs(uv.x)-1.65,0.),uv.y+1.23))-.29;
    float d = min(eye,mouth);
    float reflected = smoothstep(1.,10.,uv.y-.63*uv.x);
    c = mix(vec3(.022,.061,.071),vec3(.105,.196,.21),reflected);
    c += vec3(.025,.038,.04)*exp(-abs(uv.y-.63*uv.x-3.)*.23);
    c += vec3(.14,.78,.56)*.28*exp(-max(0.,d)*1.37);
    c = mix(c, vec3(.77,1.,.875), 1.-smoothstep(-.055,.055,d));
  }
  c = mix(c, vec3(.31,1.,.715), .67*smoothstep(.001,.027,leave));
  color = vec4(c,1.);
}`;

// All devices use the same number of particles. Across a handoff, the route
// depends only on the particle index, transition number and continuous time.
export const particleVertex =
  common +
  `
layout(location=0) in vec4 site;
uniform float unit;
uniform int count;
out vec3 dye;
out vec3 shape;
out float alpha;

vec3 ribbon(float u, float core, float offset, float row) {
  float a = TAU*u + travel * 1.20;
  float r = .69 + offset * .042;
  vec3 p;
  if(orbit == 0) {
    // Trefoil, handoff between the desktop companion and the Jetson.
    float t = a + .25;
    p = vec3(sin(t)+2.*sin(2.*t),cos(t)-2.*cos(2.*t),-sin(3.*t)) * vec3(.276,.26,.36);
    p += vec3(cos(3.*a)*core, sin(2.*a)*row, offset)*.114;
    p.xy = spin(.2+travel*.85)*p.xy;
  } else if(orbit == 1) {
    // Twin helices wind around a common axis, fanning out before the legs form.
    float b = a*2. + (row>.0 ? PI : .0);
    p = vec3(1.73*(u-.5),sin(b)*.39,cos(b)*.43);
    p += vec3(offset,core,abs(row)-.5)*vec3(.07,.12,.15);
    p.xy = spin(.42+travel*.41)*p.xy;
  } else if(orbit == 2) {
    // A twisted band seen at a grazing angle.
    float b = a*1.5 + .5;
    float radius = r + core*.25*cos(b);
    p = vec3(cos(a)*radius, sin(a)*radius,core*.25*sin(b)+.095*row);
    p.yz = spin(.91)*p.yz;
    p.xy = spin(-.54+travel*.86)*p.xy;
  } else {
    // The three orbital paths echo the three faces of the ShipAtoms mark.
    float band = float(gl_VertexID % 3);
    p = vec3(cos(a)*r,sin(a)*r,core*.088);
    p.xz = spin(1.12)*p.xz;
    p.xy = spin(band*PI/3.+travel*.8)*p.xy;
    p += vec3(row,offset,core)*.046;
  }
  return p;
}
void main() {
  float id = float(gl_VertexID);
  vec3 rng = fract(vec3(id) * vec3(.754877666,.569840296,.438289));
  float w = hash(vec3(rng.xy,id*.000013));
  float a = hash(vec3(id*.0043,rng.zy));
  float b = hash(vec3(rng.z, id*.012, rng.x));
  vec3 sparks = mix(vec3(.01,.34,.27),vec3(.47,1.,.81),dark);
  vec3 tint = w<.085 ? vec3(1.,.465,.16) : (w<.34 ? vec3(.025,.76,.54) : sparks);
  vec3 p;
  float size;
  float angle = TAU * w;
  float soft = 0.;
  if (gl_VertexID < count) {
    float t = detach(site.xyz);
    if(t<.001) {
      gl_Position=vec4(2.,2.,0.,1.); gl_PointSize=1.; return;
    }
    float u = id/float(count);
    vec3 rest = rotation*(site.xyz*cell);
    vec3 knot = ribbon(u, w*2.-1., a*2.-1., b*2.-1.);
    float flight = smoothstep(.00,.83,t);
    float arc = sin(PI*flight);
    vec3 wind = vec3(cos(angle),sin(angle),sin(angle*3.+a*5.));
    vec3 plume = vec3(.53*rest.y+.24, -.58*rest.x+.21, .14);
    plume += wind*(.026+.32*pow(b,5.));
    p = mix(rest, knot, flight) + plume * arc;
    p.xy = spin(arc*(.31 + .15*b))*p.xy;
    float glitter = .5+.5*sin(w*43.+TAU*cycle*16.);
    vec3 crystal = mix(tint,vec3(.85,.99,.94),pow(glitter,4.)*.48);
    crystal = mix(crystal,vec3(.025,.195,.16),.46*(1.-dark)*smoothstep(-.42,.35,-knot.z));
    dye = mix(clay(site.w),crystal,smoothstep(.0,.46,t));
    angle = .4 + t*(angle + travel*1.7);
    size = unit * mix(cell*1.31, .004+.0155*a*a, smoothstep(.0,.62,t));
    alpha = mix(.99,.45+.52*b,smoothstep(.0,.74,t));
    soft = max(.0,p.z-.4)*t*.75;
  } else if (gl_VertexID >= count+${loose}) {
    // Sweep the entire viewport, even beyond the model's projection on a
    // wide monitor. The far bands converge behind the rotating hardware.
    float phase = TAU*cycle;
    float u = fract(rng.x+cycle*(1.+step(.5,rng.z)));
    float x = (u-.5)*2.2;
    float row = (rng.y-.5)*2.;
    float portrait = smoothstep(.7,1.7,scale.x/scale.y);
    float wave = 3.4*x + .46*sin(phase*2.);
    float rise = -.33*x + .12*sin(wave*1.7-phase) + .10*cos(wave+phase);
    float width = .102+.093*cos(wave+phase*2.);
    float y = rise + row*width + (w-.5)*.038;
    y += portrait*(.28+.12*sin(wave-phase));
    float crest = pow(.5+.5*cos(16.*u-phase*3.+row*.45),7.);
    float lens = pow(rng.z,15.);
    float spread = smoothstep(.73,1.,b);
    y += (a-.5)*1.9*spread;
    y += .115*sin(phase*4.+w*TAU)*spread;
    p = vec3(vec2(x,y)/scale, -1.55);
    float pixel = unit*inversesqrt(scale.x*scale.y);
    size = pixel*(.0025+.0021*a+.0016*crest + spread*(.008+.042*lens));
    alpha = (.21+.21*crest+.085*scatter)*(.48+.52*w);
    alpha *= 1.-.72*lens*spread;
    alpha *= mix(1.,.56,portrait);
    soft = spread*(.16+.84*lens);
    angle += phase;
    dye = mix(sparks,vec3(.035,.86,.65),.25+crest*.42);
    dye = mix(dye,tint,spread*.85);
  } else if (gl_VertexID >= count+${motes}) {
    // Filaments of fine metal filings travel around the same axis as the
    // large pieces. Each row has a distinct speed and a shared crest.
    float phase = TAU*cycle;
    float lane = floor((id - float(count) - ${motes}.) / ${laneLength}.);
    float u = fract(mod(id,${laneLength}.)/${laneLength}.+cycle*(1.+mod(lane,2.)));
    float l = lane/${laneCount - 1}.-.5;
    float x = (u-.53)*4.75;
    float wave = x*1.8 - sin(phase*2.)*.6;
    float y = .41*sin(wave) + .30*x + .22*cos(x*3.1+phase) - .07;
    y += l*(.33-.28*cos(wave*1.35+phase))+.15*l*l + (w-.5)*.027;
    p = vec3(x,y,-.63+.16*sin(4.*u+phase));
    float bead = smoothstep(.962,1.,cos(15.*u+lane*.1-phase*4.));
    size = unit*(.0025+.0023*a+.0027*bead);
    alpha = (.15+.31*bead+.18*scatter)*(.45+.55*b)*smoothstep(0.,.24,min(u,1.-u));
    dye = mix(sparks,vec3(.04,.91,.68),.54*bead+abs(l)*.52);
  } else {
    // A slow current of loose bits behind and in front of the subject.
    // It stays phase locked to the loop, including after a tab resumes.
    float phase = TAU*cycle;
    float theta = TAU*rng.y + phase*(w<.45 ? 1. : 2.);
    float r = 1.05+1.24*w*w+.12*sin(3.*theta+phase);
    vec3 trail = vec3(cos(theta)*r,.35*sin(theta)*r,sin(theta)*r*.78);
    trail.y += .16*cos(theta*2.+phase) + .42*(b-.5)*(.38+w);
    trail.xy = spin(.32+.13*sin(phase*2.))*trail.xy;
    p = trail;
    float lens = smoothstep(.63,1.35, abs(p.z));
    size = unit*(.003+.024*pow(a,8.)+.008*w);
    float attention = smoothstep(.34,.99,length(p.xy));
    alpha = (.18+.65*b)*attention*(.50+.50*a)*(1.-.67*lens);
    dye = mix(tint,vec3(.63,.86,.77),.38*w);
    angle += phase*2.;
    soft = lens*.95;
  }
  gl_Position = project(p);
  gl_PointSize = max(1.25,size*(1.+soft));
  shape = vec3(cos(angle),sin(angle),soft);
}`;

export const particleFragment = `#version 300 es
precision highp float;
in vec3 dye, shape;
in float alpha;
out vec4 color;
void main() {
  vec2 p = gl_PointCoord * 2. - 1.;
  p = mat2(shape.x,shape.y,-shape.y,shape.x)*p;
  float edge = length(max(abs(p)-.48,0.))-.20;
  float softness = .085+.55*shape.z;
  float visibility = alpha*(1.-smoothstep(-softness,softness,edge));
  if (visibility < .018) discard;
  float bevel = smoothstep(.42,.7,max(abs(p.x),abs(p.y)));
  float light = dot(p,vec2(-.5,-.7));
  color = vec4(dye*(.97+.26*light*bevel)+max(.0,light)*.16*bevel,visibility);
}`;
