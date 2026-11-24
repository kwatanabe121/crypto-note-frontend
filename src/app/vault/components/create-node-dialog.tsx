import { zodResolver } from "@hookform/resolvers/zod";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Input,
} from "@mui/material";
import sodium from "libsodium-wrappers";
import { enqueueSnackbar } from "notistack";
import { useCallback } from "react";
import { useForm } from "react-hook-form";
import { parse } from "uuid";
import z from "zod";
import type { PostCreateNodeRequestParameter } from "@/api/vault-dto";
import { FormItem } from "@/components/form-item";
import { useLoading } from "@/contexts/loading-context";
import { useVaultEncryption } from "@/contexts/vault-context";
import { decodeBase64, encodeBase64 } from "@/core/crypto/base64";
import { hash } from "@/core/crypto/hash";
import { concatChunks } from "@/core/data/chunk";
import type { NodeMetadata } from "@/core/data/metadata";
import type { NodeKind } from "@/core/data/node";
import { useVaultApi } from "@/hooks/api-hooks";

const createNodeSchema = z.object({
  name: z
    .string()
    .min(1, "保管庫名を記入してください")
    .max(256, "256文字以内で入力してください"),
});

type CreateNodeSchemaType = z.infer<typeof createNodeSchema>;

interface CreateNodeDialogProps {
  open: boolean;
  onClose: () => void;
  refresh: () => void;
  vaultId: string;
  kind: NodeKind;
  nodeId?: string;
}

export const CreateNodeDialog = ({
  open,
  onClose,
  refresh,
  vaultId,
  kind,
  nodeId,
}: CreateNodeDialogProps) => {
  const {
    handleSubmit,
    register,
    setValue,
    formState: { errors },
  } = useForm<CreateNodeSchemaType>({
    defaultValues: { name: "" },
    resolver: zodResolver(createNodeSchema),
  });

  const { encryptByVaultKey, chunkAndEncryptByVaultKey, vaultKeyData } =
    useVaultEncryption(vaultId);
  const { postCreateNode, postRequestChallenge } = useVaultApi();
  const { withLoading } = useLoading();

  const handleClose = useCallback(() => {
    setValue("name", "");
    onClose();
  }, [onClose, setValue]);

  const onClickCreate = async (data: CreateNodeSchemaType) => {
    await withLoading(async () => {
      try {
        // メタデータ作成
        const metadata: NodeMetadata = { name: data.name };
        const encMetadata = await encryptByVaultKey(
          new TextEncoder().encode(JSON.stringify(metadata)).buffer,
        );
        const metadataBase64 = encodeBase64(encMetadata);

        // コンテンツ作成
        const content =
          kind === "file"
            ? await chunkAndEncryptByVaultKey(new ArrayBuffer(0))
            : undefined;

        // 署名生成
        await sodium.ready;
        const { privateKey } = sodium.crypto_sign_seed_keypair(
          new Uint8Array(vaultKeyData.signKeySeed),
        );
        const challenge = await postRequestChallenge({});
        const message = concatChunks([
          decodeBase64(challenge.data.challengeBase64),
          parse(vaultId).buffer,
          new TextEncoder().encode(kind).buffer,
          nodeId ? parse(nodeId).buffer : new Uint8Array().buffer,
          new TextEncoder().encode("metadata").buffer,
          await hash(encMetadata),
          content
            ? concatChunks([
                new TextEncoder().encode("content").buffer,
                await hash(content),
              ])
            : new Uint8Array().buffer,
        ]);
        const sign = sodium.crypto_sign_detached(
          new Uint8Array(message),
          privateKey,
        );

        // ノード作成API実行
        const request: PostCreateNodeRequestParameter = {
          json: {
            vaultId,
            kind,
            vaultKeyId: vaultKeyData.vaultKeyId,
            parentId: nodeId ?? null,
            metadataBase64,
            challengeId: challenge.data.challengeId,
            signBase64: encodeBase64(new Uint8Array(sign).buffer),
          },
          content,
        };
        await postCreateNode(request);

        // 画面更新とダイアログ閉
        refresh();
        handleClose();
      } catch {
        enqueueSnackbar({ message: "作成に失敗しました", variant: "error" });
      }
    });
  };

  return (
    <Dialog open={open} onClose={handleClose}>
      <Box component={"form"} onSubmit={handleSubmit(onClickCreate)}>
        <DialogTitle>
          {kind === "directory"
            ? "新規フォルダ作成"
            : "新規テキストファイル作成"}
        </DialogTitle>
        <DialogContent>
          <FormItem name="name" label="名前" errorState={errors.name}>
            <Input id="name" {...register("name")} />
          </FormItem>
        </DialogContent>
        <DialogActions>
          <Button type="submit" variant="contained" color="primary">
            作成
          </Button>
          <Button onClick={handleClose} variant="outlined" color="inherit">
            閉じる
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
};
