export const inspectorDatabase = {
  topology: 'Topology',
  singlePrimary: 'Single primary',
  sharded: 'Sharded',
  multiLeader: 'Multi-leader',
  onePrimaryAReadReplicaIs: 'One primary: a Read Replica is what takes the reads off it.',
  topologySharded:
    'Sharded: each Database holds its partition of the rows. Keep transactions inside one shard where you can; a cross-shard transaction fails on any shard it touches, and reports read them all.',
  topologyMulti:
    'Multi-leader: every Database holds every row and takes writes. Certification drops conflicting writes, first commit wins.',
  topologySingle:
    'Single primary: one Database takes writes, a Read Replica takes reads. A box turns two or more Databases into one Data Group.',
  leader: 'Primary',
  dataGroup: 'Data Group',
  readReplicas: 'Read Replicas',
  noReadReplicas: 'None. Link a Read Replica into this Database to take reads off it.',
  secondDatabaseFollows:
    'Box this Database with another to make a Data Group. The group holds its rows one way.',
  promote: 'Promote to primary',
  promoteNote:
    'The replica becomes the primary and the old primary its replica. An asynchronous replica still held writes in flight, so promotion loses them; a synchronous one loses none.',
  shards: 'Shards',
  shardKey: 'Shard key',
  reports: 'Reports',
  scanTheTable: 'Scan the table',
  materializedView: 'Materialized view',
  halfTheScanCPUAndThe: 'Half the scan CPU, and the figures are as old as the last refresh.',
  everyReportScansTheTableItself:
    'Every report scans the table itself. Research Materialized views to store one.',
  retention: 'Retention',
  oldRowsMoveToCheapStorage:
    'Old rows move to cheap storage: the bill falls, and a report waits on the restore.',
  oldRowsAreGoneTheBill:
    'Old rows are gone: the bill falls, and a report rebuilds its figures at three times the scan.',
  everyRowStaysOnTheFast: 'Every row stays on the fast tier and bills for it.',
  backups: 'Backups',
  noBackupALostTableIs: 'No backup: a lost table is lost for good.',
  aRestoreFailedThisBackupWould:
    'A restore failed: this backup would lose everything. Drill it again.',
  thisBackupRestoresDrillItAgain:
    'This backup restores. Drill it again after a change, or research Restore drills.',
  restoreDrillDH: (p0: string | number | null) => `Restore drill · ${p0} DH`,
  theBusiestShardTakes: (
    hot: string | number,
    cross: string | number,
    cpu: string | number,
    scatter: string | number,
  ) =>
    `The busiest shard takes ${hot}% of the writes. ${cross}% of transactions span shards, so they cost up to 3× and can fail on any shard. Reports and searches touch every shard: +${cpu}% CPU and +${scatter}.`,
  usersInOtherRegionsWait: (wait: string | number) => `Users in other regions wait ${wait} more.`,
  writesDivideAcross: (shards: string | number, devHours: string | number) =>
    `Writes divide across ${shards} shards, and each one bills. Changing the count or the key takes ${devHours} Dev Hours and a copy of the data that halves the volume's IOPS.`,
}
