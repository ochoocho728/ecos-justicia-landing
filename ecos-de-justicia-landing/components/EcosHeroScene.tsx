import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

// --- Wave Vertex Shader ---
// Implements dual-origin waves emanating from the scale positions
const waveVertexShader = `
  uniform float time;
  uniform vec2 leftScalePos;   // Position of left balance scale
  uniform vec2 rightScalePos;  // Position of right balance scale
  uniform vec2 mousePos;
  varying float vElevation;
  varying vec2 vUv;
  
  void main() {
    vUv = uv;
    vec3 pos = position;
    
    // Calculate distances from both scales (emission points)
    // We adjust the coordinates to match the world space roughly
    float distLeft = length(pos.xy - leftScalePos);
    float distRight = length(pos.xy - rightScalePos);
    
    // Concentric waves from left scale
    // Amplitude kept for visibility
    float waveLeft = sin(distLeft * 0.8 - time * 0.8) * 0.4;
    waveLeft += sin(distLeft * 1.5 - time * 1.2) * 0.15; // Detail wave
    
    // Concentric waves from right scale  
    float waveRight = sin(distRight * 0.8 - time * 0.8) * 0.4;
    waveRight += sin(distRight * 1.5 - time * 1.2) * 0.15;
    
    // Decay waves with distance from their respective origins
    waveLeft *= exp(-distLeft * 0.12) * smoothstep(15.0, 0.0, distLeft);
    waveRight *= exp(-distRight * 0.12) * smoothstep(15.0, 0.0, distRight);

    // Mouse interaction
    float distMouse = length(pos.xy - mousePos);
    float mouseEffect = smoothstep(8.0, 0.0, distMouse) * 1.0 * sin(distMouse * 2.0 - time * 2.0);
    
    // Combine waves
    // Interfere the two sources plus mouse interaction
    float combined = (waveLeft + waveRight) * smoothstep(0.0, 4.0, min(distLeft, distRight)) + mouseEffect;
    
    pos.z += combined;
    
    vElevation = pos.z;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

// --- Wave Fragment Shader ---
// Creates visible rings (like audio waveforms) and handles coloring
const waveFragmentShader = `
  uniform vec3 baseColor;
  uniform vec3 highlightColor;
  uniform float opacityMultiplier;
  
  varying float vElevation;
  varying vec2 vUv;

  void main() {
    // Create ring pattern based on elevation
    // Taking absolute sin creates thin lines at peaks and troughs
    float rings = smoothstep(0.6, 1.0, sin(vElevation * 12.0));
    
    // Mix colors
    vec3 color = mix(baseColor, highlightColor, vElevation * 0.5 + 0.5);
    
    // Edge fade calculation (vignette)
    float distFromCenter = length(vUv - 0.5);
    float vignette = smoothstep(0.5, 0.2, distFromCenter);
    
    // Final alpha
    float alpha = (rings * 0.15 + 0.05) * vignette * opacityMultiplier;
    
    gl_FragColor = vec4(color, alpha);
  }
`;

// --- Particle Shader (Simple) ---
const particleVertexShader = `
  uniform float time;
  attribute float size;
  attribute float speed;
  varying float vOpacity;
  
  void main() {
    vec3 pos = position;
    // Slow vertical drift
    pos.y += sin(time * speed) * 0.5;
    pos.x += cos(time * speed * 0.5) * 0.2;
    
    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    
    // Size attenuation
    gl_PointSize = size * (30.0 / -mvPosition.z);
    
    // Fade based on drift
    vOpacity = 0.3 + 0.2 * sin(time * speed + pos.x);
  }
`;

const particleFragmentShader = `
  uniform vec3 color;
  varying float vOpacity;
  
  void main() {
    // Circular particle
    float r = distance(gl_PointCoord, vec2(0.5));
    if (r > 0.5) discard;
    
    // Soft edge
    float glow = 1.0 - (r * 2.0);
    glow = pow(glow, 1.5);
    
    gl_FragColor = vec4(color, vOpacity * glow);
  }
`;

const EcosHeroScene: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mouseRef = useRef(new THREE.Vector2(0, 0));
  
  useEffect(() => {
    if (!containerRef.current) return;

    // --- 1. Scene Setup ---
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0a0f0c'); // Institutional green dark
    scene.fog = new THREE.Fog('#0a0f0c', 10, 45); // Atmospheric fog

    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 2, 14); // Slightly elevated angle
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ 
      alpha: true, 
      antialias: true,
      powerPreference: "high-performance"
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    containerRef.current.appendChild(renderer.domElement);

    // --- 2. Lighting System ---
    const ambientLight = new THREE.AmbientLight(0x2a4a38, 0.4);
    scene.add(ambientLight);

    const pointLight1 = new THREE.PointLight(0x4a6b52, 1.5, 40);
    pointLight1.position.set(10, 5, 5);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0x3d5a45, 1.0, 35);
    pointLight2.position.set(-10, -5, 5);
    scene.add(pointLight2);

    // --- 3. Wave System (Stacked Planes) ---
    const planes: THREE.Mesh[] = [];
    const planeGroup = new THREE.Group();
    
    // Create 12 layers of waves
    const geometry = new THREE.PlaneGeometry(60, 30, 100, 60);
    const material = new THREE.ShaderMaterial({
      vertexShader: waveVertexShader,
      fragmentShader: waveFragmentShader,
      uniforms: {
        time: { value: 0 },
        // Updated colors:
        // Base: Deep organic green
        baseColor: { value: new THREE.Color('#2f4f3e') },
        // Highlight: Subtle light sage/mint green (instead of Gold)
        highlightColor: { value: new THREE.Color('#8aa693') }, 
        // Scale positions
        leftScalePos: { value: new THREE.Vector2(-4.5, 2.0) }, 
        rightScalePos: { value: new THREE.Vector2(4.5, 2.0) },
        mousePos: { value: new THREE.Vector2(99, 99) },
        opacityMultiplier: { value: 0.25 }
      },
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false, // Important for stacking transparencies
      blending: THREE.AdditiveBlending
    });

    for (let i = 0; i < 12; i++) {
      const plane = new THREE.Mesh(geometry, material.clone());
      // Stack them in depth
      plane.position.z = -8 - (i * 1.5); 
      plane.position.y = -2 - (i * 0.2); 
      // Rotate for perspective
      plane.rotation.x = -Math.PI * 0.35;
      
      // Increased opacity calculation for visibility
      plane.material.uniforms.opacityMultiplier.value = 0.35 - (i * 0.02);
      
      planeGroup.add(plane);
      planes.push(plane);
    }
    scene.add(planeGroup);

    // --- 4. Particle System ---
    const particlesCount = 2500;
    const posArray = new Float32Array(particlesCount * 3);
    const sizeArray = new Float32Array(particlesCount);
    const speedArray = new Float32Array(particlesCount);

    for(let i = 0; i < particlesCount; i++) {
      // Spread wide
      posArray[i * 3] = (Math.random() - 0.5) * 50;     // x
      posArray[i * 3 + 1] = (Math.random() - 0.5) * 30; // y
      posArray[i * 3 + 2] = (Math.random() - 0.5) * 30; // z
      
      sizeArray[i] = Math.random() * 0.1 + 0.05;
      speedArray[i] = Math.random() * 0.2 + 0.1;
    }

    const particlesGeo = new THREE.BufferGeometry();
    particlesGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    particlesGeo.setAttribute('size', new THREE.BufferAttribute(sizeArray, 1));
    particlesGeo.setAttribute('speed', new THREE.BufferAttribute(speedArray, 1));

    const particlesMat = new THREE.ShaderMaterial({
      vertexShader: particleVertexShader,
      fragmentShader: particleFragmentShader,
      uniforms: {
        time: { value: 0 },
        // Particles can also be the subtle light green to match
        color: { value: new THREE.Color('#8aa693') } 
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    const particlesMesh = new THREE.Points(particlesGeo, particlesMat);
    scene.add(particlesMesh);


    // --- 5. Interaction & Animation ---
    const handleResize = () => {
      if (!containerRef.current) return;
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    const handleMouseMove = (e: MouseEvent) => {
      // Normalize to -1 to 1 (but scale up to match world coordinates roughly)
      // Screen width at z=0 is approx 20 units
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = -(e.clientY / window.innerHeight) * 2 + 1;
      
      // Approximate projection to plane Z roughly
      mouseRef.current.set(x * 12, y * 8); 
      
      // Slight parallax
      camera.position.x = x * 0.5;
      camera.position.y = 2 + y * 0.5;
      camera.lookAt(0, 0, 0);
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove);

    const clock = new THREE.Clock();

    const animate = () => {
      const elapsedTime = clock.getElapsedTime();
      
      // Update Uniforms
      planes.forEach((plane, i) => {
        // @ts-ignore
        plane.material.uniforms.time.value = elapsedTime;
        // @ts-ignore
        plane.material.uniforms.mousePos.value.lerp(mouseRef.current, 0.05);
      });
      
      particlesMat.uniforms.time.value = elapsedTime;

      // Move Lights
      pointLight1.position.x = Math.sin(elapsedTime * 0.2) * 15;
      pointLight1.position.z = Math.cos(elapsedTime * 0.2) * 10;
      
      pointLight2.position.x = Math.cos(elapsedTime * 0.15) * 15;
      pointLight2.position.z = Math.sin(elapsedTime * 0.15) * 10;

      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    };

    const animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      if (containerRef.current && renderer.domElement) {
        containerRef.current.removeChild(renderer.domElement);
      }
      geometry.dispose();
      particlesGeo.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div 
      ref={containerRef} 
      className="absolute inset-0 z-0"
      aria-hidden="true"
    />
  );
};

export default EcosHeroScene;