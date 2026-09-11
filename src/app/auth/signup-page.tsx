import { useEffect, useState } from "react";
import axios, { type AxiosResponse } from "axios";

export const SingupPage = () => {
  const [str, setStr] = useState("");

  useEffect(() => {
    axios
      .get("/api/healthcheck")
      .then((res: AxiosResponse<string>) => {
        setStr(res.data);
      })
      .catch((_err) => {
        setStr("fail");
      });
  }, []);

  return (
    <>
      <div>sign up page</div>
      {str ?? <div>{str}</div>}
    </>
  );
};
