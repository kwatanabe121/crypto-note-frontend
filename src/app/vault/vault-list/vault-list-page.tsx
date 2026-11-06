import { Box, Button } from "@mui/material";
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import { getVaultList } from "@/api/vault-api";
import type { VaultResponse } from "@/api/vault-dto";
import { CreateVaultDialog } from "./create-vault-dialog";

export const VaultListPage = () => {
  const [vaultList, setVaultList] = useState<VaultResponse[]>([]);
  const [open, setOpen] = useState(false);

  const refresh = useCallback(async () => {
    const res = await getVaultList();
    setVaultList(res.data);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const onCreateNew = () => {
    setOpen(true);
  };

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
        {vaultList.map((vault) => {
          return <Box key={vault.id}>{vault.id}</Box>;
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
