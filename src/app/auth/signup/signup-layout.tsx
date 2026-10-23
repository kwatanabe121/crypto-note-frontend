import { Box } from "@mui/material";
import { Outlet } from "react-router";

export const SignupLayout = () => {
  return (
    <Box className="w-lg mx-auto mt-10 flex flex-col">
      <Outlet />
    </Box>
  );
};
