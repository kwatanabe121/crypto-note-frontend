import { Box } from "@mui/material";
import { Link } from "react-router";

export const AuthenticationFailed = () => {
  return (
    <Box>
      <Box>認証に失敗しました。</Box>
      <Box className="text-blue-500">
        <Link to="/vault">再試行</Link>
      </Box>
    </Box>
  );
};
