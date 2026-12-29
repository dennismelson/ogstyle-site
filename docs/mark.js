// The OGSTYLE mark as solid metal, drawn live (WebGL 1, no library).
// Signed-distance shapes from the brand mark: pearl O, gold G, two stars, and
// the brush and scissors inside the O. Exposes window.OGMark(canvas) -> scene.
(function () {
  'use strict';

  var VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var FRAG = [
    'precision highp float;',
    'uniform vec2 uRes,uCentre;',
    'uniform float uFocal,uTime,uTools,uSnip,uLight,uFade,uFine;',
    'uniform vec3 uCam;',
    'uniform vec2 uTurn;',
    'float gMat;',
    'mat2 rot(float a){float s=sin(a),c=cos(a);return mat2(c,-s,s,c);}',
    'float cap(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))-r;}',
    'float tor(vec3 p,float R,float r){return length(vec2(length(p.xy)-R,p.z))-r;}',
    // A cut-gem star: one facet, folded eight ways and front to back.
    'float gem(vec3 p,float r){p=abs(p);if(p.y>p.x)p.xy=p.yx;float k=r*.17,h=r*.3;',
    ' vec3 n=normalize(vec3(k*h,(r-k)*h,r*k));return dot(p-vec3(r,0.,0.),n);}',
    'float opts(float d,float n,float m){if(n<d){gMat=m;return n;}return d;}',
    'float tools(vec3 p){float s=max(uTools,.001);p/=s;float d=1e3;',
    // brush
    ' vec3 b=p;b.xy=rot(.663)*b.xy;b.z+=.09;',
    ' float h=clamp((-b.y-.065)/.77,0.,1.);',
    ' d=opts(d,cap(b,vec3(0.,-.07,0.),vec3(0.,-.8,0.),mix(.088,.056,h))*.9,1.);',
    ' vec2 f=vec2(length(b.xz)-.108,abs(b.y-.14)-.2);d=opts(d,min(max(f.x,f.y),0.)+length(max(f,0.))-.012,2.);',
    ' vec3 e=b-vec3(0.,.64,0.);vec3 er=vec3(.185,.34,.16);float k0=length(e/er),k1=length(e/(er*er));',
    ' d=opts(d,k0*(k0-1.)/max(k1,.001),3.);',
    // scissors
    ' vec3 c=p;c.xy=rot(2.478)*c.xy;c.z-=.1;c.y-=.178;',
    ' for(int i=0;i<2;i++){float g=i==0?1.:-1.;vec3 q=c;q.xy=rot(g*uSnip)*q.xy;q.z-=g*.022;',
    '  vec3 a0=vec3(-g*.106,-.614,0.),a1=vec3(g*.17,.622,0.);vec3 u=q;u.z*=2.6;',
    '  vec3 dd=a1-a0,pp=u-a0;float t=clamp(dot(pp,dd)/dot(dd,dd),0.,1.);',
    '  d=opts(d,(length(pp-dd*t)-mix(.066,.016,t))*.38,2.);',
    '  d=opts(d,tor(q-vec3(-g*.211,-.772,0.),.165,.046),2.);}',
    ' d=opts(d,length(c*vec3(1.,1.,.8))-.066,2.);',
    ' return d*s;}',
    'float map(vec3 p){float d=1e3;gMat=0.;',
    ' vec3 o=p-vec3(-1.025,-.15,0.);',
    ' d=opts(d,tor(o,1.1,.128),1.);',
    ' if(uTools>.02){float l=length(o);if(l<1.3){float k=tools(o),q=gMat;gMat=1.;d=opts(d,k,q);}else d=min(d,l-1.2);}',
    ' vec3 g=p-vec3(1.025,-.15,0.);',
    ' float G=(g.y>0.&&g.y<g.x*.839)?length(g-vec3(.575,.482,0.))-.128:tor(g,.75,.128);',
    ' G=min(G,cap(g,vec3(.75,0.,0.),vec3(.25,0.,0.),.128));d=opts(d,G,2.);',
    ' vec3 s=p-vec3(1.675,1.425,0.);s.xz=rot(uTime*.7)*s.xz;d=opts(d,gem(s,.4)*.8,4.);',
    ' s=p-vec3(1.175,1.925,0.);s.xz=rot(-uTime*.9)*s.xz;d=opts(d,gem(s,.2)*.8,5.);',
    ' return d;}',
    'vec3 nor(vec3 p){vec2 e=vec2(.0016,-.0016);return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));}',
    'float bar(float x,float c,float w,float s){return smoothstep(w+s,w,abs(x-c));}',
    // A dark studio: one tall key panel, a warm strip, a cool rim, one light crossing.
    'vec3 studio(vec3 r){',
    ' vec3 c=mix(vec3(.018,.020,.024),vec3(.085,.088,.095),smoothstep(-.4,1.,r.y));',
    ' c+=vec3(1.,.98,.94)*2.1*bar(r.x,-.42,.13,.10)*bar(r.y,.35,.42,.16)*step(-.2,r.z);',
    ' c+=vec3(1.,.80,.50)*1.5*bar(r.y,.86,.05,.07);',
    ' c+=vec3(.55,.68,.85)*.85*bar(r.x,.80,.07,.12)*bar(r.y,-.05,.5,.3);',
    ' c+=vec3(1.,.72,.36)*.32*bar(r.y,-.62,.10,.22);',
    ' float sw=uLight;c+=vec3(1.,.95,.84)*2.4*bar(r.x+r.y*.45,sw,.045,.09)*step(-.1,r.z);',
    ' return c;}',
    // March in the mark\'s own space. Returns premultiplied colour and coverage.
    'vec4 mark(vec3 ro,vec3 rd,mat3 M,int far){',
    ' vec3 o=ro*M,d=rd*M;',
    ' float b=dot(o-vec3(-.1,.3,0.),d),c=dot(o-vec3(-.1,.3,0.),o-vec3(-.1,.3,0.))-6.6,h=b*b-c;',
    ' if(h<0.)return vec4(0.);h=sqrt(h);float t=max(-b-h,.02),tm=-b+h;if(tm<0.)return vec4(0.);',
    ' float m,near=1e3,tn=t;bool hit=false;',
    ' for(int i=0;i<150;i++){if(far==1&&i>38)break;vec3 p=o+d*t;float r=map(p);if(r/t<near){near=r/t;tn=t;}',
    '  if(r<.0003*t){hit=true;break;}t+=r*.94;if(t>tm)break;}',
    ' float px=1.4/uFocal;',
    ' if(!hit&&near>px)return vec4(0.);',
    ' vec3 p=o+d*(hit?t:tn);map(p);m=gMat;if(m<.5)return vec4(0.);',
    ' vec3 nO=nor(p);nO=normalize(nO-d*max(dot(nO,d)+.02,0.));vec3 n=M*nO;vec3 r=reflect(rd,n);',
    ' float fr=pow(clamp(1.+dot(rd,n),0.,1.),4.);if(m>3.5)fr*=.12;',
    ' float ao=far==1?1.:clamp(.35+.65*map(p+nO*.16)/.16,0.,1.);map(p);',
    ' vec3 L=normalize(vec3(-.5,.75,.65));float df=clamp(dot(n,L)*.5+.5,0.,1.);df*=df;',
    ' vec3 e=studio(r),col;',
    ' if(m<1.5)col=vec3(.80,.815,.83)*(.10+.62*df)*ao+e*(.24+.7*fr);',            // pearl
    ' else if(m<2.5||(m>3.5&&m<4.5))col=vec3(1.,.70,.30)*(e*1.05+.07+.20*df)*mix(.55,1.,ao)+e*fr*.5;', // gold
    ' else if(m<3.5){float a=p.x*70.+p.y*30.;col=vec3(.78,.47,.39)*(.12+.72*df)*(.93+.07*sin(a*2.))*ao+e*.05+fr*vec3(.4,.24,.2);}', // bristles
    ' else col=vec3(.92,.93,.95)*(.12+.5*df)+e*.7;',
    ' float cov=hit?1.:clamp(1.-near/px,0.,1.);',
    ' return vec4(col*cov,cov);}',
    'float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
    'void main(){',
    ' vec2 uv=(gl_FragCoord.xy-uCentre)/uFocal;',
    ' vec3 ro=uCam,rd=normalize(vec3(uv,-1.));',
    ' mat2 y=rot(uTurn.x),x=rot(uTurn.y);',
    ' mat3 Y=mat3(y[0].x,0.,y[0].y,0.,1.,0.,y[1].x,0.,y[1].y);',
    ' mat3 X=mat3(1.,0.,0.,0.,x[0].x,x[0].y,0.,x[1].x,x[1].y);',
    ' mat3 M=Y*X;',
    ' vec4 c=mark(ro,rd,M,0);',
    // black lacquer floor: a dim, fading reflection
    ' if(uFine>.5&&c.a<1.&&rd.y<-.01){float t=(-1.52-ro.y)/rd.y;vec3 q=ro+rd*t;',
    '  if(t>0.&&q.z>-3.&&q.z<2.4){vec3 r=rd;r.y=-r.y;r.x+=(hash(floor(q.xz*220.))-.5)*.012;',
    '   vec4 k=mark(q,normalize(r),M,1);float f=.30*smoothstep(2.4,.2,abs(q.z));c.rgb+=(1.-c.a)*k.rgb*f;c.a=max(c.a,k.a*f);}}',
    ' vec3 col=c.rgb;col=col/(1.+col*.32);col=pow(max(col,0.),vec3(.4545*1.06));',
    ' if(c.a<.01){',                                                                  // gold dust
    '  for(int i=0;i<2;i++){float s=i==0?9.:16.;vec2 g=gl_FragCoord.xy/uRes.y*s;g.y-=uTime*(i==0?.07:.11);vec2 id=floor(g);',
    '   float h=hash(id+float(i)*7.);if(h>.80){vec2 o=vec2(hash(id+3.),hash(id+9.))*.7+.15;float d=length(fract(g)-o);',
    '    float a=smoothstep(.034,.0,d)*(.25+.55*sin(uTime*.8+h*60.)*.5+.2);col+=vec3(.94,.77,.47)*max(a,0.);c.a=max(c.a,max(a,0.));}}}',
    ' gl_FragColor=vec4(col*uFade,c.a*uFade);}'
  ].join('\n');

  window.OGMark = function (canvas, opts) {
    opts = opts || {};
    var gl = canvas.getContext('webgl', {
      alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'low-power',
      preserveDrawingBuffer: !!opts.keep, failIfMajorPerformanceCaveat: !opts.keep
    });
    if (!gl) return null;
    var sh = function (type, src) {
      var s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        if (window.console) console.warn('OGMark', gl.getShaderInfoLog(s));
        return null;
      }
      return s;
    };
    var v = sh(gl.VERTEX_SHADER, VERT), f = sh(gl.FRAGMENT_SHADER, FRAG);
    if (!v || !f) return null;
    var prog = gl.createProgram();
    gl.attachShader(prog, v);
    gl.attachShader(prog, f);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var u = {};
    ['uRes', 'uCentre', 'uFocal', 'uTime', 'uTools', 'uSnip', 'uLight', 'uFade', 'uFine', 'uCam', 'uTurn']
      .forEach(function (n) { u[n] = gl.getUniformLocation(prog, n); });

    var fine = window.matchMedia('(min-width: 900px) and (pointer: fine)').matches;
    var ratio = Math.min(window.devicePixelRatio || 1, opts.sharp || fine ? 2 : 1.5), least = opts.sharp || fine ? 1.1 : 0.9;
    var slow = 0, last = 0, w = 0, h = 0;

    var size = function () {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.max(1, Math.round(w * ratio));
      canvas.height = Math.max(1, Math.round(h * ratio));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    size();

    return {
      size: size,
      width: function () { return w; },
      height: function () { return h; },
      // s: time, x, y (centre in CSS px from the top left), focal (CSS px), cam [x,y,z],
      //    turn [yaw,pitch], tools 0..1, snip, light, fade
      draw: function (s) {
        // Too slow on this phone: draw fewer pixels, then drop the floor.
        var now = performance.now();
        if (last && now - last < 200) {
          slow = slow * 0.92 + (now - last) * 0.08;
          if (slow > 27 && ratio > least) { ratio *= 0.82; fine = fine && ratio > 0.95; slow = 16; size(); }
        }
        last = now;
        gl.uniform2f(u.uRes, canvas.width, canvas.height);
        gl.uniform2f(u.uCentre, s.x * ratio, (h - s.y) * ratio);
        gl.uniform1f(u.uFocal, s.focal * ratio);
        gl.uniform1f(u.uTime, s.time);
        gl.uniform1f(u.uTools, s.tools);
        gl.uniform1f(u.uSnip, s.snip);
        gl.uniform1f(u.uLight, s.light);
        gl.uniform1f(u.uFade, s.fade);
        gl.uniform1f(u.uFine, fine ? 1 : 0);
        gl.uniform3f(u.uCam, s.cam[0], s.cam[1], s.cam[2]);
        gl.uniform2f(u.uTurn, s.turn[0], s.turn[1]);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    };
  };
})();
