import { Box } from "@mui/material";
import { Outlet } from "react-router";
import { PageHeader } from "../components/page-header";

export const VaultLayout = () => {
  return (
    <Box className="h-dvh">
      <PageHeader>
        <Box className="h-dvh p-4 flex flex-col">
          <Outlet />
        </Box>
      </PageHeader>
    </Box>
  );
};
