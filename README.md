# dis-place

A beautiful WebGL displacement wave background as a Web Component. Zero dependencies, smooth anti-aliased rendering.

![Demo](https://raw.githubusercontent.com/yourusername/dis-place/main/preview.png)

## Features

- 🎨 Customizable colors, line count, wave amplitude, and more
- ⚡ GPU-accelerated WebGL rendering
- 🔤 Web Component - works with any framework
- 📦 Zero dependencies
- 🎬 Optional animation
- 🖱️ Programmatic control API

## Installation

### NPM

```bash
npm install dis-place
```

```js
import 'dis-place';
```

### CDN

```html
<script type="module" src="https://unpkg.com/dis-place"></script>
```

### Direct Download

Download `dist/dis-place.js` and include it:

```html
<script src="dis-place.js"></script>
```

## Usage

### Basic

```html
<dis-place>
  <h1>Your content here</h1>
</dis-place>
```

### With Options

```html
<dis-place
  lines="50"
  amplitude="0.4"
  frequency="2.5"
  falloff="1.5"
  bunching="0.6"
  rotation="-15"
  zoom="0.8"
  color-light="#e0e0e0"
  color-dark="#1a1a1a"
  animate
>
  <div class="hero">
    <h1>Welcome</h1>
  </div>
</dis-place>
```

### Programmatic Control

```js
const bg = document.querySelector('dis-place');

// Update options
bg.setOptions({
  amplitude: 0.5,
  lines: 60,
  colorLight: '#4af',
  colorDark: '#001'
});

// Get current options
const opts = bg.getOptions();
```

## Attributes

| Attribute | Type | Default | Description |
|-----------|------|---------|-------------|
| `lines` | number | 40 | Number of wave lines |
| `amplitude` | number | 0.3 | Wave displacement strength (0-1) |
| `frequency` | number | 2 | Number of wave cycles |
| `falloff` | number | 1.5 | How quickly waves fade from left to right |
| `bunching` | number | 0.5 | Line density variation in wave peaks/troughs |
| `rotation` | number | 0 | Rotation in degrees |
| `zoom` | number | 1 | Zoom level (< 1 zooms out, > 1 zooms in) |
| `skew-x` | number | 0 | Horizontal skew/shear |
| `skew-y` | number | 0 | Vertical skew/shear |
| `offset-x` | number | 0 | Horizontal pan |
| `offset-y` | number | 0 | Vertical pan |
| `color-light` | string | #f2f2f2 | Light/peak color (hex) |
| `color-dark` | string | #1a1a1a | Dark/trough color (hex) |

## Animation

Animation is handled separately from the component, giving you full control. Use the `animations.js` module:

```js
import { createAnimator, slideX, breathe, combine } from 'dis-place/animations';

const bg = document.querySelector('dis-place');
const animator = createAnimator(bg);

// Use a preset
animator.run(slideX({ speed: 0.5, range: 0.3 }));

// Or combine multiple animations
animator.run(combine(
  slideX({ speed: 0.3 }),
  breathe({ speed: 0.5 })
));

// Stop animation
animator.stop();
```

### Built-in Presets

| Preset | Description | Options |
|--------|-------------|---------|
| `slideX` | Horizontal slide back and forth | `speed`, `range`, `baseX` |
| `slideY` | Vertical slide | `speed`, `range`, `baseY` |
| `orbit` | Circular motion | `speed`, `radiusX`, `radiusY` |
| `rotate` | Continuous rotation | `speed`, `baseRotation` |
| `breathe` | Zoom in/out | `speed`, `minZoom`, `maxZoom` |
| `pulse` | Amplitude pulsing | `speed`, `minAmp`, `maxAmp` |
| `drift` | Continuous one-direction movement | `speedX`, `speedY` |

### Custom Animation

```js
// Write your own animation function
animator.run((time, elapsed) => ({
  offsetX: Math.sin(elapsed * 0.5) * 0.3,
  rotation: elapsed * 10,
  amplitude: 0.2 + Math.sin(elapsed) * 0.1
}));
```

## Styling

The component's content is slotted, so your CSS applies normally:

```html
<style>
  dis-place {
    height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  
  dis-place h1 {
    color: white;
    font-size: 4rem;
  }
</style>

<dis-place>
  <h1>Hello World</h1>
</dis-place>
```

## Examples

### Full-screen Hero

```html
<dis-place style="height: 100vh; display: flex; align-items: center; justify-content: center;" animate>
  <div style="text-align: center; color: white;">
    <h1>Welcome</h1>
    <p>Scroll down to explore</p>
  </div>
</dis-place>
```

### Card Background

```html
<dis-place style="width: 400px; height: 200px; border-radius: 12px; overflow: hidden;"
           lines="30" amplitude="0.2" color-light="#4af" color-dark="#002">
  <div style="padding: 2rem; color: white;">
    <h3>Feature Card</h3>
    <p>With a wave background</p>
  </div>
</dis-place>
```

### Different Color Schemes

```html
<!-- Blue -->
<dis-place color-light="#4af" color-dark="#001"></dis-place>

<!-- Gold -->
<dis-place color-light="#ffa" color-dark="#210"></dis-place>

<!-- Pink -->
<dis-place color-light="#f4a" color-dark="#201"></dis-place>

<!-- Green -->
<dis-place color-light="#4fa" color-dark="#012"></dis-place>
```

## Browser Support

Works in all modern browsers with WebGL support:
- Chrome 56+
- Firefox 51+
- Safari 15+
- Edge 79+

## How It Works

The effect is created using a WebGL fragment shader that:

1. **Displaces** vertical lines horizontally using a sine wave
2. **Fades** the displacement from strong (left) to weak (right)
3. **Bunches** lines together where the wave slope is steep (Jacobian)
4. **Shades** lines based on the wave slope for a 3D look
5. **Anti-aliases** the line edges using `fwidth()` and `smoothstep()`

See [playground.html](playground.html) for an interactive breakdown of each step.

## Development

```bash
# Clone the repo
git clone https://github.com/yourusername/dis-place.git
cd dis-place

# Build
npm run build

# Serve locally
npm run dev
```

## License

MIT © Your Name
