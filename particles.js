// ArtiCasa — Three.js Particle System (Blueprint dust)

class ParticleScene {
  constructor(canvas) {
    this.canvas = canvas;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: false,
      powerPreference: 'low-power'
    });
    this.particles = null;
    this.mouseX = 0;
    this.mouseY = 0;
    this.frameId = null;
    this.init();
  }

  init() {
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.camera.position.z = 5;

    // Create particles
    const count = window.innerWidth < 768 ? 500 : 1500;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 15;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 15;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 10;

      velocities[i * 3] = (Math.random() - 0.5) * 0.005;
      velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.005;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.002;

      sizes[i] = Math.random() * 3 + 0.5;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    this.velocities = velocities;

    // Custom shader material for amber glow particles
    const material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color(0xe8830c) },
        uColorSecondary: { value: new THREE.Color(0xf5a623) },
        uMouse: { value: new THREE.Vector2(0, 0) },
      },
      vertexShader: `
        attribute float aSize;
        uniform float uTime;
        uniform vec2 uMouse;
        varying float vAlpha;
        
        void main() {
          vec3 pos = position;
          pos.x += sin(uTime * 0.3 + position.y * 0.5) * 0.1;
          pos.y += cos(uTime * 0.2 + position.x * 0.5) * 0.1;
          
          float dist = length(pos.xy - uMouse * 5.0);
          pos.xy += normalize(pos.xy - uMouse * 5.0) * max(0.0, 1.0 - dist * 0.3) * 0.5;
          
          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          gl_PointSize = aSize * (200.0 / -mvPosition.z);
          
          vAlpha = smoothstep(8.0, 2.0, -mvPosition.z) * 0.6;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform vec3 uColorSecondary;
        uniform float uTime;
        varying float vAlpha;
        
        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          if (d > 0.5) discard;
          
          float alpha = smoothstep(0.5, 0.0, d) * vAlpha;
          vec3 color = mix(uColor, uColorSecondary, sin(uTime * 0.5) * 0.5 + 0.5);
          
          gl_FragColor = vec4(color, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.particles = new THREE.Points(geometry, material);
    this.scene.add(this.particles);

    // Event listeners
    window.addEventListener('resize', () => this.onResize());
    window.addEventListener('mousemove', (e) => {
      this.mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      this.mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
    });

    this.animate();
  }

  onResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  animate() {
    this.frameId = requestAnimationFrame(() => this.animate());

    const positions = this.particles.geometry.attributes.position.array;
    for (let i = 0; i < positions.length; i += 3) {
      positions[i] += this.velocities[i];
      positions[i + 1] += this.velocities[i + 1];
      positions[i + 2] += this.velocities[i + 2];

      // Wrap around
      if (Math.abs(positions[i]) > 7.5) positions[i] *= -0.9;
      if (Math.abs(positions[i + 1]) > 7.5) positions[i + 1] *= -0.9;
      if (Math.abs(positions[i + 2]) > 5) positions[i + 2] *= -0.9;
    }
    this.particles.geometry.attributes.position.needsUpdate = true;

    // Update uniforms
    this.particles.material.uniforms.uTime.value += 0.016;
    this.particles.material.uniforms.uMouse.value.set(
      this.mouseX * 0.3,
      this.mouseY * 0.3
    );

    // Gentle rotation
    this.particles.rotation.y += 0.0003;
    this.particles.rotation.x += 0.0001;

    this.renderer.render(this.scene, this.camera);
  }

  destroy() {
    if (this.frameId) cancelAnimationFrame(this.frameId);
    this.renderer.dispose();
    this.particles.geometry.dispose();
    this.particles.material.dispose();
  }
}
