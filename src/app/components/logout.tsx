import { Box } from "@mui/material";
import { useSnackbar } from "notistack";
import { useEffect } from "react";
import { Link } from "react-router";
import { useLoading } from "@/contexts/loading-context";
import { useLogout } from "@/hooks/auth-hooks";

export const LogOut = () => {
  const { logout } = useLogout();
  const { withLoading } = useLoading();
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    withLoading(async () => {
      await logout();
      enqueueSnackbar({ message: "ログアウトしました", variant: "success" });
    });
  }, [logout, enqueueSnackbar, withLoading]);

  return (
    <Box>
      <Box>ログアウトしました。</Box>
      <Box className="text-blue-500">
        <Link to="/vault">再ログイン</Link>
      </Box>
    </Box>
  );
};
