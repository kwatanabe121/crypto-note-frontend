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
import z from "zod";
import type { PostCreateVaultRequestParameter } from "@/api/vault-dto";
import { FormItem } from "@/components/form-item";
import {
  useUserMasterKeyEncryption,
  useUserMasterKeyRequired,
} from "@/contexts/key-context";
import { useLoading } from "@/contexts/loading-context";
import { decodeBase64, encodeBase64 } from "@/core/crypto/base64";
import { encrypt } from "@/core/crypto/encryption";
import { concatChunks } from "@/core/data/chunk";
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
  const { postCreateVault, postRequestChallenge } = useVaultApi();
  const { withLoading } = useLoading();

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
    await withLoading(async () => {
      try {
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

        // 署名鍵の生成
        await sodium.ready;
        const seed = crypto.getRandomValues(
          new Uint8Array(sodium.crypto_sign_SEEDBYTES),
        );
        const seedWrap = await encrypt(seed.buffer, vaultKey);
        const { publicKey, privateKey } = sodium.crypto_sign_seed_keypair(seed);

        // 署名生成
        const challenge = await postRequestChallenge({});
        const message = concatChunks([
          decodeBase64(challenge.data.challengeBase64),
          encVaultName,
        ]);
        const sign = sodium.crypto_sign_detached(
          new Uint8Array(message),
          privateKey,
        );

        // 鍵のラップ
        const vaultKeyWrap = await encryptByUserMasterKey(vaultKeyRaw);
        const vaultKeyWrapBase64 = encodeBase64(vaultKeyWrap);

        // 保管庫作成API実行
        const request: PostCreateVaultRequestParameter = {
          vaultNameBase64,
          signKeySeedWrapBase64: encodeBase64(seedWrap),
          signPublicKeyBase64: encodeBase64(new Uint8Array(publicKey).buffer),
          challengeId: challenge.data.challengeId,
          signBase64: encodeBase64(new Uint8Array(sign).buffer),
          vaultKeyWrapBase64,
          wrapperUserMasterKeyId: userMasterKey.userMasterKeyId,
        };
        await postCreateVault(request);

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
