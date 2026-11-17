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
import type { GetVaultResponse } from "@/api/vault-dto";
import { useVault } from "@/contexts/vault-context";
import { useVaultApi } from "@/hooks/api-hooks";

interface DeleteVaultDialogProps {
  open: boolean;
  vaultData?: GetVaultResponse;
  onClose: () => void;
  refresh: () => void;
}

export const DeleteVaultDialog = ({
  open,
  vaultData,
  onClose,
  refresh,
}: DeleteVaultDialogProps) => {
  const { enqueueSnackbar } = useSnackbar();
  const { vaultKeyDataMap } = useVault();
  const { deleteVault } = useVaultApi();

  const vaultKeyData = vaultData
    ? vaultKeyDataMap.get(vaultData.currentVaultKeyId)
    : undefined;

  const handleClose = useCallback(() => {
    onClose();
    refresh();
  }, [onClose, refresh]);

  const onConfirmDelete = useCallback(async () => {
    if (!vaultData) {
      return;
    }

    try {
      await deleteVault({ vaultId: vaultData.id });
      enqueueSnackbar({ message: "削除しました", variant: "success" });
    } catch {
      enqueueSnackbar({ message: "削除に失敗しました", variant: "error" });
    }

    handleClose();
  }, [handleClose, deleteVault, enqueueSnackbar, vaultData]);

  if (!vaultData) {
    return null;
  }

  return (
    <Dialog open={open} onClose={handleClose}>
      <DialogTitle>削除</DialogTitle>
      <DialogContent>
        <Box component="p">
          {vaultKeyData?.vaultName ?? vaultData.id}を削除しますか？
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
