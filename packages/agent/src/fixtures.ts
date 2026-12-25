import { Schema } from 'effect'
import { Sample } from '@quorum/simulation/state'
import { NodeSample } from './node-metrics.ts'
import type { AgentMail } from './snapshot.ts'

export const sample = (users: number): Sample =>
  Schema.decodeSync(Sample)({
    users,
    demand: 1,
    served: 1,
    revenue: 0,
    burn: 0,
    latency: 1,
    p99: 1,
    apdex: 1,
    errors: 0,
  })

export const nodeSample = (time: number): NodeSample =>
  Schema.decodeSync(NodeSample)({
    time,
    inbound: 1,
    capacity: 2,
    utilization: 0.5,
    traffic: {},
    sources: [],
    limit: 'none',
    dropped: 0,
    refused: 0,
    down: false,
    disk: false,
    swapping: false,
    throttled: false,
    hitRatio: null,
    queue: null,
  })

export const mail = (id: number): AgentMail => ({
  id,
  sender: 'mentor',
  subject: 'Read this',
  time: 1,
  read: false,
  trashed: false,
  spam: false,
  phase: { _tag: 'Active' },
  actions: ['Reply'],
  entries: [],
})
