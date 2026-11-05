import { Box } from "@mui/material";
import { Outlet } from "react-router";

export const VaultLayout = () => {
  return (
    <Box className="m-4 flex flex-col">
      <Outlet />
    </Box>
  );
};
