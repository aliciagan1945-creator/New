import * as THREE from "three";

// Flat colours, hard two-tone light, 45-degree ink lines in the shadows, and black outlines
// that keep the same thickness on screen at any distance. See STYLE_GUIDE.md, parts 2 to 4.
export const INK = "#1a1214";

export type ToonOptions = {
  hatch?: number; // 0 = plain shadow, 1 = full comic lines
  shade?: number; // brightness of the shadow (linear light)
  side?: THREE.Side;
};

export const toon = (color: THREE.ColorRepresentation, { hatch = 1, shade = 0.36, side = THREE.FrontSide }: ToonOptions = {}) => {
  const mat = new THREE.MeshLambertMaterial({ color, side });
  mat.onBeforeCompile = (s) => {
    s.uniforms.uHatch = { value: hatch };
    s.uniforms.uShade = { value: shade };
    s.uniforms.uInk = { value: new THREE.Color(INK) };
    s.fragmentShader =
      "uniform float uHatch;\nuniform float uShade;\nuniform vec3 uInk;\n" +
      s.fragmentShader.replace(
        "#include <opaque_fragment>",
        /* glsl */ `
        vec3 dd = reflectedLight.directDiffuse;
        float base = max(max(diffuseColor.r, diffuseColor.g), max(diffuseColor.b, 0.001));
        float lit = max(dd.r, max(dd.g, dd.b)) / base;
        float edge = clamp(fwidth(lit), 0.01, 0.2);
        float L = smoothstep(0.24 - edge, 0.24 + edge, lit);
        float deep = 1.0 - clamp(lit / 0.24, 0.0, 1.0);
        float pitch = 8.0;
        float wave = abs(fract((gl_FragCoord.x + gl_FragCoord.y) / (pitch * 1.41421)) - 0.5) * 2.0;
        float w = mix(0.22, 0.46, deep) * uHatch;
        float line = uHatch > 0.0 ? 1.0 - smoothstep(w - 0.13, w + 0.13, wave) : 0.0;
        vec3 dark = diffuseColor.rgb * uShade * vec3(0.96, 0.94, 1.06);
        outgoingLight = mix(mix(dark, uInk, line), diffuseColor.rgb, L);
        #include <opaque_fragment>`,
      );
  };
  mat.customProgramCacheKey = () => "toon";
  return mat;
};

// "push" moves the outline towards the camera, so parts that sit inside a body still get a full line.
const outlineMaterial = (px: number, color: string, push: number) =>
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: { uPx: { value: px }, uPush: { value: push }, uRes: { value: new THREE.Vector2(1080, 1920) }, uColor: { value: new THREE.Color(color) } },
    vertexShader: /* glsl */ `
      uniform float uPx; uniform float uPush; uniform vec2 uRes;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        mv.xyz *= 1.0 - uPush / length(mv.xyz);
        vec4 p = projectionMatrix * mv;
        vec2 d = (projectionMatrix * vec4(normalize(normalMatrix * normal), 0.0)).xy * uRes;
        p.xy += normalize(d + 1e-6) * uPx * 2.0 / uRes * p.w;
        gl_Position = p;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      void main() { gl_FragColor = vec4(uColor, 1.0); #include <colorspace_fragment>
      }`.replace("vec4(uColor, 1.0); #include", "vec4(uColor, 1.0);\n#include"),
  });

export type PartOptions = ToonOptions & { line?: number; lineColor?: string; push?: number; cast?: boolean; receive?: boolean };

// One solid piece: coloured mesh plus its ink outline.
export const part = (geo: THREE.BufferGeometry, color: THREE.ColorRepresentation, o: PartOptions = {}) => {
  const mesh = new THREE.Mesh(geo, toon(color, o));
  mesh.castShadow = o.cast ?? true;
  mesh.receiveShadow = o.receive ?? true;
  const px = o.line ?? 6;
  if (px > 0) {
    const mat = outlineMaterial(px, o.lineColor ?? INK, o.push ?? 0);
    const hull = new THREE.Mesh(geo, mat);
    hull.onBeforeRender = (r) => {
      r.getDrawingBufferSize(mat.uniforms.uRes.value);
      mat.uniformsNeedUpdate = true;
    };
    mesh.add(hull);
  }
  return mesh;
};

// Pure ink: drawn lines on faces and clothes. No light, no outline.
export const inkMesh = (geo: THREE.BufferGeometry, color: string = INK) =>
  new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));

export const sun = (target = new THREE.Vector3(0, 2, 0), size = 5) => {
  const l = new THREE.DirectionalLight("#ffffff", Math.PI);
  l.position.copy(target).add(new THREE.Vector3(4.2, 5.2, 7.5));
  l.target.position.copy(target);
  l.castShadow = true;
  l.shadow.mapSize.set(4096, 4096);
  l.shadow.normalBias = 0.03;
  l.shadow.bias = -0.0004;
  Object.assign(l.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 0.5, far: 30 });
  const g = new THREE.Group();
  g.add(l, l.target);
  return g;
};
