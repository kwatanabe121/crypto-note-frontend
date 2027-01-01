import { Box } from "@mui/material";
import { Outlet } from "react-router";
import { PageHeader } from "../components/page-header";

export const VaultLayout = () => {
  return (
    <Box className="h-dvh">
      <PageHeader className="h-full flex flex-col">
        <Box className="flex-1 min-h-0 p-4 flex flex-col">
          <Outlet />
        </Box>
      </PageHeader>
    </Box>
  );
};
