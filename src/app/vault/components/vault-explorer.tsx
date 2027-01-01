import AddIcon from "@mui/icons-material/Add";
import ArrowBackOutlinedIcon from "@mui/icons-material/ArrowBackOutlined";
import DescriptionIcon from "@mui/icons-material/DescriptionTwoTone";
import FolderIcon from "@mui/icons-material/FolderTwoTone";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import {
  Box,
  Button,
  Menu,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import { useSnackbar } from "notistack";
import { type MouseEvent, useCallback, useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import type { LatestNodeRevision } from "@/api/vault-dto";
import { useLoading } from "@/contexts/loading-context";
import { useVaultDataRequired } from "@/contexts/vault-context";
import type { NodeData, NodeKind } from "@/core/data/node";
import { useVaultApi } from "@/hooks/api-hooks";
import { useNodeDataConversion } from "@/hooks/node-hooks";
import { CreateNodeDialog } from "./create-node-dialog";
import { DeleteNodeDialog } from "./delete-node-dialog";

interface VaultExplorerProps {
  vaultId: string;
  nodeData?: NodeData;
}

interface CreateNewNodeDialogProps {
  open: boolean;
  kind: NodeKind;
}

interface DeleteNodeDialogProps {
  open: boolean;
  targetNodeData?: NodeData;
}

export const VaultExplorer = ({ vaultId, nodeData }: VaultExplorerProps) => {
  const navigate = useNavigate();
  const { vaultKeyData } = useVaultDataRequired(vaultId);
  const { getVaultChildren, getNodeChildren } = useVaultApi();
  const { latestNodeRevisionToNodeData } = useNodeDataConversion(vaultId);
  const { withLoading } = useLoading();
  const { enqueueSnackbar } = useSnackbar();

  const [nodes, setNodes] = useState<NodeData[] | null>(null);

  const [addMenuAnchor, setAddMenuAnchor] = useState<null | HTMLElement>(null);
  const [dialogProps, setDialogProps] = useState<CreateNewNodeDialogProps>({
    open: false,
    kind: "directory",
  });
  const [deleteDialogProps, setDeleteDialogProps] =
    useState<DeleteNodeDialogProps>({ open: false });

  const [actionMenuAnchor, setActionMenuAnchor] = useState<null | HTMLElement>(
    null,
  );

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

  // 戻るボタンの処理
  const onClickGoBack = () => {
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

  // 新規ボタン関連処理
  const onClickAddMenu = (event: MouseEvent<HTMLButtonElement>) => {
    setAddMenuAnchor(event.currentTarget);
  };

  const onCloseAddMenu = () => {
    setAddMenuAnchor(null);
  };

  const onCreateDirectory = () => {
    setDialogProps({ open: true, kind: "directory" });
    setAddMenuAnchor(null);
  };

  const onCreateTextFile = () => {
    setDialogProps({ open: true, kind: "file" });
    setAddMenuAnchor(null);
  };

  // ノードに関するアクションボタン
  const onClickActionMenu = (event: MouseEvent<HTMLButtonElement>) => {
    setActionMenuAnchor(event.currentTarget);
  };

  const onCloseActionMenu = () => {
    setActionMenuAnchor(null);
  };

  const onClickDelete = (targetNodeData: NodeData) => {
    setDeleteDialogProps({ open: true, targetNodeData });
    setActionMenuAnchor(null);
  };

  if (nodeData && nodeData?.vaultId !== vaultId) {
    return <Navigate to={`/vault/${vaultId}`} />;
  }

  return (
    <Box className="flex flex-col gap-4">
      <Box className="flex flex-row gap-2 items-center">
        <Button onClick={onClickGoBack}>
          <ArrowBackOutlinedIcon fontSize="medium" />
        </Button>
        <Box className="font-bold text-2xl">
          {nodeData
            ? (nodeData.metadata?.name ?? nodeData.nodeId)
            : vaultKeyData.vaultName}
        </Box>

        <Box className="ml-auto">
          <Button onClick={onClickAddMenu} variant="outlined">
            <AddIcon />
          </Button>
          <Menu
            anchorEl={addMenuAnchor}
            open={!!addMenuAnchor}
            onClose={onCloseAddMenu}
          >
            <MenuItem onClick={onCreateDirectory}>フォルダ</MenuItem>
            <MenuItem onClick={onCreateTextFile}>テキストファイル</MenuItem>
          </Menu>
        </Box>
      </Box>

      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell align="left">名前</TableCell>
              <TableCell align="center" sx={{ width: "200px" }}>
                作成日
              </TableCell>
              <TableCell align="center" sx={{ width: "200px" }}>
                更新日
              </TableCell>
              <TableCell align="center"></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {nodes === null
              ? null
              : nodes.map((node) => {
                  let icon = null;
                  if (node.kind === "directory") {
                    icon = <FolderIcon color="primary" />;
                  } else if (node.kind === "file") {
                    icon = <DescriptionIcon color="success" />;
                  }

                  return (
                    <TableRow key={node.nodeId}>
                      <TableCell>
                        <Link
                          to={`/vault/${vaultId}/node/${node.nodeId}`}
                          state={{ nodeData: node }}
                          className="block p-2"
                        >
                          <Box className="inline m-2">{icon}</Box>
                          {node.metadata?.name ?? node.nodeId}
                        </Link>
                      </TableCell>
                      <TableCell align="center">{node.createdAt}</TableCell>
                      <TableCell align="center">
                        {node.updatedAt ?? ""}
                      </TableCell>
                      <TableCell align="center">
                        <Button
                          className="inline"
                          onClick={onClickActionMenu}
                          aria-label="ノードを削除"
                        >
                          <MoreVertIcon color="action" />
                        </Button>
                        <Menu
                          anchorEl={actionMenuAnchor}
                          open={!!actionMenuAnchor}
                          onClose={onCloseActionMenu}
                        >
                          <MenuItem
                            onClick={() => {
                              onClickDelete(node);
                            }}
                          >
                            <Box className="text-red-700">削除</Box>
                          </MenuItem>
                        </Menu>
                      </TableCell>
                    </TableRow>
                  );
                })}
          </TableBody>
        </Table>
      </TableContainer>

      <CreateNodeDialog
        open={dialogProps.open}
        onClose={() => {
          setDialogProps((props) => {
            return { ...props, open: false };
          });
        }}
        refresh={refresh}
        vaultId={vaultId}
        kind={dialogProps.kind}
        nodeId={nodeData?.nodeId}
      />

      <DeleteNodeDialog
        open={deleteDialogProps.open}
        nodeData={deleteDialogProps.targetNodeData}
        onClose={() => {
          setDeleteDialogProps((_) => {
            return { open: false };
          });
        }}
        refresh={refresh}
      />
    </Box>
  );
};
