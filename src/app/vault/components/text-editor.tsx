import { Box, Button, Switch, TextField } from "@mui/material";
import {
  type ChangeEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface TextEditorProps {
  payload: ArrayBuffer;
  onSave: (data: ArrayBuffer) => Promise<void>;
}

export const TextEditor = ({ payload, onSave }: TextEditorProps) => {
  const initialText = useMemo(() => {
    return new TextDecoder().decode(payload);
  }, [payload]);
  const [textData, setTextData] = useState<string>(initialText);
  const isSaving = useRef(false);
  const [showMarkdownPreview, setShowMarkdownPreview] = useState(false);

  const onChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    setTextData(e.currentTarget.value);
  };

  const save = useCallback(() => {
    if (initialText === textData || isSaving.current) {
      return;
    }

    isSaving.current = true;
    onSave(new TextEncoder().encode(textData).buffer).finally(() => {
      isSaving.current = false;
    });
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

  const onSwitchPreview = (event: ChangeEvent<HTMLInputElement>) => {
    setShowMarkdownPreview(event.target.checked);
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
        <Switch checked={showMarkdownPreview} onChange={onSwitchPreview} />
      </Box>
      <Box className="flex">
        <Box className="flex-1">
          <TextField
            label="本文"
            multiline
            value={textData}
            onChange={onChange}
            className="w-full"
          />
        </Box>
        {showMarkdownPreview ? (
          <Box className="flex-1 markdown-body">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {textData}
            </ReactMarkdown>
          </Box>
        ) : null}
      </Box>
    </Box>
  );
};
