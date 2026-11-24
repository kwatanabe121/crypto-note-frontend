import type { NodeMetadata } from "./metadata";

export type NodeKind = "file" | "directory";

export interface NodeData {
  nodeId: string;
  vaultId: string;
  vaultKeyId: string;
  parentId: string | null;
  kind: NodeKind;
  createdAt: string;
  updatedAt: string | null;
  serialNumber: number;
  metadata: NodeMetadata | null;
}
