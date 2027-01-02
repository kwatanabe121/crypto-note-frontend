import MenuIcon from "@mui/icons-material/Menu";
import {
  Box,
  Button,
  Divider,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Typography,
} from "@mui/material";
import { type ReactNode, useState } from "react";
import { useNavigate } from "react-router";

interface PageHeaderProps {
  children: ReactNode;
  className?: string;
}

export const PageHeader = ({ children, className }: PageHeaderProps) => {
  const navigate = useNavigate();

  const [openDrawer, setOpenDrawer] = useState(false);

  const onClickMenu = () => {
    setOpenDrawer(true);
  };

  const onCloseMenu = () => {
    setOpenDrawer(false);
  };

  const onClickVaultList = () => {
    navigate("/vault");
    setOpenDrawer(false);
  };

  const onClickUserSetting = () => {
    navigate("/user-setting");
    setOpenDrawer(false);
  };

  const onClickLogout = () => {
    navigate("/logout");
  };

  return (
    <Box className={className}>
      <Box className="static flex flex-row items-center font-medium bg-slate-800 text-white">
        <Button
          onClick={onClickMenu}
          color="inherit"
          aria-label="ナビゲーションメニューを開く"
        >
          <MenuIcon />
        </Button>

        <Typography>minobox</Typography>
      </Box>

      {children}

      <Drawer open={openDrawer} onClose={onCloseMenu}>
        <List>
          <ListItem>
            <ListItemButton onClick={onClickVaultList}>
              <ListItemText primary="保管庫一覧" />
            </ListItemButton>
          </ListItem>

          <ListItem>
            <ListItemButton onClick={onClickUserSetting}>
              <ListItemText primary="ユーザ設定" />
            </ListItemButton>
          </ListItem>
        </List>

        <Divider />

        <List>
          <ListItem>
            <ListItemButton onClick={onClickLogout}>
              <ListItemText primary="ログアウト" />
            </ListItemButton>
          </ListItem>
        </List>
      </Drawer>
    </Box>
  );
};
