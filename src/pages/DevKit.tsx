// /dev/kit: every kit part, live, with its name and a line of code to copy.
import { Html } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import type { ReactNode } from 'react'
import { navigate } from '../core/router'
import {
  Arch, Bench, Button, Crescent, Door, Dust, Floor, GlassCase, Label, MoonIcon, MoonProgress, Panel, Pedestal, Plaque, Portrait,
  RopeBarrier, Spotlight, Stage, Ticket, Visitor, colors, NeuronVault, MemoryText,
} from '../kit'
import { OrbitControls } from '@react-three/drei'

const parts: { name: string; code: string; el: ReactNode }[] = [
  { name: 'Arch', code: '<Arch width={2} height={3.2} memory={1} />', el: <Arch width={1.4} height={2.2} /> },
  { name: 'Door', code: '<Door look="open" | "locked" | "ajar" | "shell" />', el: <Door width={1.1} height={2} look="ajar" /> },
  { name: 'Crescent', code: '<Crescent size={0.6} phase={0.2} glow={1} />', el: <Crescent position={[0, 1.2, 0]} size={0.6} /> },
  { name: 'Pedestal', code: '<Pedestal memory={1} />', el: <Pedestal /> },
  { name: 'Bench', code: '<Bench />', el: <Bench /> },
  { name: 'GlassCase', code: '<GlassCase>{exhibit}</GlassCase>', el: <GlassCase /> },
  { name: 'Plaque', code: '<Plaque title="…" text="…" />', el: <Plaque position={[0, 1, 0]} title="Croissant" text="Pâtisserie, 2046. Ne pas toucher." /> },
  { name: 'RopeBarrier', code: '<RopeBarrier points={[[x,z], …]} />', el: <RopeBarrier points={[[-0.8, 0], [0, 0.2], [0.8, 0]]} /> },
  { name: 'Spotlight', code: '<Spotlight position={…} target={…} />', el: <><Spotlight position={[0, 2.5, 0.6]} target={[0, 0, 0]} /><Pedestal /></> },
  { name: 'Portrait', code: '<Portrait turned />', el: <Portrait position={[0, 1.2, 0]} turned={false} /> },
  { name: 'Visitor', code: '<Visitor />', el: <Visitor /> },
  { name: 'Stage', code: '<Stage>{project}</Stage>', el: <Stage radius={0.9} /> },
  { name: 'Floor + Dust', code: '<Floor radius={…} /> <Dust />', el: <><Floor radius={1} /><Dust radius={1} height={2} count={60} /></> },
  { name: 'NeuronVault', code: '<NeuronVault radius={7} accent={…}>…</NeuronVault>', el: <group scale={0.25}><NeuronVault radius={4} height={5} ribs={8} dust={false} /></group> },
]

export default function DevKit() {
  const cols = 5
  return (
    <main className="page devkit">
      <h1>Le kit</h1>
      <p>Tout vient de <code>import {'{ … }'} from '../../kit'</code>. Cherchez ici avant de construire. S’il manque quelque chose, demandez au lead.</p>
      <div className="devkit__canvas">
        <Canvas camera={{ position: [6, 7, 16], fov: 40 }}>
          <color attach="background" args={[colors.night]} />
          <ambientLight intensity={0.5} />
          <directionalLight position={[5, 8, 5]} intensity={1.2} />
          <OrbitControls target={[6, 0.8, 4]} />
          {parts.map((p, i) => (
            <group key={p.name} position={[(i % cols) * 3, 0, Math.floor(i / cols) * 4]}>
              {p.el}
              <Html position={[0, -0.25, 0.9]} center>
                <div className="devkit__label"><strong>{p.name}</strong><code>{p.code}</code></div>
              </Html>
            </group>
          ))}
        </Canvas>
      </div>
      <h2>Interface</h2>
      <div className="devkit__ui">
        <div><Button>Button</Button> <Button variant="primary">variant="primary"</Button> <Button variant="quiet">variant="quiet"</Button></div>
        <div><Label>Label</Label> <Label tone="amber">tone="amber"</Label> <Label tone="accent">Imaginé</Label></div>
        <div><MoonIcon phase={0.2} size={40} /> <MoonProgress phase={0.6} label="MoonProgress" /></div>
        <Panel title="Panel"><p>{'<Panel title="…" onClose={…}>…</Panel>'}</p></Panel>
        <Ticket><MemoryText text="<Ticket> et <MemoryText text=… /> (perd des lettres pendant un glitch)" /></Ticket>
        <ul>
          <li><code>const ctx = useRoom()</code> ou la prop <code>ctx</code> : <code>ctx.complete()</code>, <code>ctx.speak('s1-3')</code>, <code>ctx.say('…')</code>, <code>ctx.glitch('trace')</code>, <code>ctx.askAI('croupier', input)</code>, <code>ctx.exit()</code></li>
          <li><code>{'<VanillaProject mount={(el, ctx) => cleanup} ctx={ctx} />'}</code> pour du JavaScript sans React</li>
          <li><code>useMemoryLevel(roomId)</code>, <code>useSound()('chime')</code>, <code>useInterval(fn, ms)</code></li>
          <li>Matériaux partagés : <code>pearlMaterial(memory)</code>, <code>glassMaterial()</code>, <code>brassMaterial()</code>, <code>amberMaterial()</code>, <code>velvetMaterial(hex)</code></li>
          <li>Géométries : <code>latheGeometry(key, profil)</code>, <code>tubeGeometry(key, points, r)</code>, <code>roundedSlabGeometry(w, h, d, r)</code></li>
        </ul>
      </div>
      <Button onClick={() => navigate('/dev')}>Retour</Button>
    </main>
  )
}
