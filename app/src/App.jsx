import React, { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { ScrollControls } from '@react-three/drei'
import LoadingScreen from './components/LoadingScreen'
import Experience from './components/Exprience'

const App = () => {
  return (
    <>
      <LoadingScreen />
      <Canvas>
        <ScrollControls pages={6} damping={0.8} >
          <Suspense fallback={null}>
            <Experience />
          </Suspense>
        </ScrollControls>
      </Canvas>
    </>
  )
}

export default App