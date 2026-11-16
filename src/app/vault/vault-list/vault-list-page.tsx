import {
  Box,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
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
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell align="left">保管庫名</TableCell>
              <TableCell align="center" sx={{ width: "200px" }}>
                作成日
              </TableCell>
              <TableCell sx={{ width: "200px" }}></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {vaultEntries.map(([id, vaultData]) => {
              return <VaultItem key={id} vaultData={vaultData} />;
            })}
          </TableBody>
        </Table>
      </TableContainer>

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
