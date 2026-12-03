import type { TrialRoomModule } from '../../kit'
import { config } from './room.config'
import Scene from './Scene'
import Project from './Project'
import quiz from './quiz'

const room: TrialRoomModule = { config, Scene, Project, quiz }
export default room
