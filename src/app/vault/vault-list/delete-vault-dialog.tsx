import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from "@mui/material";
import sodium from "libsodium-wrappers";
import { useSnackbar } from "notistack";
import { useCallback } from "react";
import { parse } from "uuid";
import type { GetVaultResponse } from "@/api/vault-dto";
import { useLoading } from "@/contexts/loading-context";
import { useVault } from "@/contexts/vault-context";
import { decodeBase64, encodeBase64 } from "@/core/crypto/base64";
import { concatChunks } from "@/core/data/chunk";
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
  const { deleteVault, postRequestChallenge } = useVaultApi();
  const { withLoading } = useLoading();

  const vaultKeyData = vaultData
    ? vaultKeyDataMap.get(vaultData.currentVaultKeyId)
    : undefined;

  const handleClose = useCallback(() => {
    onClose();
    refresh();
  }, [onClose, refresh]);

  const onConfirmDelete = useCallback(async () => {
    if (!vaultData || !vaultKeyData) {
      return;
    }

    await withLoading(async () => {
      try {
        // 署名生成
        await sodium.ready;
        const { privateKey } = sodium.crypto_sign_seed_keypair(
          new Uint8Array(vaultKeyData.signKeySeed),
        );
        const challenge = await postRequestChallenge({});
        const message = concatChunks([
          decodeBase64(challenge.data.challengeBase64),
          parse(vaultData.id).buffer,
        ]);
        const sign = sodium.crypto_sign_detached(
          new Uint8Array(message),
          privateKey,
        );

        // 削除実行
        await deleteVault({
          vaultId: vaultData.id,
          challengeId: challenge.data.challengeId,
          signBase64: encodeBase64(new Uint8Array(sign).buffer),
        });
        enqueueSnackbar({ message: "削除しました", variant: "success" });

        handleClose();
      } catch {
        enqueueSnackbar({ message: "削除に失敗しました", variant: "error" });
      }
    });
  }, [
    handleClose,
    deleteVault,
    postRequestChallenge,
    enqueueSnackbar,
    vaultData,
    vaultKeyData,
    withLoading,
  ]);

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
        <Button
          variant="contained"
          color="secondary"
          onClick={onConfirmDelete}
          disabled={!vaultData || !vaultKeyData}
        >
          削除
        </Button>
        <Button onClick={handleClose} variant="outlined" color="inherit">
          閉じる
        </Button>
      </DialogActions>
    </Dialog>
  );
};
