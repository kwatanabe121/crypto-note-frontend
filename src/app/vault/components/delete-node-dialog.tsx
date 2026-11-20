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
import { useLoading } from "@/contexts/loading-context";
import { useVault } from "@/contexts/vault-context";
import { decodeBase64, encodeBase64 } from "@/core/crypto/base64";
import { concatChunks } from "@/core/data/chunk";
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
  const { deleteNode, postRequestChallenge } = useVaultApi();
  const { enqueueSnackbar } = useSnackbar();
  const { vaultKeyDataMap } = useVault();
  const { withLoading } = useLoading();

  const vaultKeyData = nodeData
    ? vaultKeyDataMap.get(nodeData.vaultKeyId)
    : undefined;

  const handleClose = useCallback(() => {
    onClose();
    refresh();
  }, [onClose, refresh]);

  const onConfirmDelete = useCallback(async () => {
    if (!nodeData || !vaultKeyData) {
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
          parse(nodeData.nodeId).buffer,
        ]);
        const sign = sodium.crypto_sign_detached(
          new Uint8Array(message),
          privateKey,
        );

        // 削除実行
        await deleteNode({
          nodeId: nodeData.nodeId,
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
    deleteNode,
    postRequestChallenge,
    vaultKeyData,
    enqueueSnackbar,
    nodeData,
    withLoading,
  ]);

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
        <Button
          variant="contained"
          color="secondary"
          onClick={onConfirmDelete}
          disabled={!nodeData || !vaultKeyData}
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
