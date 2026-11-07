import { Box, Button } from "@mui/material";
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import { useGetVaultData, useVault } from "@/contexts/vault-context";
import { CreateVaultDialog } from "./create-vault-dialog";
import { VaultItem } from "./vault-item";

export const VaultListPage = () => {
  const [open, setOpen] = useState(false);
  const { vaultDataMap } = useVault();
  const { getAndSetVaultDataList } = useGetVaultData();

  const refresh = useCallback(async () => {
    getAndSetVaultDataList();
  }, [getAndSetVaultDataList]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const onCreateNew = () => {
    setOpen(true);
  };

  const vaultEntries = [...vaultDataMap.entries()];

  return (
    <Box>
      <Box>
        <Link to="/">トップ画面</Link>
      </Box>

      <Box component={"h1"}>保管庫リスト</Box>
      <Button variant="contained" onClick={onCreateNew}>
        新規保管庫
      </Button>
      <Box>
        {vaultEntries.map(([id, vaultData]) => {
          return <VaultItem key={id} vaultData={vaultData} />;
        })}
      </Box>

      <CreateVaultDialog
        open={open}
        onClose={() => {
          setOpen(false);
        }}
        refresh={refresh}
      />
    </Box>
  );
};
