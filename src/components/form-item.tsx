import { Box, FormLabel } from "@mui/material";
import type { ReactNode } from "react";
import type { FieldError } from "react-hook-form";

interface FormItemProps {
  name: string;
  label?: string;
  errorState?: FieldError;
  className?: string;
  children: ReactNode;
}

export const FormItem = ({
  name,
  label,
  errorState,
  className,
  children,
}: FormItemProps) => {
  return (
    <Box className={className}>
      {label && (
        <FormLabel htmlFor={name} className="block">
          {label}
        </FormLabel>
      )}
      {children}
      <Box className="min-h-5 text-sm text-red-700">{errorState?.message}</Box>
    </Box>
  );
};
