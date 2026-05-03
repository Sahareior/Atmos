import { Environment, Sphere } from '@react-three/drei'
import { Gradient, LayerMaterial } from "lamina";
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'

import * as THREE from "three";


const Backgrounds = ({ scrollColorRef }) => {
    const gradientRef = useRef()

    useFrame(() => {
        if (gradientRef.current && scrollColorRef?.current) {
            gradientRef.current.colorA = scrollColorRef.current
        }
    })

    return (
        <>
            <Environment files="https://cdn.jsdelivr.net/gh/pmndrs/drei-assets@master/hdri/venice_sunset_1k.hdr"
            />
            <ambientLight intensity={1} />
            <directionalLight position={[10, 10, 10]} intensity={0.5} />
            <Sphere scale={[100, 100, 100]} rotation-y={Math.PI / 2} >
                <LayerMaterial
                    color={"#ffffff"}
                    lighting="physical"
                    transmission={1}
                    side={THREE.BackSide}
                    fog={false}
                >
                    <Gradient
                        ref={gradientRef}
                        colorA={"#357ca1"}
                        colorB={"white"}
                        axes={"y"}
                        start={0}
                        end={-0.5}
                    />
                </LayerMaterial>
            </Sphere>
        </>
    )
}

export default Backgrounds