import { isAnthropicConfigured } from './llmService'
import { createSalle2Server } from './server'

const port = Number(process.env.PORT ?? 3001)
const server = createSalle2Server()

server.listen(port, () => {
  const mode = isAnthropicConfigured() ? 'Anthropic Claude' : 'Moteur médico-légal local (sans clé API)'
  console.log(`[salle-2] Inspecteur Turing-46 prêt sur http://localhost:${port} (${mode})`)
})
