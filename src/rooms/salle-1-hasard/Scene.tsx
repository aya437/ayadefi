import { Bench, GlassCase, Pedestal, Plaque, RopeBarrier, Spotlight, Stage, Visitor, latheGeometry, velvetMaterial, brassMaterial, colors, type ProjectProps } from '../../kit'

// The 3D set of room 1: Le Salon de la Roulette (temporary; the lead builds the real set in prompt 06).
export default function Scene({ ctx }: ProjectProps) {
  const memory = ctx.unlock ? 1 : 0.8
  return (
    <group>
      <Stage memory={memory}>
        {/* the table: your project lives here */}
        <mesh geometry={latheGeometry('card-table', [[0, 0], [0.25, 0], [0.12, 0.1], [0.1, 0.72], [1.2, 0.74], [1.25, 0.8], [0, 0.8]], 48)} material={brassMaterial(memory)} castShadow />
        <mesh position={[0, 0.81, 0]} rotation={[-Math.PI / 2, 0, 0]} material={velvetMaterial(colors.velvet)}>
          <circleGeometry args={[1.18, 48]} />
        </mesh>
      </Stage>
      <Spotlight position={[0, 6, 0]} target={[0, 0.8, 0]} intensity={40} angle={0.35} />
      <Bench position={[-4.2, 0, 1.5]} rotation={[0, Math.PI / 2.4, 0]} memory={memory} />
      <Bench position={[4.2, 0, 1.5]} rotation={[0, -Math.PI / 2.4, 0]} memory={memory} />
      <RopeBarrier points={[[-2.6, -2.2], [-1.2, -2.6], [1.2, -2.6], [2.6, -2.2]]} memory={memory} />
      {/* a roulette wheel under glass, honest odds on its plaque */}
      <GlassCase position={[4.6, 0, -2.4]} memory={memory}>
        <mesh position={[0, 0.12, 0]} geometry={latheGeometry('roulette', [[0, 0], [0.3, 0], [0.32, 0.05], [0.26, 0.08], [0.05, 0.1], [0.02, 0.2], [0, 0.2]], 37)} material={brassMaterial(memory)} />
      </GlassCase>
      <Plaque position={[4.6, 1.2, -1.75]} title="Roulette de 1952" text="37 cases. La banque gagne 1 fois sur 37. Ici, on ne mise jamais d’argent." width={0.6} memory={memory} />
      <Pedestal position={[-4.6, 0, -2.4]} memory={memory} />
      <Plaque position={[-4.6, 1.25, -2.4]} rotation={[-0.5, 0.6, 0]} title="Le Salon de la Roulette" text="On y gagne des années, jamais de l’argent." width={0.7} memory={memory} />
      <Visitor position={[-2.8, 0, 3.6]} rotation={[0, 2.6, 0]} />
    </group>
  )
}
