import { Box, Button } from "@mui/material";
import { Link } from "react-router";

export const VaultListPage = () => {
  return (
    <Box>
      <Box>
        <Link to="/">トップ画面</Link>
      </Box>
      <Button variant="contained">新規保管庫</Button>
      <Box component={"h1"}>vault list</Box>
    </Box>
  );
};
