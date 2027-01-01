import MoreVertIcon from "@mui/icons-material/MoreVert";
import {
  Box,
  Button,
  Menu,
  MenuItem,
  TableCell,
  TableRow,
} from "@mui/material";
import { type MouseEvent, useEffect, useState } from "react";
import { Link } from "react-router";
import type { GetVaultResponse } from "@/api/vault-dto";
import { useGetVaultData, useVault } from "@/contexts/vault-context";

interface VaultItemProps {
  key: string;
  vaultData: GetVaultResponse;
  onClickDelete: () => void;
}

export const VaultItem = ({ vaultData, onClickDelete }: VaultItemProps) => {
  const { vaultKeyDataMap } = useVault();
  const { getAndSetVaultKeyData } = useGetVaultData();

  const [actionMenuAnchor, setActionMenuAnchor] = useState<null | HTMLElement>(
    null,
  );

  const vaultKeyData = vaultKeyDataMap.get(vaultData.currentVaultKeyId);

  useEffect(() => {
    if (!vaultKeyData) {
      getAndSetVaultKeyData(vaultData.currentVaultKeyId);
    }
  }, [vaultKeyData, vaultData, getAndSetVaultKeyData]);

  // アクションメニュー関連の処理
  const onClickActionMenu = (event: MouseEvent<HTMLButtonElement>) => {
    setActionMenuAnchor(event.currentTarget);
  };

  const onCloseActionMenu = () => {
    setActionMenuAnchor(null);
  };

  const onClickDeleteAction = () => {
    onClickDelete();
    setActionMenuAnchor(null);
  };

  return (
    <TableRow key={vaultData.id}>
      <TableCell>
        {vaultKeyData ? (
          <Link to={`/vault/${vaultData.id}`} className="block p-2">
            {vaultKeyData.vaultName}
          </Link>
        ) : (
          "loading..."
        )}
      </TableCell>
      <TableCell align="center">{vaultData.createdAt}</TableCell>
      <TableCell align="center">
        <Button
          className="inline"
          onClick={onClickActionMenu}
          aria-label="保管庫を削除"
        >
          <MoreVertIcon color="action" />
        </Button>
        <Menu
          anchorEl={actionMenuAnchor}
          open={!!actionMenuAnchor}
          onClose={onCloseActionMenu}
        >
          <MenuItem onClick={onClickDeleteAction}>
            <Box className="text-red-700">削除</Box>
          </MenuItem>
        </Menu>
      </TableCell>
    </TableRow>
  );
};
