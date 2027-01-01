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
import type { GetVaultResponse } from "@/api/vault-dto";
import { useGetVaultData, useVault } from "@/contexts/vault-context";
import { CreateVaultDialog } from "./create-vault-dialog";
import { DeleteVaultDialog } from "./delete-vault-dialog";
import { VaultItem } from "./vault-item";

interface DeleteVaultDialogProps {
  open: boolean;
  vaultData?: GetVaultResponse;
}

export const VaultListPage = () => {
  const [open, setOpen] = useState(false);
  const { vaultDataMap } = useVault();
  const { getAndSetVaultDataList } = useGetVaultData();

  const [deleteVaultDialogProps, setDeleteVaultDialogProps] =
    useState<DeleteVaultDialogProps>({ open: false });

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
      <Box className="flex flex-col gap-4">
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
                return (
                  <VaultItem
                    key={id}
                    vaultData={vaultData}
                    onClickDelete={() => {
                      setDeleteVaultDialogProps({ open: true, vaultData });
                    }}
                  />
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>

        <Box>
          <Button variant="contained" onClick={onCreateNew}>
            新規保管庫
          </Button>
        </Box>
      </Box>

      <CreateVaultDialog
        open={open}
        onClose={() => {
          setOpen(false);
        }}
        refresh={refresh}
      />

      <DeleteVaultDialog
        open={deleteVaultDialogProps.open}
        onClose={() => {
          setDeleteVaultDialogProps({ open: false });
        }}
        vaultData={deleteVaultDialogProps.vaultData}
        refresh={refresh}
      />
    </Box>
  );
};
