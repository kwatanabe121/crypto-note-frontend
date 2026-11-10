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
import { useCallback } from "react";
import { useForm } from "react-hook-form";
import z from "zod";
import type { PostCreateNodeRequestParameter } from "@/api/vault-dto";
import { FormItem } from "@/components/form-item";
import { useVaultEncryption } from "@/contexts/vault-context";
import { encodeBase64 } from "@/core/crypto/base64";
import type { NodeMetadata } from "@/core/data/metadata";
import { useVaultApi } from "@/hooks/api-hooks";

const createDirectorySchema = z.object({
  name: z
    .string()
    .min(1, "保管庫名を記入してください")
    .max(256, "256文字以内で入力してください"),
});

type CreateDirectorySchemaType = z.infer<typeof createDirectorySchema>;

interface CreateDirectoryDialogProps {
  open: boolean;
  onClose: () => void;
  refresh: () => void;
  vaultId: string;
  nodeId?: string;
}

export const CreateDirectoryDialog = ({
  open,
  onClose,
  refresh,
  vaultId,
  nodeId,
}: CreateDirectoryDialogProps) => {
  const {
    handleSubmit,
    register,
    setValue,
    formState: { errors },
  } = useForm<CreateDirectorySchemaType>({
    defaultValues: { name: "" },
    resolver: zodResolver(createDirectorySchema),
  });

  const { encryptByVaultKey, vaultKeyData } = useVaultEncryption(vaultId);

  const { postCreateNode } = useVaultApi();

  const handleClose = useCallback(() => {
    setValue("name", "");
    onClose();
  }, [onClose, setValue]);

  const onClickCreate = async (data: CreateDirectorySchemaType) => {
    // メタデータ作成
    const metadata: NodeMetadata = { name: data.name };
    const encMetadata = await encryptByVaultKey(
      new TextEncoder().encode(JSON.stringify(metadata)).buffer,
    );
    const metadataBase64 = encodeBase64(encMetadata);

    // 保管庫作成API実行
    const request: PostCreateNodeRequestParameter = {
      json: {
        vaultId,
        kind: "directory",
        vaultKeyId: vaultKeyData.vaultKeyId,
        parentId: nodeId ?? null,
        metadataBase64,
      },
    };
    await postCreateNode(request);

    // 画面更新とダイアログ閉
    refresh();
    handleClose();
  };

  return (
    <Dialog open={open} onClose={handleClose}>
      <Box component={"form"} onSubmit={handleSubmit(onClickCreate)}>
        <DialogTitle>新規フォルダ作成</DialogTitle>
        <DialogContent>
          <FormItem name="name" label="フォルダ名" errorState={errors.name}>
            <Input id="name" {...register("name")} />
          </FormItem>
        </DialogContent>
        <DialogActions>
          <Button type="submit" variant="contained" color="primary">
            作成
          </Button>
          <Button onClick={handleClose} variant="outlined" color="secondary">
            閉じる
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
};
