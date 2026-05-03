import { Text } from '@react-three/drei'
import React, { useMemo } from 'react'

const TextSection = ({ title, subtitle, ...props }) => {
  const isMobile = useMemo(() => window.innerWidth < 768, [])

  const titleSize = isMobile ? 0.22 : 0.5
  const subtitleSize = isMobile ? 0.12 : 0.2
  const maxW = isMobile ? 1.2 : 2.5
  const anchor = isMobile ? "center" : "left"

  return (
    <group {...props}>
      {title && (
        <Text
          color="white"
          anchorX={anchor}
          anchorY="bottom"
          fontSize={titleSize}
          maxWidth={maxW}
          lineHeight={1}
          fog={true}
        >
          {title}
        </Text>
      )}
      {subtitle && (
        <Text
          color="white"
          anchorX={anchor}
          anchorY="top"
          fontSize={subtitleSize}
          maxWidth={maxW}
          fog={true}
        >
          {subtitle}
        </Text>
      )}
    </group>
  )
}

export default TextSection