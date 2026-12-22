import { hall, renderLayer, type Layer } from './foley.ts'

export type FoleyJob =
  | Readonly<{ kind: 'layer'; layer: Layer; rate: number; ring: number }>
  | Readonly<{ kind: 'hall'; rate: number }>
/** One array of samples per channel. */
export type FoleyReply = ReadonlyArray<Float32Array<ArrayBuffer>>

const scope = globalThis as unknown as {
  onmessage: ((event: MessageEvent<FoleyJob>) => void) | null
  postMessage: (message: FoleyReply, transfer: Array<Transferable>) => void
}

scope.onmessage = ({ data }) => {
  const channels =
    data.kind === 'hall' ? hall(data.rate) : [renderLayer(data.layer, data.rate, data.ring)]
  scope.postMessage(
    channels,
    channels.map((samples) => samples.buffer),
  )
}
