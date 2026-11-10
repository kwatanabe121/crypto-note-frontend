import { Box, Button } from "@mui/material";
import { useCallback, useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import type { LatestNodeRevision } from "@/api/vault-dto";
import {
  useVaultDataRequired,
  useVaultEncryption,
} from "@/contexts/vault-context";
import { decodeBase64 } from "@/core/crypto/base64";
import type { NodeMetadata } from "@/core/data/metadata";
import type { NodeKind } from "@/core/data/node";
import { useVaultApi } from "@/hooks/api-hooks";
import { CreateDirectoryDialog } from "./create-directory-dialog";

interface NodeData {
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

interface VaultExplorerProps {
  key: string;
  vaultId: string;
  nodeId?: string;
}

export const VaultExplorer = ({ vaultId, nodeId }: VaultExplorerProps) => {
  const navigate = useNavigate();
  const { vaultKeyData } = useVaultDataRequired(vaultId);
  const { getVaultChildren, getNodeChildren, getNode } = useVaultApi();
  const { decryptByVaultKey } = useVaultEncryption(vaultId);

  const [nodeData, setNodeData] = useState<LatestNodeRevision | null>(null);

  const [nodes, setNodes] = useState<NodeData[] | null>(null);
  const [open, setOpen] = useState(false);

  const refresh = useCallback(async () => {
    let nodeRevisions: LatestNodeRevision[];
    if (nodeId) {
      // 子ノード一覧を取得
      const res = await getNodeChildren({ nodeId });
      nodeRevisions = res.data;
    } else {
      // 保管庫rootを取得
      const res = await getVaultChildren({ vaultId });
      nodeRevisions = res.data;
    }

    const resNodes = await Promise.all(
      nodeRevisions.map(async (node) => {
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
      }),
    );

    setNodes(resNodes);
  }, [getVaultChildren, getNodeChildren, vaultId, nodeId, decryptByVaultKey]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    (async () => {
      if (nodeId) {
        const res = await getNode({ nodeId });
        setNodeData(res.data);
      }
    })();
  }, [nodeId, getNode]);

  const onGoUp = () => {
    if (!nodeId) {
      navigate(`/vault`);
    }

    if (!nodeData) {
      return;
    } else if (nodeData.parentId) {
      navigate(`/vault/${vaultId}/node/${nodeData.parentId}`);
    } else {
      navigate(`/vault/${vaultId}`);
    }
  };

  const onCreateNode = () => {
    setOpen(true);
  };

  if (nodeId && !nodeData) {
    return null;
  }

  if (nodeData?.vaultId && nodeData.vaultId !== vaultId) {
    return <Navigate to={`/vault/${vaultId}`} />;
  }

  return (
    <Box>
      <Box>{vaultKeyData?.vaultName}</Box>
      <Box>
        <Button onClick={onGoUp} variant="outlined">
          {nodeId ? "親フォルダ" : "保管庫一覧"}
        </Button>
      </Box>
      <Button variant="contained" onClick={onCreateNode}>
        新規
      </Button>
      <Box>
        {nodes === null
          ? "loading"
          : nodes.map((node) => {
              return (
                <Box key={node.nodeId}>
                  <Link to={`/vault/${vaultId}/node/${node.nodeId}`}>
                    {node.metadata?.name ?? node.nodeId}
                  </Link>
                </Box>
              );
            })}
      </Box>

      <CreateDirectoryDialog
        open={open}
        onClose={() => {
          setOpen(false);
        }}
        refresh={refresh}
        vaultId={vaultId}
        nodeId={nodeId}
      />
    </Box>
  );
};
