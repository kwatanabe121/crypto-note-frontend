import { Box, Button } from "@mui/material";
import { useSnackbar } from "notistack";
import { useCallback, useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import type { LatestNodeRevision } from "@/api/vault-dto";
import { useLoading } from "@/contexts/loading-context";
import { useVaultDataRequired } from "@/contexts/vault-context";
import type { NodeData, NodeKind } from "@/core/data/node";
import { useVaultApi } from "@/hooks/api-hooks";
import { useNodeDataConversion } from "@/hooks/node-hooks";
import { CreateNodeDialog } from "./create-node-dialog";

interface VaultExplorerProps {
  vaultId: string;
  nodeData?: NodeData;
}

interface CreateNewNodeDialogProps {
  open: boolean;
  kind: NodeKind;
}

export const VaultExplorer = ({ vaultId, nodeData }: VaultExplorerProps) => {
  const navigate = useNavigate();
  const { vaultKeyData } = useVaultDataRequired(vaultId);
  const { getVaultChildren, getNodeChildren } = useVaultApi();
  const { latestNodeRevisionToNodeData } = useNodeDataConversion(vaultId);
  const { withLoading } = useLoading();
  const { enqueueSnackbar } = useSnackbar();

  const [nodes, setNodes] = useState<NodeData[] | null>(null);
  const [dialogProps, setDialogProps] = useState<CreateNewNodeDialogProps>({
    open: false,
    kind: "directory",
  });

  const refresh = useCallback(async () => {
    await withLoading(async () => {
      try {
        let nodeRevisions: LatestNodeRevision[];
        if (nodeData) {
          // 子ノード一覧を取得
          const res = await getNodeChildren({ nodeId: nodeData.nodeId });
          nodeRevisions = res.data;
        } else {
          // 保管庫rootを取得
          const res = await getVaultChildren({ vaultId });
          nodeRevisions = res.data;
        }

        const resNodes = await Promise.all(
          nodeRevisions.map(async (node) => {
            return await latestNodeRevisionToNodeData(node);
          }),
        );

        setNodes(resNodes);
      } catch {
        enqueueSnackbar({
          message: "フォルダの内容の取得に失敗しました",
          variant: "error",
        });
        navigate(`/vault/${vaultId}`);
      }
    });
  }, [
    getVaultChildren,
    getNodeChildren,
    vaultId,
    nodeData,
    latestNodeRevisionToNodeData,
    withLoading,
    navigate,
    enqueueSnackbar,
  ]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const onGoUp = () => {
    if (!nodeData) {
      navigate(`/vault`);
      return;
    }

    if (nodeData.parentId) {
      navigate(`/vault/${vaultId}/node/${nodeData.parentId}`);
    } else {
      navigate(`/vault/${vaultId}`);
    }
  };

  const onCreateDirectory = () => {
    setDialogProps({ open: true, kind: "directory" });
  };

  const onCreateTextFile = () => {
    setDialogProps({ open: true, kind: "file" });
  };

  if (nodeData && nodeData?.vaultId !== vaultId) {
    return <Navigate to={`/vault/${vaultId}`} />;
  }

  return (
    <Box>
      <Box>{vaultKeyData?.vaultName}</Box>
      <Box>
        <Button onClick={onGoUp} variant="outlined">
          {nodeData ? "親フォルダ" : "保管庫一覧"}
        </Button>
      </Box>
      <Button variant="contained" onClick={onCreateDirectory}>
        新規フォルダ
      </Button>
      <Button variant="contained" onClick={onCreateTextFile}>
        新規テキストファイル
      </Button>
      <Box>
        {nodes === null
          ? "loading"
          : nodes.map((node) => {
              return (
                <Box key={node.nodeId}>
                  <Link
                    to={`/vault/${vaultId}/node/${node.nodeId}`}
                    state={{ nodeData: node }}
                  >
                    {node.metadata?.name ?? node.nodeId}
                  </Link>
                </Box>
              );
            })}
      </Box>

      <CreateNodeDialog
        open={dialogProps.open}
        onClose={() => {
          setDialogProps({ open: false, kind: "directory" });
        }}
        refresh={refresh}
        vaultId={vaultId}
        kind={dialogProps.kind}
        nodeId={nodeData?.nodeId}
      />
    </Box>
  );
};
