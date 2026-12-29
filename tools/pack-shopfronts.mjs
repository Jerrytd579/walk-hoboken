// Run with node tools/pack-shopfronts.mjs from the project root, using local Chrome.
// Reuse the Jetpack City shop drawings so the walk can load them once as a texture.
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright-core';

const source = readFileSync('src/scene/materials.ts', 'utf8');
function glsl(name) {
  const start = 'const ' + name + ' = /* glsl */ `';
  const i = source.indexOf(start), j = source.indexOf('`;', i + start.length);
  if (i < 0 || j < 0) throw Error('Expected GLSL source for ' + name);
  return source.slice(i + start.length, j);
}

const fragment = `#version 300 es
precision highp float;
out vec4 pixel;
${glsl('NOISE')}
${glsl('SHOP_GOODS')}
${glsl('SHOP_FURNITURE')}
void main() {
  // Eight cells per shop type. The right four are behind the front four.
  vec2 cell = gl_FragCoord.xy / vec2(144., 176.);
  float kind = 1. + floor(cell.y), index = floor(cell.x);
  bool rear = index >= 4., counter = rear && ((kind >= 4. && kind <= 6.) || kind == 11.);
  float r = fract(.131 + index * .373 + kind * .721);
  vec2 uv = fract(cell);
  float aisle = 2.8, gap = rear ? .58 : .76;
  float w = kind == 11. ? 2.2 : 2.04;
  float span = counter ? 5. : aisle + gap + w;
  float x = counter ? uv.x * span : aisle + gap + uv.x * w;
  vec3 wood = mix(vec3(.32,.155,.073),vec3(.055,.042,.038),fract(r * 19.3));
  vec4 o = stands_(kind, vec2(x, uv.y * 3.2), rear, r, .009, aisle, span, wood);
  // Preserve the highlights in the hanging lights. The glass shader composites premultiplied RGB.
  pixel = vec4(sqrt(max(o.rgb, vec3(0.)) * .25), o.a);
}`;

const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage();
  const url = await page.evaluate(fragment => {
    const canvas = document.createElement('canvas');
    canvas.width = 8 * 144;
    canvas.height = 11 * 176;
    const gl = canvas.getContext('webgl2', { antialias: false, premultipliedAlpha: false });
    if (!gl) throw Error('WebGL 2 is required to draw the shopfronts');
    const program = gl.createProgram();
    function add(type, src) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, src);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader);
    }
    add(gl.VERTEX_SHADER, `#version 300 es
      void main() {
        gl_Position = vec4(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1., 0., 1.);
      }`);
    add(gl.FRAGMENT_SHADER, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    gl.disable(gl.DITHER);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    const png = canvas.toDataURL();
    if (gl.getError() !== gl.NO_ERROR || !png.startsWith('data:image/png;base64,')) throw Error('Shopfront render failed');
    return png;
  }, fragment);
  const png = Buffer.from(url.split(',')[1], 'base64');
  writeFileSync('public/hoboken/shopfronts.png', png);
  console.log('Wrote shopfronts.png,', png.length, 'bytes');
} finally {
  await browser.close();
}
