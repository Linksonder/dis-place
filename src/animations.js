/**
 * DisPlace Animations
 * Ready-to-use animation presets for dis-place backgrounds
 */

/**
 * Create an animation controller for a dis-place element
 * @param {HTMLElement} element - The dis-place element
 * @returns {AnimationController}
 */
export function createAnimator(element) {
  let animationId = null;
  let startTime = 0;
  let currentAnimation = null;
  
  const controller = {
    /**
     * Run a custom animation function
     * @param {(time: number, elapsed: number) => object} animationFn - Returns options to apply each frame
     */
    run(animationFn) {
      this.stop();
      startTime = performance.now();
      currentAnimation = animationFn;
      
      const tick = (time) => {
        const elapsed = (time - startTime) / 1000; // seconds
        const options = animationFn(time, elapsed);
        element.setOptions(options);
        animationId = requestAnimationFrame(tick);
      };
      
      animationId = requestAnimationFrame(tick);
      return this;
    },
    
    /**
     * Stop the current animation
     */
    stop() {
      if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
      }
      currentAnimation = null;
      return this;
    },
    
    /**
     * Check if animation is running
     */
    isRunning() {
      return animationId !== null;
    }
  };
  
  return controller;
}

// ============================================
// PRESET ANIMATIONS
// ============================================

/**
 * Gentle horizontal slide back and forth
 * @param {object} options
 * @param {number} [options.speed=0.5] - Oscillation speed
 * @param {number} [options.range=0.3] - How far to slide
 * @param {number} [options.baseX=0] - Center position
 */
export function slideX({ speed = 0.5, range = 0.3, baseX = 0 } = {}) {
  return (time, elapsed) => ({
    offsetX: baseX + Math.sin(elapsed * speed) * range
  });
}

/**
 * Vertical slide
 * @param {object} options
 * @param {number} [options.speed=0.5] - Oscillation speed
 * @param {number} [options.range=0.2] - How far to slide
 * @param {number} [options.baseY=0] - Center position
 */
export function slideY({ speed = 0.5, range = 0.2, baseY = 0 } = {}) {
  return (time, elapsed) => ({
    offsetY: baseY + Math.sin(elapsed * speed) * range
  });
}

/**
 * Circular motion
 * @param {object} options
 * @param {number} [options.speed=0.3] - Rotation speed
 * @param {number} [options.radiusX=0.2] - Horizontal radius
 * @param {number} [options.radiusY=0.1] - Vertical radius
 */
export function orbit({ speed = 0.3, radiusX = 0.2, radiusY = 0.1 } = {}) {
  return (time, elapsed) => ({
    offsetX: Math.sin(elapsed * speed) * radiusX,
    offsetY: Math.cos(elapsed * speed) * radiusY
  });
}

/**
 * Slow rotation
 * @param {object} options
 * @param {number} [options.speed=10] - Degrees per second
 * @param {number} [options.baseRotation=0] - Starting rotation
 */
export function rotate({ speed = 10, baseRotation = 0 } = {}) {
  return (time, elapsed) => ({
    rotation: baseRotation + elapsed * speed
  });
}

/**
 * Breathing zoom effect
 * @param {object} options
 * @param {number} [options.speed=0.5] - Breathing speed
 * @param {number} [options.minZoom=0.9] - Minimum zoom
 * @param {number} [options.maxZoom=1.1] - Maximum zoom
 */
export function breathe({ speed = 0.5, minZoom = 0.9, maxZoom = 1.1 } = {}) {
  const mid = (minZoom + maxZoom) / 2;
  const range = (maxZoom - minZoom) / 2;
  return (time, elapsed) => ({
    zoom: mid + Math.sin(elapsed * speed) * range
  });
}

/**
 * Wave amplitude pulsing
 * @param {object} options
 * @param {number} [options.speed=0.8] - Pulse speed
 * @param {number} [options.minAmp=0.1] - Minimum amplitude
 * @param {number} [options.maxAmp=0.4] - Maximum amplitude
 */
export function pulse({ speed = 0.8, minAmp = 0.1, maxAmp = 0.4 } = {}) {
  const mid = (minAmp + maxAmp) / 2;
  const range = (maxAmp - minAmp) / 2;
  return (time, elapsed) => ({
    amplitude: mid + Math.sin(elapsed * speed) * range
  });
}

/**
 * Continuous drift in one direction (wraps around)
 * @param {object} options
 * @param {number} [options.speedX=0.1] - Horizontal drift speed
 * @param {number} [options.speedY=0] - Vertical drift speed
 */
export function drift({ speedX = 0.1, speedY = 0 } = {}) {
  return (time, elapsed) => ({
    offsetX: (elapsed * speedX) % 2 - 1,
    offsetY: (elapsed * speedY) % 2 - 1
  });
}

/**
 * Combine multiple animations
 * @param {...Function} animations - Animation functions to combine
 */
export function combine(...animations) {
  return (time, elapsed) => {
    const result = {};
    for (const anim of animations) {
      Object.assign(result, anim(time, elapsed));
    }
    return result;
  };
}

/**
 * Apply easing to an animation
 * @param {Function} animation - Animation function
 * @param {Function} easeFn - Easing function (0-1 input, 0-1 output)
 * @param {number} duration - Duration in seconds for one cycle
 */
export function withEasing(animation, easeFn, duration = 2) {
  return (time, elapsed) => {
    const cycle = elapsed % duration;
    const progress = cycle / duration;
    const eased = easeFn(progress);
    return animation(time, eased * duration);
  };
}

// Common easing functions
export const easing = {
  linear: t => t,
  easeInOut: t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
  easeIn: t => t * t,
  easeOut: t => 1 - (1 - t) * (1 - t),
  bounce: t => {
    const n1 = 7.5625, d1 = 2.75;
    if (t < 1 / d1) return n1 * t * t;
    if (t < 2 / d1) return n1 * (t -= 1.5 / d1) * t + 0.75;
    if (t < 2.5 / d1) return n1 * (t -= 2.25 / d1) * t + 0.9375;
    return n1 * (t -= 2.625 / d1) * t + 0.984375;
  }
};
