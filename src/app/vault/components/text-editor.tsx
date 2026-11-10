import { Box, Button, TextField } from "@mui/material";
import { type ChangeEvent, useState } from "react";

interface TextEditorProps {
  payload: ArrayBuffer;
  onSave: (data: ArrayBuffer) => void;
}

export const TextEditor = ({ payload, onSave }: TextEditorProps) => {
  const initialText = new TextDecoder().decode(payload);
  const [textData, setTextData] = useState<string>(initialText);

  const onChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    setTextData(e.currentTarget.value);
  };

  const onClickSave = () => {
    onSave(new TextEncoder().encode(textData).buffer);
  };

  return (
    <Box>
      <Box>
        <Button onClick={onClickSave} variant="contained">
          保存
        </Button>
      </Box>
      <TextField multiline value={textData} onChange={onChange} />
    </Box>
  );
};
