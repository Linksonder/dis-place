/**
 * DisPlace - WebGL Displacement Wave Background
 * A Web Component for creating animated displacement field backgrounds
 */

const VERTEX_SHADER = `
  attribute vec2 a_position;
  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  #extension GL_OES_standard_derivatives : enable
  precision highp float;
  
  uniform vec2 u_resolution;
  uniform float u_time;
  uniform float u_lines;
  uniform float u_amp;
  uniform float u_freq;
  uniform float u_falloff;
  uniform float u_rotation;
  uniform float u_bunching;
  uniform vec2 u_offset;
  uniform float u_zoom;
  uniform vec2 u_skew;
  uniform vec3 u_colorLight;
  uniform vec3 u_colorDark;

  const float PI = 3.14159265359;

  vec2 rotate(vec2 p, float angle) {
    float c = cos(angle);
    float s = sin(angle);
    return vec2(p.x * c - p.y * s, p.x * s + p.y * c);
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution;
    
    // Transform: rotate, skew, zoom, offset
    uv -= 0.5;
    uv = rotate(uv, u_rotation);
    vec2 skewed = uv;
    skewed.x += u_skew.x * uv.y;
    skewed.y += u_skew.y * uv.x;
    uv = skewed;
    uv /= u_zoom;
    uv += 0.5;
    uv += u_offset;
    
    // Displacement with left-side falloff
    float fadeLeft = pow(1.0 - uv.x, u_falloff);
    float displacement = sin(uv.y * PI * u_freq) * u_amp * fadeLeft;
    float displacedX = uv.x + displacement;
    
    // Slope for bunching + 3D shading
    float slope = cos(uv.y * PI * u_freq) * u_amp * fadeLeft * u_freq * PI;
    float jacobian = max(1.0 + slope * u_bunching, 0.2);
    
    // One-sided gradient with anti-aliasing
    float pos = fract(displacedX * u_lines * jacobian);
    float aa = fwidth(pos);
    float line = pow(1.0 - pos, 1.0);
    line *= smoothstep(0.0, aa * 2.0, pos);
    
    // Apply 3D shading
    float shade = slope * 0.35 + 0.5;
    float intensity = line * shade;
    
    // Mix between dark and light colors
    vec3 color = mix(u_colorDark, u_colorLight, intensity);
    
    gl_FragColor = vec4(color, 1.0);
  }
`;

const DEFAULT_OPTIONS = {
  lines: 40,
  amplitude: 0.3,
  frequency: 2,
  falloff: 1.5,
  rotation: 0,
  bunching: 0.5,
  offsetX: 0,
  offsetY: 0,
  zoom: 1,
  skewX: 0,
  skewY: 0,
  colorLight: '#f2f2f2',
  colorDark: '#1a1a1a',
};

function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? [
    parseInt(result[1], 16) / 255,
    parseInt(result[2], 16) / 255,
    parseInt(result[3], 16) / 255,
  ] : [1, 1, 1];
}

function createShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error('DisPlace shader error:', gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(gl, vs, fs) {
  const program = gl.createProgram();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error('DisPlace program error:', gl.getProgramInfoLog(program));
    return null;
  }
  return program;
}

/**
 * DisPlace Web Component
 * @example
 * <dis-place lines="50" amplitude="0.4" animate>
 *   <h1>Your content here</h1>
 * </dis-place>
 */
class DisPlace extends HTMLElement {
  static get observedAttributes() {
    return [
      'lines', 'amplitude', 'frequency', 'falloff', 'rotation',
      'bunching', 'offset-x', 'offset-y', 'zoom', 'skew-x', 'skew-y',
      'color-light', 'color-dark'
    ];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._options = { ...DEFAULT_OPTIONS };
    this._animationId = null;
    this._gl = null;
    this._program = null;
    this._uniforms = {};
  }

  connectedCallback() {
    this._render();
    this._initWebGL();
    this._startRenderLoop();
    
    // Observe size changes
    this._resizeObserver = new ResizeObserver(() => this._handleResize());
    this._resizeObserver.observe(this);
  }

  disconnectedCallback() {
    if (this._animationId) {
      cancelAnimationFrame(this._animationId);
    }
    if (this._resizeObserver) {
      this._resizeObserver.disconnect();
    }
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue === newValue) return;
    
    const camelName = name.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    
    if (name === 'color-light' || name === 'color-dark') {
      this._options[camelName] = newValue;
    } else {
      this._options[camelName] = parseFloat(newValue);
    }
  }

  _render() {
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          position: relative;
        }
        canvas {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          z-index: -1;
        }
        .content {
          position: relative;
          z-index: 1;
        }
      </style>
      <canvas></canvas>
      <div class="content">
        <slot></slot>
      </div>
    `;
  }

  _initWebGL() {
    const canvas = this.shadowRoot.querySelector('canvas');
    const gl = canvas.getContext('webgl');
    
    if (!gl) {
      console.error('DisPlace: WebGL not supported');
      return;
    }
    
    // Enable derivatives for fwidth()
    gl.getExtension('OES_standard_derivatives');
    
    this._gl = gl;
    this._canvas = canvas;
    
    // Create shaders and program
    const vs = createShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = createShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    
    if (!vs || !fs) return;
    
    this._program = createProgram(gl, vs, fs);
    
    if (!this._program) return;
    
    // Get uniform locations
    this._uniforms = {
      resolution: gl.getUniformLocation(this._program, 'u_resolution'),
      time: gl.getUniformLocation(this._program, 'u_time'),
      lines: gl.getUniformLocation(this._program, 'u_lines'),
      amp: gl.getUniformLocation(this._program, 'u_amp'),
      freq: gl.getUniformLocation(this._program, 'u_freq'),
      falloff: gl.getUniformLocation(this._program, 'u_falloff'),
      rotation: gl.getUniformLocation(this._program, 'u_rotation'),
      bunching: gl.getUniformLocation(this._program, 'u_bunching'),
      offset: gl.getUniformLocation(this._program, 'u_offset'),
      zoom: gl.getUniformLocation(this._program, 'u_zoom'),
      skew: gl.getUniformLocation(this._program, 'u_skew'),
      colorLight: gl.getUniformLocation(this._program, 'u_colorLight'),
      colorDark: gl.getUniformLocation(this._program, 'u_colorDark'),
    };
    
    // Set up geometry
    const positionLocation = gl.getAttribLocation(this._program, 'a_position');
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
      -1, -1, 1, -1, -1, 1,
      -1, 1, 1, -1, 1, 1,
    ]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(positionLocation);
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);
    
    this._handleResize();
  }

  _handleResize() {
    if (!this._canvas || !this._gl) return;
    
    const dpr = window.devicePixelRatio || 1;
    const rect = this.getBoundingClientRect();
    
    this._canvas.width = rect.width * dpr;
    this._canvas.height = rect.height * dpr;
    this._gl.viewport(0, 0, this._canvas.width, this._canvas.height);
  }

  _startRenderLoop() {
    const render = (time) => {
      this._renderFrame(time);
      this._animationId = requestAnimationFrame(render);
    };
    this._animationId = requestAnimationFrame(render);
  }

  _renderFrame(time) {
    const gl = this._gl;
    const opts = this._options;
    
    if (!gl || !this._program) return;
    
    gl.useProgram(this._program);
    
    gl.uniform2f(this._uniforms.resolution, this._canvas.width, this._canvas.height);
    gl.uniform1f(this._uniforms.time, time * 0.001);
    gl.uniform1f(this._uniforms.lines, opts.lines);
    gl.uniform1f(this._uniforms.amp, opts.amplitude);
    gl.uniform1f(this._uniforms.freq, opts.frequency);
    gl.uniform1f(this._uniforms.falloff, opts.falloff);
    gl.uniform1f(this._uniforms.rotation, opts.rotation * Math.PI / 180);
    gl.uniform1f(this._uniforms.bunching, opts.bunching);
    gl.uniform2f(this._uniforms.offset, opts.offsetX, opts.offsetY);
    gl.uniform1f(this._uniforms.zoom, opts.zoom);
    gl.uniform2f(this._uniforms.skew, opts.skewX, opts.skewY);
    gl.uniform3fv(this._uniforms.colorLight, hexToRgb(opts.colorLight));
    gl.uniform3fv(this._uniforms.colorDark, hexToRgb(opts.colorDark));
    
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  // Public API for programmatic control
  
  /**
   * Update one or more options
   * @param {Partial<typeof DEFAULT_OPTIONS>} options 
   */
  setOptions(options) {
    Object.assign(this._options, options);
  }

  /**
   * Get current options
   * @returns {typeof DEFAULT_OPTIONS}
   */
  getOptions() {
    return { ...this._options };
  }
}

// Register the custom element
if (!customElements.get('dis-place')) {
  customElements.define('dis-place', DisPlace);
}

// Export for module usage
export { DisPlace, DEFAULT_OPTIONS };
export default DisPlace;
