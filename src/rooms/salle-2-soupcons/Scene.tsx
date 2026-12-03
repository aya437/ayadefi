import { useMemo } from 'react'
import { Portrait, Spotlight, Stage, Visitor, brassMaterial, darkMaterial, roundedSlabGeometry, tubeGeometry, velvetMaterial, type ProjectProps } from '../../kit'

const photos: [number, number][] = [[-1.6, 2.6], [-0.6, 3.1], [0.5, 2.4], [1.5, 3.0], [-1.1, 1.8], [1.1, 1.7]]

// The 3D set of room 2: a film-noir office. One lamp, two chairs, a wall of photos joined by red thread.
export default function Scene({ ctx }: ProjectProps) {
  const memory = ctx.unlock ? 1 : 0.8
  const thread = useMemo(() => tubeGeometry('red-thread', photos.map(([x, y]) => [x, y, 0.06]), 0.012, 80, 4), [])
  return (
    <group>
      <Stage memory={memory}>
        {/* desk and two chairs: replace with your project if you like */}
        <mesh geometry={roundedSlabGeometry(1.8, 0.9, 0.06, 0.08)} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.76, 0]} material={darkMaterial()} castShadow />
        {[-0.75, 0.75].map((x) => (
          <mesh key={x} geometry={roundedSlabGeometry(0.06, 0.74, 0.8, 0.02)} position={[x, 0.37, 0]} material={darkMaterial()} />
        ))}
        <group position={[0.55, 0.79, -0.15]}>
          <mesh material={brassMaterial(memory)} position={[0, 0.2, 0]}><cylinderGeometry args={[0.015, 0.015, 0.4, 8]} /></mesh>
          <mesh material={brassMaterial(memory)} position={[0, 0.42, 0]} rotation={[0.4, 0, 0]}><coneGeometry args={[0.12, 0.14, 16, 1, true]} /></mesh>
          <pointLight position={[0, 0.35, 0.05]} color="#ffcf8a" intensity={3} distance={4} />
        </group>
        {[-1.2, 1.2].map((z) => (
          <mesh key={z} geometry={roundedSlabGeometry(0.5, 0.5, 0.06, 0.05)} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.48, z]} material={velvetMaterial('#1b2a2a')} />
        ))}
      </Stage>
      <group position={[0, 0, -5.4]}>
        {photos.map(([x, y], i) => <Portrait key={i} turned={false} position={[x, y, 0]} width={0.55} height={0.4} memory={memory} />)}
        <mesh geometry={thread}><meshStandardMaterial color="#b3242a" emissive="#5a0f12" /></mesh>
      </group>
      <Spotlight position={[0, 5.5, 1]} target={[0, 0.9, 0]} intensity={28} angle={0.3} color="#ffe2b8" />
      <Visitor position={[3.4, 0, -3]} rotation={[0, -0.8, 0]} />
    </group>
  )
}
