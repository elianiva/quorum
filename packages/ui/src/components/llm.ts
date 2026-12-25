import { type ComponentView } from './shared.ts'

export const llm: ComponentView = {
  rows: ({ inbound, capacity, latency }) => {
    return [{ ...inbound, name: 'Prompts' }, capacity, latency]
  },
}
