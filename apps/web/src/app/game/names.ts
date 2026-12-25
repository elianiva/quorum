import type {
  ComponentId,
  FeatureId,
  IncidentId,
  RequestKind,
  ResearchId,
  TaskId,
} from '@quorum/simulation/catalog'
import type { Service, Team, WorkItem } from '@quorum/simulation/state'
import type { Messages } from '@/i18n/messages.ts'
import { serviceNameIn } from '@/i18n/refusal.ts'

export const teamName = (t: Messages, team: Team): string => {
  if (team.id === 'core' && team.name === 'Core') return t.team.coreTeam
  const numbered = /^Team (\d+)$/.exec(team.name)
  return numbered ? t.team.teamN(Number(numbered[1])) : team.name
}

export const serviceName = (t: Messages, service: Service): string => serviceNameIn(t, service.name)

export const workItemName = (t: Messages, item: WorkItem): string => {
  if (item.kind === 'feature') return t.catalog.features[item.ref as FeatureId]?.name ?? item.ref
  if (item.kind === 'iterate')
    return t.team.iterationOf(t.catalog.features[item.ref as FeatureId]?.name ?? item.ref)
  if (item.kind === 'task') {
    const name = t.catalog.tasks[item.ref as TaskId]?.name ?? item.ref
    return item.ref === 'runbook' && item.target
      ? t.team.runbookItem(
          name,
          t.catalog.incidents[item.target as IncidentId]?.name ?? item.target,
        )
      : name
  }
  if (item.kind === 'patch') {
    const component = t.catalog.components[item.target as ComponentId]
    return component ? t.team.patchOf(component.name) : t.team.patchDesign
  }
  if (item.kind === 'spike')
    return t.team.spikeOf(t.catalog.research[item.ref as ResearchId]?.name ?? item.ref)
  if (item.kind === 'lever')
    return t.levers.item(
      t.catalog.pools[item.ref as RequestKind]?.label ?? item.ref,
      item.step ?? 1,
    )
  if (item.kind === 'split') return t.team.splitAService
  if (item.kind === 'move' && item.ref === 'setup') return t.team.setUpService(item.target ?? '')
  if (item.kind === 'move')
    return item.ref === 'auth'
      ? t.team.moveAuthInHouse
      : item.ref === 'reshard'
        ? t.team.reshardDatabase
        : t.team.changeDatabaseEngine
  return t.team.migrationStep(item.ref.slice(5))
}

export const perMinute = (rate: number): string => {
  const value = rate * 60
  return value < 10 ? value.toFixed(1) : String(Math.round(value))
}
