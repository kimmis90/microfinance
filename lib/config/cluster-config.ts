import { NodeInstanceInfo, ClusterMode } from '@/lib/types/distributed-architecture';
import { sandbox } from '@/lib/testing/sandbox';

export const DEFAULT_CLUSTER_ID = process.env.CLUSTER_ID ?? 'sandbox-cluster';

export function getClusterMode(): ClusterMode {
  const raw = process.env.CLUSTER_MODE?.toLowerCase();
  if (raw === 'clustered' || raw === 'standalone' || raw === 'sandbox') {
    return raw as ClusterMode;
  }
  return 'sandbox';
}

export function isSandboxCluster(): boolean {
  return getClusterMode() === 'sandbox';
}

export function createNodeInstanceInfo(): NodeInstanceInfo {
  sandbox.assertSandboxMode();

  const nodeId = process.env.NODE_ID ?? `node_${process.env.HOSTNAME ?? 'local'}_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
  return {
    nodeId,
    serviceName: process.env.npm_package_name ?? 'microfinance-service',
    clusterId: DEFAULT_CLUSTER_ID,
    host: process.env.HOSTNAME ?? 'localhost',
    instanceType: process.env.INSTANCE_TYPE ?? 'sandbox-instance',
    region: process.env.CLUSTER_REGION ?? 'local',
    startedAt: new Date(),
    clusterMode: getClusterMode(),
    metadata: {
      sandbox: true,
      environment: process.env.NODE_ENV ?? 'development',
    },
  };
}
