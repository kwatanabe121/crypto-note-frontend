import { Box, Button } from "@mui/material";
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import {
  useGetVaultData,
  useVault,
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
  metadata: NodeMetadata;
}

interface VaultExplorerProps {
  vaultId: string;
  parentNodeId?: string;
}

export const VaultExplorer = ({ vaultId }: VaultExplorerProps) => {
  const navigate = useNavigate();
  const { vaultDataMap, vaultKeyDataMap } = useVault();
  const { getAndSetVaultData, getAndSetVaultKeyData } = useGetVaultData();
  const { getVaultChildren } = useVaultApi();
  const { decryptByVaultKey } = useVaultEncryption(vaultId);

  const [nodes, setNodes] = useState<NodeData[] | null>(null);
  const [open, setOpen] = useState(false);

  const vaultData = vaultDataMap.get(vaultId);
  const vaultKeyData = vaultData
    ? vaultKeyDataMap.get(vaultData.currentVaultKeyId)
    : undefined;

  useEffect(() => {
    if (!vaultData) {
      try {
        getAndSetVaultData(vaultId);
      } catch {
        navigate("/vault");
      }
    }

    if (vaultData && !vaultKeyData) {
      try {
        getAndSetVaultKeyData(vaultData.currentVaultKeyId);
      } catch {
        navigate("/vault");
      }
    }
  }, [
    vaultData,
    vaultKeyData,
    vaultId,
    getAndSetVaultData,
    getAndSetVaultKeyData,
    navigate,
  ]);

  const refresh = useCallback(async () => {
    const res = await getVaultChildren({ vaultId });
    const resNodes = await Promise.all(
      res.data.map(async (node) => {
        // メタデータの復号
        const metadataBuffer = await decryptByVaultKey(
          decodeBase64(node.metadataPayload),
        );
        const metadata = JSON.parse(
          new TextDecoder().decode(metadataBuffer),
        ) as NodeMetadata;

        const nodeData: NodeData = {
          ...node,
          metadata,
        };
        return nodeData;
      }),
    );

    setNodes(resNodes);
  }, [getVaultChildren, vaultId, decryptByVaultKey]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const onCreateNode = () => {
    setOpen(true);
  };

  return (
    <Box>
      <Box>
        <Link to="/vault">保管庫一覧画面</Link>
      </Box>

      <Box>{vaultKeyData?.vaultName}</Box>
      <Button variant="contained" onClick={onCreateNode}>
        新規
      </Button>
      <Box>
        {nodes === null
          ? "loading"
          : nodes.map((node) => {
              return <Box key={node.nodeId}>{node.metadata.name}</Box>;
            })}
      </Box>

      <CreateDirectoryDialog
        open={open}
        onClose={() => {
          setOpen(false);
        }}
        refresh={refresh}
        vaultId={vaultId}
      />
    </Box>
  );
};
