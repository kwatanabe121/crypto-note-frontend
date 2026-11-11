import { Box, Button, TextField } from "@mui/material";
import {
  type ChangeEvent,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface TextEditorProps {
  payload: ArrayBuffer;
  onSave: (data: ArrayBuffer) => void;
}

export const TextEditor = ({ payload, onSave }: TextEditorProps) => {
  const initialText = useMemo(() => {
    return new TextDecoder().decode(payload);
  }, [payload]);
  const [textData, setTextData] = useState<string>(initialText);

  const onChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    setTextData(e.currentTarget.value);
  };

  const save = useCallback(() => {
    if (initialText !== textData) {
      onSave(new TextEncoder().encode(textData).buffer);
    }
  }, [onSave, textData, initialText]);

  // ctrl + sで保存
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key === "s") {
        event.preventDefault();
        save();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [save]);

  const onClickSave = () => {
    save();
  };

  return (
    <Box>
      <Box>
        <Button
          onClick={onClickSave}
          variant="contained"
          disabled={initialText === textData}
        >
          保存
        </Button>
      </Box>
      <Box className="flex">
        <Box className="flex-1/2">
          <TextField
            multiline
            value={textData}
            onChange={onChange}
            className="w-full"
          />
        </Box>
        <Box className="flex-1/2 markdown-body">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{textData}</ReactMarkdown>
        </Box>
      </Box>
    </Box>
  );
};
