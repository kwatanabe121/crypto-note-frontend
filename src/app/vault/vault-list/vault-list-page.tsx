import { Box, Button } from "@mui/material";
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import { getVaultList } from "@/api/vault-api";
import { useVault } from "@/contexts/vault-context";
import { CreateVaultDialog } from "./create-vault-dialog";
import { VaultItem } from "./vault-item";

export const VaultListPage = () => {
  const [open, setOpen] = useState(false);
  const { vaultDataMap, setVaultDataMap } = useVault();

  const refresh = useCallback(async () => {
    const res = await getVaultList();
    const newMap = new Map();
    res.data.forEach((vaultResponse) => {
      newMap.set(vaultResponse.id, vaultResponse);
    });
    setVaultDataMap(newMap);
  }, [setVaultDataMap]);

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
