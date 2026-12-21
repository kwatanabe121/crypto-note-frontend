import {
  Box,
  Button,
  FormControlLabel,
  Switch,
  TextField,
} from "@mui/material";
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
    <Box className="@container flex-1 min-h-0 flex flex-col gap-4">
      <Box className="@3xl:hidden">
        <FormControlLabel
          control={
            <Switch checked={showMarkdownPreview} onChange={onSwitchPreview} />
          }
          label="プレビュー"
        />
      </Box>
      <Box className="flex-1 min-h-0 flex gap-4">
        <Box
          className={`flex-1 min-h-0 ${showMarkdownPreview ? "hidden" : "flex"} @3xl:flex`}
        >
          <TextField
            label="本文"
            multiline
            value={textData}
            onChange={onChange}
            className="w-full h-full"
            sx={{
              "& .MuiInputBase-root": {
                height: "100%",
                minHeight: 0,
                alignItems: "flex-start",
              },
              "& textarea.MuiInputBase-input:not([aria-hidden='true'])": {
                height: "100% !important",
                overflowY: "auto !important",
                boxSizing: "border-box",
              },
            }}
          />
        </Box>
        <Box
          className={`flex-1 min-h-0 overflow-auto markdown-body ${showMarkdownPreview ? "block" : "hidden"} @3xl:block`}
        >
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{textData}</ReactMarkdown>
        </Box>
      </Box>
      <Box>
        <Button
          onClick={onClickSave}
          variant="contained"
          disabled={initialText === textData}
        >
          保存
        </Button>
      </Box>
    </Box>
  );
};
