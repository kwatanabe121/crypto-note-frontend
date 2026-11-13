import { Backdrop, CircularProgress } from "@mui/material";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useState,
} from "react";

const Loading = ({ isLoading }: { isLoading: boolean }) => {
  return (
    <Backdrop
      open={isLoading}
      sx={(theme) => ({ zIndex: theme.zIndex.modal + 1 })}
    >
      <CircularProgress />
    </Backdrop>
  );
};

interface LoadingContextType {
  isLoading: boolean;
  withLoading: (func: () => Promise<void>) => Promise<void>;
}

const LoadingContext = createContext<LoadingContextType | null>(null);

export const LoadingContextProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [loadingNum, setLoadingNum] = useState(0);

  const value: LoadingContextType = {
    isLoading: loadingNum > 0,
    withLoading: useCallback(async (func: () => Promise<void>) => {
      try {
        setLoadingNum((num) => num + 1);
        await func();
      } finally {
        setLoadingNum((num) => num - 1);
      }
    }, []),
  };

  return (
    <LoadingContext value={value}>
      <Loading isLoading={value.isLoading} />
      {children}
    </LoadingContext>
  );
};

export const useLoading = () => {
  const context = useContext(LoadingContext);

  if (context === null) {
    throw Error("useLoadingはLoadingContextProviderの中で使用してください");
  }

  return context;
};
