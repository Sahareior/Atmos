
import React, { useMemo, useRef } from 'react'
import Backgrounds from './Backgrounds'
import { Float, PerspectiveCamera, useScroll } from '@react-three/drei'
import { Airplane } from './Airplane'
import * as THREE from "three"
import { Cloud } from './Cloud'
import { useFrame } from '@react-three/fiber'
import TextSection from './TextSection'

const Exprience = () => {

    const LINE_NB_POINTS = 12000;
    const NB_CLOUDS = 20;

    const curve = useMemo(() => {
        return new THREE.CatmullRomCurve3(
            [
                new THREE.Vector3(0, 0, 0),
                new THREE.Vector3(0, 0, -10),
                new THREE.Vector3(-2, 0, -20),
                new THREE.Vector3(-3, 0, -30),
                new THREE.Vector3(0, 0, -40),
                new THREE.Vector3(5, 0, -50),
                new THREE.Vector3(7, 0, -60),
                new THREE.Vector3(5, 0, -70),
                new THREE.Vector3(0, 0, -80),
                new THREE.Vector3(0, 0, -90),
                new THREE.Vector3(0, 0, -100),
                new THREE.Vector3(-5, 0, -110),
                new THREE.Vector3(-8, 0, -120),
                new THREE.Vector3(-5, 0, -130),
                new THREE.Vector3(0, 0, -140),
                new THREE.Vector3(5, 0, -150),
                new THREE.Vector3(8, 0, -160),
                new THREE.Vector3(5, 0, -170),
                new THREE.Vector3(0, 0, -180),
                new THREE.Vector3(0, 0, -190),
                new THREE.Vector3(0, 0, -200),
            ],

            false, "catmullrom", 0.5)
    }, [])

    const LinePoints = useMemo(() => {
        return curve.getPoints(LINE_NB_POINTS)
    }, [curve])

    const shape = useMemo(() => {
        const shape = new THREE.Shape()
        shape.moveTo(0, -0.04)
        shape.lineTo(0, 0.4)
        return shape
    }, [curve])

    const isMobile = useMemo(() => window.innerWidth < 768, [])
    const textX = isMobile ? 0 : 1.5

    const textSections = useMemo(() => {
        return [
            {
                title: "Welcome to the Sky",
                subtitle: "Scroll to begin your journey",
                position: curve.getPointAt(0.1).clone().add(new THREE.Vector3(textX, 0.5, 0))
            },
            {
                title: "Climb Higher",
                subtitle: "Feel the wind in your wings",
                position: curve.getPointAt(0.3).clone().add(new THREE.Vector3(isMobile ? 0 : -1.5, 0.5, 0))
            },
            {
                title: "Endless Horizons",
                subtitle: "There's no limit to where you can go",
                position: curve.getPointAt(0.6).clone().add(new THREE.Vector3(textX, 1.0, 10))
            },
            {
                title: "Final Destination",
                subtitle: "You have arrived",
                position: curve.getPointAt(0.9).clone().add(new THREE.Vector3(isMobile ? 0 : -1.5, 0.5, 0))
            },
        ]
    }, [curve, isMobile, textX])

    const clouds = useMemo(() => {
        const clouds = []
        for (let i = 0; i < NB_CLOUDS; i++) {
            clouds.push({
                position: curve.getPointAt(i / NB_CLOUDS).clone().add(
                    new THREE.Vector3(
                        Math.random() * 10 - 5, // x: -5 to 5
                        Math.random() * 4 - 2, // y: -2 to 2
                        Math.random() * 10 - 5 // z: -5 to 5
                    )
                ),
                scale: [
                    0.3 + Math.random() * 0.2,
                    0.3 + Math.random() * 0.2,
                    0.3 + Math.random() * 0.2,
                ],
                rotation: [0, Math.random() * Math.PI * 2, 0],
            })
        }
        return clouds
    }, [curve])

    const cameraGroup = useRef()
    const airplane = useRef()
    const fogRef = useRef()
    const scroll = useScroll()

    // Shared color ref — mutated imperatively each frame, no re-renders
    const scrollColorRef = useRef(new THREE.Color("#357ca1"))

    // Color stops along the scroll journey
    const colorStops = useMemo(() => ([
        { at: 0.0, color: new THREE.Color("#357ca1") },  // sky blue
        { at: 0.5, color: new THREE.Color("#a13555") },  // warm sunset
        { at: 1.0, color: new THREE.Color("#1a1a2e") },  // deep twilight
    ]), [])

    // Temp color for interpolation (avoids GC)
    const tmpColor = useMemo(() => new THREE.Color(), [])

    // Reusable temp objects — avoids GC pressure from allocating every frame
    const targetAirplaneQuaternion = useMemo(() => new THREE.Quaternion(), []);
    const targetCameraQuaternion = useMemo(() => new THREE.Quaternion(), []);
    const tmpEuler = useMemo(() => new THREE.Euler(), []);

    useFrame((_state, delta) => {
        // Clamp delta to prevent large jumps from frame spikes
        const d = Math.min(delta, 1 / 60);

        const curPointIndex = Math.min(
            Math.round(scroll.offset * LinePoints.length),
            LinePoints.length - 1
        )
        const curPoint = LinePoints[curPointIndex]
        const pointAhead = LinePoints[Math.min(curPointIndex + 1, LinePoints.length - 1)]

        const xDisplacement = (pointAhead.x - curPoint.x) * 50

        const angleRotation = (xDisplacement < 0 ? 1 : -1) *
            Math.min(Math.abs(xDisplacement), Math.PI * 3);

        tmpEuler.set(
            airplane.current.rotation.x,
            airplane.current.rotation.y,
            angleRotation
        );
        targetAirplaneQuaternion.setFromEuler(tmpEuler);

        tmpEuler.set(
            cameraGroup.current.rotation.x,
            angleRotation,
            cameraGroup.current.rotation.z
        );
        targetCameraQuaternion.setFromEuler(tmpEuler);

        airplane.current.quaternion.slerp(targetAirplaneQuaternion, d * 2);
        cameraGroup.current.quaternion.slerp(targetCameraQuaternion, d * 2);

        cameraGroup.current.position.lerp(curPoint, d * 24);

        // --- Scroll-driven color interpolation ---
        const t = scroll.offset; // 0 → 1

        // Find the two color stops we're between
        let startStop = colorStops[0];
        let endStop = colorStops[colorStops.length - 1];
        for (let i = 0; i < colorStops.length - 1; i++) {
            if (t >= colorStops[i].at && t <= colorStops[i + 1].at) {
                startStop = colorStops[i];
                endStop = colorStops[i + 1];
                break;
            }
        }

        const segmentT = (t - startStop.at) / (endStop.at - startStop.at);
        tmpColor.lerpColors(startStop.color, endStop.color, segmentT);

        // Update shared color ref (read by Backgrounds via useFrame)
        scrollColorRef.current.copy(tmpColor);

        // Update fog color directly — no setState
        if (fogRef.current) {
            fogRef.current.color.copy(tmpColor);
        }
    })




    return (
        <>
            <fogExp2 ref={fogRef} attach="fog" args={["#357ca1", 0.1]} />
            <group ref={cameraGroup}>
                <Backgrounds scrollColorRef={scrollColorRef} />
                <PerspectiveCamera
                    fov={30}
                    makeDefault

                    position={[0, 0, 5]}
                />
                <group ref={airplane}>
                    <Float floatIntensity={2} speed={2}>
                        <Airplane
                            rotation-y={Math.PI / 2}
                            scale={[0.2, 0.2, 0.2]}
                            position-y={0.1}
                        />
                    </Float>
                </group>
            </group>

            <group position-y={-2}>
                <mesh>
                    <extrudeGeometry
                        args={[
                            shape,
                            {
                                steps: LINE_NB_POINTS,
                                bevelEnabled: false,
                                extrudePath: curve,
                            }
                        ]}
                    />
                </mesh>
            </group>

            {textSections.map((section, index) => (
                <TextSection key={index} {...section} />
            ))}
            {/* CLOUDS */}
            {clouds.map((cloud, index) => (
                <Cloud key={index} opacity={0.5} {...cloud} />
            ))}



        </>
    )
}

export default Exprience