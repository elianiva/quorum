import type { Messages } from '../messages.ts'

export const inspectorWs: Messages['inspectorWs'] = {
  runtime: 'Environnement d’exécution',
  holdsNoConnectionsPickARuntime: (p0) =>
    `${p0} ne garde aucune connexion. Choisissez un runtime qui en garde.`,
  holdsAboutConnections: (p0) => `Garde environ ${p0} connexions.`,
  clients: 'Clients',
  noPresence: 'Sans présence',
  presence: 'Présence',
  reconnectAtOnce: 'Reconnexion immédiate',
  backoffWithJitter: 'Recul avec gigue',
  oneBox: 'Une boîte',
  clustered: 'En grappe',
  boxesShareAPubSubBackbone:
    'Les boîtes partagent un bus pub/sub : chaque palier ajoute de la place.',
  oneBoxTakesEveryConnectionLarger:
    'Une seule boîte prend toutes les connexions : les paliers plus grands ajoutent du coût et pas de place.',
  connections: 'Connexions',
  messages: 'Messages',
  latency: 'Latence',
  dropped: 'Rejetées',
  burn: 'Dépenses',
}
