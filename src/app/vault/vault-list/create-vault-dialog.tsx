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
import type { PostCreateVaultRequestParameter } from "@/api/vault-dto";
import { FormItem } from "@/components/form-item";
import {
  useUserMasterKeyEncryption,
  useUserMasterKeyRequired,
} from "@/contexts/key-context";
import { encodeBase64 } from "@/core/crypto/base64";
import { encrypt } from "@/core/crypto/encryption";
import { useVaultApi } from "@/hooks/api-hooks";

const createVaultSchema = z.object({
  name: z
    .string()
    .min(1, "保管庫名を記入してください")
    .max(256, "256文字以内で入力してください"),
});

type CreateVaultSchemaType = z.infer<typeof createVaultSchema>;

interface CreateVaultDialogProps {
  open: boolean;
  onClose: () => void;
  refresh: () => void;
}

export const CreateVaultDialog = ({
  open,
  onClose,
  refresh,
}: CreateVaultDialogProps) => {
  const { userMasterKey } = useUserMasterKeyRequired();
  const { encryptByUserMasterKey } = useUserMasterKeyEncryption();
  const { postCreateVault } = useVaultApi();

  const {
    handleSubmit,
    register,
    setValue,
    formState: { errors },
  } = useForm<CreateVaultSchemaType>({
    defaultValues: { name: "" },
    resolver: zodResolver(createVaultSchema),
  });

  const handleClose = useCallback(() => {
    setValue("name", "");
    onClose();
  }, [onClose, setValue]);

  const onClickCreate = async (data: CreateVaultSchemaType) => {
    // 鍵作成
    const vaultKeyRaw = crypto.getRandomValues(new Uint8Array(32)).buffer;
    const vaultKey = await crypto.subtle.importKey(
      "raw",
      vaultKeyRaw,
      "AES-GCM",
      false,
      ["encrypt", "decrypt"],
    );

    // 保管庫名の暗号化
    const encVaultName = await encrypt(
      new TextEncoder().encode(data.name).buffer,
      vaultKey,
    );
    const vaultNameBase64 = encodeBase64(encVaultName);

    // 鍵のラップ
    const vaultKeyWrap = await encryptByUserMasterKey(vaultKeyRaw);
    const vaultKeyWrapBase64 = encodeBase64(vaultKeyWrap);

    // 保管庫作成API実行
    const request: PostCreateVaultRequestParameter = {
      vaultNameBase64,
      vaultKeyWrapBase64,
      wrapperUserMasterKeyId: userMasterKey.userMasterKeyId,
    };
    await postCreateVault(request);

    // 画面更新とダイアログ閉
    refresh();
    handleClose();
  };

  return (
    <Dialog open={open} onClose={handleClose}>
      <Box component={"form"} onSubmit={handleSubmit(onClickCreate)}>
        <DialogTitle>新規保管庫作成</DialogTitle>
        <DialogContent>
          <FormItem name="name" label="保管庫名" errorState={errors.name}>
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
