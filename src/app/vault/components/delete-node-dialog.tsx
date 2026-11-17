import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from "@mui/material";
import { useSnackbar } from "notistack";
import { useCallback } from "react";
import type { NodeData } from "@/core/data/node";
import { useVaultApi } from "@/hooks/api-hooks";

interface DeleteNodeDialogProps {
  open: boolean;
  nodeData?: NodeData;
  onClose: () => void;
  refresh: () => void;
}

export const DeleteNodeDialog = ({
  open,
  nodeData,
  onClose,
  refresh,
}: DeleteNodeDialogProps) => {
  const { deleteNode } = useVaultApi();
  const { enqueueSnackbar } = useSnackbar();

  const handleClose = useCallback(() => {
    onClose();
    refresh();
  }, [onClose, refresh]);

  const onConfirmDelete = useCallback(async () => {
    if (!nodeData) {
      return;
    }

    try {
      await deleteNode({ nodeId: nodeData.nodeId });
      enqueueSnackbar({ message: "削除しました", variant: "success" });
    } catch {
      enqueueSnackbar({ message: "削除に失敗しました", variant: "error" });
    }

    handleClose();
  }, [handleClose, deleteNode, enqueueSnackbar, nodeData]);

  if (!nodeData) {
    return null;
  }

  return (
    <Dialog open={open} onClose={handleClose}>
      <DialogTitle>削除</DialogTitle>
      <DialogContent>
        <Box component="p">
          {nodeData.metadata?.name ?? nodeData.nodeId}を削除しますか？
        </Box>
        <Box component="p">この操作は取り消せません。</Box>
      </DialogContent>
      <DialogActions>
        <Button variant="contained" color="secondary" onClick={onConfirmDelete}>
          削除
        </Button>
        <Button onClick={handleClose} variant="outlined" color="inherit">
          閉じる
        </Button>
      </DialogActions>
    </Dialog>
  );
};
