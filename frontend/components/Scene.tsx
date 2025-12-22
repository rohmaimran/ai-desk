'use client';

import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Sphere, Torus } from '@react-three/drei';
import * as THREE from 'three';
import { useTheme } from './ThemeProvider';

function LowPolyHead() {
    const meshRef = useRef<THREE.Mesh>(null);
    const wireframeRef = useRef<THREE.LineSegments>(null);
    const { theme } = useTheme();

    useFrame((state) => {
        const t = state.clock.getElapsedTime();
        if (meshRef.current) {
            // Gentle rotation
            meshRef.current.rotation.y = Math.sin(t * 0.3) * 0.2;
            meshRef.current.rotation.x = Math.sin(t * 0.2) * 0.05;
        }
    });

    // Create low-poly head geometry
    const headGeometry = useMemo(() => {
        const geometry = new THREE.SphereGeometry(1, 16, 16); // Low poly count for faceted look

        // Modify to be more head-shaped
        const positions = geometry.attributes.position;
        for (let i = 0; i < positions.count; i++) {
            const x = positions.getX(i);
            const y = positions.getY(i);
            const z = positions.getZ(i);

            // Elongate vertically and flatten back
            positions.setXYZ(
                i,
                x * 0.85,
                y * 1.1,
                z * (z > 0 ? 1.2 : 0.7) // Face forward, flat back
            );
        }

        geometry.computeVertexNormals();
        return geometry;
    }, []);

    // Create wireframe edges
    const wireframeGeometry = useMemo(() => {
        return new THREE.EdgesGeometry(headGeometry, 15); // Angle threshold for edges
    }, [headGeometry]);

    return (
        <group position={[0, 0, 0]}>
            {/* Solid mesh (semi-transparent) */}
            <mesh ref={meshRef} geometry={headGeometry}>
                <meshStandardMaterial
                    color={theme === 'light' ? "#c4b5fd" : "#1e3a5f"}
                    transparent
                    opacity={theme === 'light' ? 0.2 : 0.3}
                    side={THREE.DoubleSide}
                    flatShading
                />
            </mesh>

            {/* Glowing wireframe edges */}
            <lineSegments geometry={wireframeGeometry} ref={wireframeRef}>
                <lineBasicMaterial
                    color={theme === 'light' ? "#7c3aed" : "#00ffff"}
                    linewidth={2}
                    transparent
                    opacity={theme === 'light' ? 0.6 : 0.8}
                />
            </lineSegments>

            {/* Additional glow effect */}
            <mesh geometry={headGeometry}>
                <meshBasicMaterial
                    color={theme === 'light' ? "#7c3aed" : "#00ffff"}
                    wireframe
                    transparent
                    opacity={theme === 'light' ? 0.1 : 0.15}
                />
            </mesh>
        </group>
    );
}

function OrbitalRings() {
    const ring1Ref = useRef<THREE.Mesh>(null);
    const ring2Ref = useRef<THREE.Mesh>(null);
    const ring3Ref = useRef<THREE.Mesh>(null);
    const { theme } = useTheme();

    useFrame((state) => {
        const t = state.clock.getElapsedTime();

        if (ring1Ref.current) {
            ring1Ref.current.rotation.x = t * 0.5;
            ring1Ref.current.rotation.y = t * 0.3;
        }
        if (ring2Ref.current) {
            ring2Ref.current.rotation.x = -t * 0.4;
            ring2Ref.current.rotation.z = t * 0.2;
        }
        if (ring3Ref.current) {
            ring3Ref.current.rotation.y = t * 0.6;
            ring3Ref.current.rotation.z = -t * 0.3;
        }
    });

    const ringColor = theme === 'light' ? "#7c3aed" : "#00ffff";
    const ringColor2 = theme === 'light' ? "#9333ea" : "#00ccff";
    const ringColor3 = theme === 'light' ? "#a855f7" : "#0099ff";

    return (
        <group>
            {/* Ring 1 */}
            <Torus ref={ring1Ref} args={[2, 0.02, 16, 100]}>
                <meshBasicMaterial color={ringColor} transparent opacity={theme === 'light' ? 0.4 : 0.6} />
            </Torus>

            {/* Ring 2 */}
            <Torus ref={ring2Ref} args={[2.3, 0.015, 16, 100]} rotation={[Math.PI / 3, 0, 0]}>
                <meshBasicMaterial color={ringColor2} transparent opacity={theme === 'light' ? 0.3 : 0.4} />
            </Torus>

            {/* Ring 3 */}
            <Torus ref={ring3Ref} args={[2.6, 0.01, 16, 100]} rotation={[0, Math.PI / 4, Math.PI / 6]}>
                <meshBasicMaterial color={ringColor3} transparent opacity={theme === 'light' ? 0.2 : 0.3} />
            </Torus>
        </group>
    );
}

function ParticleField() {
    const particlesRef = useRef<THREE.Points>(null);
    const { theme } = useTheme();

    const particlePositions = useMemo(() => {
        const positions = new Float32Array(1000 * 3);
        for (let i = 0; i < 1000; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 20;
            positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 20;
        }
        return positions;
    }, []);

    useFrame((state) => {
        if (particlesRef.current) {
            particlesRef.current.rotation.y = state.clock.getElapsedTime() * 0.02;
        }
    });

    return (
        <points ref={particlesRef}>
            <bufferGeometry>
                <bufferAttribute
                    attach="attributes-position"
                    count={particlePositions.length / 3}
                    array={particlePositions}
                    itemSize={3}
                />
            </bufferGeometry>
            <pointsMaterial
                size={0.03}
                color={theme === 'light' ? "#7c3aed" : "#ffffff"}
                transparent
                opacity={theme === 'light' ? 0.4 : 0.6}
                sizeAttenuation
            />
        </points>
    );
}

function DataParticles() {
    const count = 50;
    const mesh = useRef<THREE.InstancedMesh>(null);
    const dummy = useMemo(() => new THREE.Object3D(), []);
    const { theme } = useTheme();

    const particles = useMemo(() => {
        const temp = [];
        for (let i = 0; i < count; i++) {
            temp.push({
                position: new THREE.Vector3(
                    (Math.random() - 0.5) * 10,
                    (Math.random() - 0.5) * 10,
                    (Math.random() - 0.5) * 10
                ),
                velocity: new THREE.Vector3(
                    (Math.random() - 0.5) * 0.02,
                    (Math.random() - 0.5) * 0.02,
                    (Math.random() - 0.5) * 0.02
                ),
                scale: Math.random() * 0.5 + 0.5
            });
        }
        return temp;
    }, []);

    useFrame(() => {
        if (!mesh.current) return;

        particles.forEach((particle, i) => {
            // Update position
            particle.position.add(particle.velocity);

            // Bounce off boundaries
            if (Math.abs(particle.position.x) > 5) particle.velocity.x *= -1;
            if (Math.abs(particle.position.y) > 5) particle.velocity.y *= -1;
            if (Math.abs(particle.position.z) > 5) particle.velocity.z *= -1;

            dummy.position.copy(particle.position);
            dummy.scale.setScalar(particle.scale * 0.05);
            dummy.updateMatrix();
            mesh.current!.setMatrixAt(i, dummy.matrix);
        });

        mesh.current.instanceMatrix.needsUpdate = true;
    });

    return (
        <instancedMesh ref={mesh} args={[undefined, undefined, count]}>
            <sphereGeometry args={[1, 8, 8]} />
            <meshBasicMaterial color={theme === 'light' ? "#7c3aed" : "#00ffff"} transparent opacity={theme === 'light' ? 0.4 : 0.6} />
        </instancedMesh>
    );
}

function NetworkLines() {
    const linesRef = useRef<THREE.Group>(null);
    const { theme } = useTheme();

    useFrame((state) => {
        if (linesRef.current) {
            linesRef.current.rotation.y = state.clock.getElapsedTime() * 0.1;
        }
    });

    const lines = useMemo(() => {
        const temp = [];
        for (let i = 0; i < 20; i++) {
            const angle = (i / 20) * Math.PI * 2;
            const radius = 3;
            temp.push({
                start: new THREE.Vector3(
                    Math.cos(angle) * radius,
                    Math.sin(angle * 2) * 2,
                    Math.sin(angle) * radius
                ),
                end: new THREE.Vector3(0, 0, 0)
            });
        }
        return temp;
    }, []);

    return (
        <group ref={linesRef}>
            {lines.map((line, i) => {
                const points = [line.start, line.end];
                const geometry = new THREE.BufferGeometry().setFromPoints(points);

                return (
                    <line key={i} geometry={geometry}>
                        <lineBasicMaterial
                            color={theme === 'light' ? "#7c3aed" : "#00ffff"}
                            transparent
                            opacity={theme === 'light' ? 0.15 : 0.2}
                        />
                    </line>
                );
            })}
        </group>
    );
}

export default function Scene() {
    const { theme } = useTheme();
    
    const backgroundGradient = theme === 'light' 
        ? 'linear-gradient(to bottom, #e0e7ff, #f3e8ff)'
        : 'linear-gradient(to bottom, #0a1628, #020617)';

    return (
        <div className="fixed inset-0 -z-10">
            <Canvas
                camera={{ position: [0, 0, 5], fov: 50 }}
                style={{ background: backgroundGradient }}
            >
                {/* Lighting */}
                <ambientLight intensity={theme === 'light' ? 0.8 : 0.3} />
                <pointLight position={[5, 5, 5]} intensity={theme === 'light' ? 0.5 : 1} color={theme === 'light' ? "#7c3aed" : "#00ffff"} />
                <pointLight position={[-5, -5, -5]} intensity={theme === 'light' ? 0.3 : 0.5} color={theme === 'light' ? "#a855f7" : "#0066ff"} />
                <pointLight position={[0, 0, -5]} intensity={theme === 'light' ? 1 : 2} color={theme === 'light' ? "#9333ea" : "#00ccff"} />

                {/* Main components */}
                <LowPolyHead />
                <OrbitalRings />
                <ParticleField />
                <DataParticles />
                <NetworkLines />

                <OrbitControls
                    enableZoom={false}
                    enablePan={false}
                    autoRotate
                    autoRotateSpeed={0.3}
                    maxPolarAngle={Math.PI / 1.5}
                    minPolarAngle={Math.PI / 3}
                />
            </Canvas>
        </div>
    );
}
