"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export function ThreeBackground() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !containerRef.current) return;

    // --- SETUP SCENE, CAMERA, RENDERER ---
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050505, 0.015);

    const camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    camera.position.z = 15;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x050505, 1);
    containerRef.current.appendChild(renderer.domElement);

    // --- HELPER: GENERATE GLOWING DOT TEXTURE ---
    function createCircleTexture() {
      const canvas = document.createElement("canvas");
      canvas.width = 32;
      canvas.height = 32;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
        gradient.addColorStop(0, "rgba(255, 255, 255, 1)");
        gradient.addColorStop(0.2, "rgba(255, 255, 255, 0.8)");
        gradient.addColorStop(1, "rgba(255, 255, 255, 0)");
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 32, 32);
      }
      return new THREE.CanvasTexture(canvas);
    }

    const dotTexture = createCircleTexture();

    // --- STARDUST PARTICLES ---
    const particleCount = 1200;
    const particleGeometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const scales = new Float32Array(particleCount);

    // Color palettes (Luxury Golds and muted amber)
    const goldColors = [
      new THREE.Color(0xd4af37), // Classic Gold
      new THREE.Color(0xffdf00), // Bright Gold
      new THREE.Color(0xaa7c11), // Antique Gold
      new THREE.Color(0x8a7300), // Dark Gold
      new THREE.Color(0xf3e5ab), // Muted Amber
    ];

    for (let i = 0; i < particleCount; i++) {
      // Position particles in a spherical layout
      const r = 8 + Math.random() * 25;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);

      // Random gold shade
      const color = goldColors[Math.floor(Math.random() * goldColors.length)];
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;

      scales[i] = 0.5 + Math.random() * 2.5;
    }

    particleGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3)
    );
    particleGeometry.setAttribute(
      "color",
      new THREE.BufferAttribute(colors, 3)
    );

    const particleMaterial = new THREE.PointsMaterial({
      size: 0.18,
      map: dotTexture,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      vertexColors: true,
      opacity: 0.7,
    });

    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);

    // --- ELEVATED DETAIL: ROTATING WIREFRAME GLOBE ---
    const globeGeometry = new THREE.IcosahedronGeometry(5, 2);
    const globeWireframe = new THREE.WireframeGeometry(globeGeometry);
    const globeMaterial = new THREE.LineBasicMaterial({
      color: 0xd4af37,
      transparent: true,
      opacity: 0.06,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const globe = new THREE.LineSegments(globeWireframe, globeMaterial);
    scene.add(globe);

    // --- INTERACTIVE STATE VARIABLES ---
    const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const scroll = { y: 0, targetY: 0 };
    
    // Animation states
    let rotationSpeed = 0.001;
    let targetXOffset = 0; // Shifts camera left/right
    let targetGlobeScale = 1.0;
    let targetGlobeOpacity = 0.06;
    let targetParticleOpacity = 0.7;

    // --- RESIZE HANDLER ---
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", handleResize);

    // --- MOUSE MOVE HANDLER ---
    const handleMouseMove = (e: MouseEvent) => {
      // Normalize between -1 and 1
      mouse.targetX = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.targetY = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener("mousemove", handleMouseMove);

    // --- SCROLL HANDLER ---
    const handleScroll = () => {
      scroll.targetY = window.scrollY;
    };
    window.addEventListener("scroll", handleScroll, { passive: true });

    // --- TICK LOOP ---
    let frameId: number;
    const clock = new THREE.Clock();

    const animate = () => {
      frameId = requestAnimationFrame(animate);

      const elapsedTime = clock.getElapsedTime();
      
      // Interpolate mouse coordinates (smooth lag)
      mouse.x += (mouse.targetX - mouse.x) * 0.05;
      mouse.y += (mouse.targetY - mouse.y) * 0.05;

      // Interpolate scroll position
      scroll.y += (scroll.targetY - scroll.y) * 0.05;

      // ─── DYNAMIC DIALOG DETECTOR (MODAL IN THE DOM) ───
      const isDialogOpen = document.querySelectorAll('[role="dialog"]').length > 0;

      if (isDialogOpen) {
        // Modal is open: Shift visualization to the left, scale up the wireframe globe, make particles drift like embers
        targetXOffset = -3.5; // Shifts camera center to visual left (leaving right clear)
        targetGlobeScale = 1.4;
        targetGlobeOpacity = 0.12; // Brighter wireframe
        targetParticleOpacity = 0.45; // Soften stardust to keep focus on text
        rotationSpeed = 0.003; // Drift slightly faster
      } else {
        // Normal state
        targetXOffset = 0;
        targetGlobeScale = 1.0;
        targetGlobeOpacity = 0.06;
        targetParticleOpacity = 0.7;
        rotationSpeed = 0.001;
      }

      // Smoothly transition state transforms
      globe.scale.x += (targetGlobeScale - globe.scale.x) * 0.05;
      globe.scale.y += (targetGlobeScale - globe.scale.y) * 0.05;
      globe.scale.z += (targetGlobeScale - globe.scale.z) * 0.05;

      globeMaterial.opacity += (targetGlobeOpacity - globeMaterial.opacity) * 0.05;
      particleMaterial.opacity += (targetParticleOpacity - particleMaterial.opacity) * 0.05;

      // Rotate globe and particles
      globe.rotation.y = elapsedTime * rotationSpeed;
      globe.rotation.x = elapsedTime * (rotationSpeed * 0.5);
      
      particles.rotation.y = elapsedTime * (rotationSpeed * 0.8);
      particles.rotation.x = elapsedTime * (rotationSpeed * 0.3);

      // Camera positioning (Mouse reacts, scroll reacts, modal offset reacts)
      const currentTargetX = targetXOffset + mouse.x * 2.5;
      const currentTargetY = mouse.y * 1.5 - (scroll.y * 0.003); // scroll shifts camera downwards

      camera.position.x += (currentTargetX - camera.position.x) * 0.05;
      camera.position.y += (currentTargetY - camera.position.y) * 0.05;

      // Ensure camera keeps looking at center (with scroll drift offset)
      camera.lookAt(targetXOffset, -scroll.y * 0.0015, 0);

      renderer.render(scene, camera);
    };

    animate();

    // --- CLEANUP ---
    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("scroll", handleScroll);

      if (containerRef.current && renderer.domElement) {
        containerRef.current.removeChild(renderer.domElement);
      }

      // Dispose resources
      particleGeometry.dispose();
      particleMaterial.dispose();
      dotTexture.dispose();
      globeGeometry.dispose();
      globeWireframe.dispose();
      globeMaterial.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 w-full h-full pointer-events-none z-0 bg-[#050505]"
    />
  );
}
