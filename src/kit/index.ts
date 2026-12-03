// The only shared library. Search here before building anything. See /dev/kit for live examples.
export * from './tokens'
export * from './crescent'
// 3D parts
export { Arch, Door, Crescent, Pedestal, Bench, GlassCase, Plaque, RopeBarrier, Instanced, Spotlight, Floor, Visitor, Portrait, Dust, type DoorLook } from './three/parts'
export { Stage, NeuronVault } from './three/vault'
export { pearlMaterial, glassMaterial, brassMaterial, amberMaterial, accentMaterial, darkMaterial, velvetMaterial, floorMaterial } from './three/materials'
export { archFrameGeometry, archPanelGeometry, crescentGeometry, croissantGeometry, latheGeometry, tubeGeometry, taperedTubeGeometry, profiledTubeGeometry, roundedSlabGeometry } from './three/geometry'
export { Anchored, AnchorProjector } from './three/anchors'
export { Post, CodeEnvironment } from './three/post'
export { textTexture } from './three/textTexture'
// interface parts
export { Button, Panel, Label, MoonIcon, MoonProgress, Timer, MemoryText, Ticket } from './ui'
export { VanillaProject, type VanillaMount } from './VanillaProject'
// effects and hooks
export { glitch, playGlitch, forgetText } from './glitch'
export { useMemoryLevel, useSound, useInterval } from './hooks'
// the room contract
export { useRoom, type RoomContext, type RoomConfig, type RoomStage, type TrialResult, type ProjectProps, type TrialRoomModule } from '../core/roomContext'
export type { RoomQuiz, QuizQuestion } from '../core/quiz'
