import DescriptionIcon from "@mui/icons-material/DescriptionTwoTone";
import FolderIcon from "@mui/icons-material/FolderTwoTone";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import {
  Box,
  Button,
  Menu,
  MenuItem,
  TableCell,
  TableRow,
} from "@mui/material";
import { type MouseEvent, useState } from "react";
import { Link } from "react-router";
import type { NodeData } from "@/core/data/node";

interface NodeItemProps {
  key: string;
  vaultId: string;
  node: NodeData;
  onClickDelete: (targetNodeData: NodeData) => void;
}

export const NodeItem = ({ vaultId, node, onClickDelete }: NodeItemProps) => {
  const [actionMenuAnchor, setActionMenuAnchor] = useState<null | HTMLElement>(
    null,
  );

  const onClickActionMenu = (event: MouseEvent<HTMLButtonElement>) => {
    setActionMenuAnchor(event.currentTarget);
  };

  const onCloseActionMenu = () => {
    setActionMenuAnchor(null);
  };

  const onClickDeleteButton = (targetNodeData: NodeData) => {
    onClickDelete(targetNodeData);
    setActionMenuAnchor(null);
  };

  let icon = null;
  if (node.kind === "directory") {
    icon = <FolderIcon color="primary" />;
  } else if (node.kind === "file") {
    icon = <DescriptionIcon color="success" />;
  }

  return (
    <TableRow key={node.nodeId}>
      <TableCell>
        <Link
          to={`/vault/${vaultId}/node/${node.nodeId}`}
          state={{ nodeData: node }}
          className="block p-2"
        >
          <Box className="inline m-2">{icon}</Box>
          {node.metadata?.name ?? node.nodeId}
        </Link>
      </TableCell>
      <TableCell align="center">{node.createdAt}</TableCell>
      <TableCell align="center">{node.updatedAt ?? ""}</TableCell>
      <TableCell align="center">
        <Button
          className="inline"
          onClick={onClickActionMenu}
          aria-label="ノードを削除"
        >
          <MoreVertIcon color="action" />
        </Button>
        <Menu
          anchorEl={actionMenuAnchor}
          open={!!actionMenuAnchor}
          onClose={onCloseActionMenu}
        >
          <MenuItem
            onClick={() => {
              onClickDeleteButton(node);
            }}
          >
            <Box className="text-red-700">削除</Box>
          </MenuItem>
        </Menu>
      </TableCell>
    </TableRow>
  );
};
