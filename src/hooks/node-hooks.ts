import { useCallback } from "react";
import type { LatestNodeRevision } from "@/api/vault-dto";
import { useVaultEncryption } from "@/contexts/vault-context";
import { decodeBase64 } from "@/core/crypto/base64";
import type { NodeMetadata } from "@/core/data/metadata";
import type { NodeData } from "@/core/data/node";

export const useNodeDataConversion = (vaultId: string) => {
  const { decryptByVaultKey } = useVaultEncryption(vaultId);

  const latestNodeRevisionToNodeData = useCallback(
    async (node: LatestNodeRevision) => {
      let metadata: NodeMetadata | null = null;
      if (node.metadataPayload) {
        // メタデータの復号
        const metadataBuffer = await decryptByVaultKey(
          decodeBase64(node.metadataPayload),
        );
        metadata = JSON.parse(
          new TextDecoder().decode(metadataBuffer),
        ) as NodeMetadata;
      }

      const nodeData: NodeData = {
        ...node,
        metadata,
      };

      return nodeData;
    },
    [decryptByVaultKey],
  );

  return { latestNodeRevisionToNodeData };
};
