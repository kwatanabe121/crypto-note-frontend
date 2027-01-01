import { Box } from "@mui/material";
import { useEffect } from "react";
import { Link } from "react-router";
import { useAuth } from "@/contexts/auth-context";

export const LoggedOut = () => {
  const { isLoggingOut } = useAuth();

  useEffect(() => {
    isLoggingOut.current = false;
  }, [isLoggingOut]);

  return (
    <Box>
      <Box>ログアウトしました。</Box>
      <Box className="text-blue-500">
        <Link to="/vault">再ログイン</Link>
      </Box>
    </Box>
  );
};
