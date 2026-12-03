import { Spotlight, Stage, darkMaterial, roundedSlabGeometry, type ProjectProps } from '../../kit'

// The 3D set of room 3: L'Atelier de Casse (temporary; the lead builds the real set in prompt 06).
// The wall made of the worst of the 2026 web stands behind the stage.
export default function Scene({ ctx }: ProjectProps) {
  const memory = ctx.unlock ? 1 : 0.8
  return (
    <group>
      <Stage memory={memory}>
        <group position={[0, 0, -1.6]}>
          {Array.from({ length: 18 }, (_, i) => (
            <mesh
              key={i}
              geometry={roundedSlabGeometry(0.9, 0.42, 0.18, 0.02)}
              position={[-1.9 + (i % 5) * 0.95 + (Math.floor(i / 5) % 2) * 0.47, 0.3 + Math.floor(i / 5) * 0.46, 0]}
              material={darkMaterial()}
              castShadow
            />
          ))}
        </group>
      </Stage>
      <Spotlight position={[2.5, 5, 2]} target={[0, 1, -1.6]} intensity={30} angle={0.4} color="#ffd9a0" />
    </group>
  )
}
