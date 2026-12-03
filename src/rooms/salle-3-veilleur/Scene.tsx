import { Crescent, GlassCase, Pedestal, Plaque, Spotlight, Stage, brassMaterial, glassMaterial, latheGeometry, roundedSlabGeometry, darkMaterial, type ProjectProps } from '../../kit'

// The 3D set of room 3: a conservator's workshop of glass, brass and sleeping instruments.
export default function Scene({ ctx }: ProjectProps) {
  const memory = ctx.unlock ? 1 : 0.8
  const flask = latheGeometry('flask', [[0, 0], [0.12, 0], [0.14, 0.08], [0.12, 0.2], [0.04, 0.28], [0.035, 0.4], [0, 0.4]], 24)
  return (
    <group>
      <Stage memory={memory}>
        {/* the Veilleur on its stand: the team builds the trial around it */}
        <Pedestal memory={memory} height={0.9} />
        <Crescent position={[0, 1.35, 0]} size={0.32} phase={0.2} color="#cfe6ff" glow={0.6} />
      </Stage>
      <group position={[-3.8, 0, -1.2]} rotation={[0, 0.9, 0]}>
        <mesh geometry={roundedSlabGeometry(2.2, 0.8, 0.08, 0.06)} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.9, 0]} material={darkMaterial()} castShadow />
        {[-0.9, 0.9].map((x) => (
          <mesh key={x} geometry={roundedSlabGeometry(0.08, 0.86, 0.7, 0.02)} position={[x, 0.43, 0]} material={brassMaterial(memory)} />
        ))}
        {[-0.6, -0.2, 0.3, 0.7].map((x, i) => (
          <mesh key={x} geometry={flask} material={glassMaterial(memory, 0.7)} position={[x, 0.95, (i % 2) * 0.15]} scale={0.8 + (i % 3) * 0.2} />
        ))}
      </group>
      <GlassCase position={[3.8, 0, -1.4]} memory={memory}>
        <mesh material={brassMaterial(memory)} position={[0, 0.25, 0]} rotation={[0.3, 0.5, 0]}><torusGeometry args={[0.22, 0.03, 12, 32]} /></mesh>
      </GlassCase>
      <Plaque position={[3.8, 1.2, -0.75]} title="Hygromètre de 1896" text="Il mesurait l’humidité avec un cheveu humain." width={0.6} memory={memory} />
      <Plaque position={[0, 0.9, -2.2]} rotation={[-0.5, 0, 0]} title="Le Veilleur" text="Objet inventé pour ce musée. Les mesures sont simulées." width={0.8} memory={memory} />
      <Spotlight position={[0, 6, 0]} target={[0, 1.2, 0]} intensity={32} angle={0.3} color="#e8e0ff" />
    </group>
  )
}
