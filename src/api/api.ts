import axios from "axios";
import { camelCase, snakeCase } from "change-case";

export const api = axios.create();

const convertToSnakeCase = (input: object): object => {
  if (Array.isArray(input)) {
    return input.map(convertToSnakeCase);
  } else if (
    typeof input === "object" &&
    [Object.prototype, null].includes(Object.getPrototypeOf(input))
  ) {
    return Object.fromEntries(
      Object.entries(input).map(([key, value]) => [
        snakeCase(key),
        convertToCamelCase(value),
      ]),
    );
  }
  return input;
};

const convertToCamelCase = (input: object): object => {
  if (Array.isArray(input)) {
    return input.map(convertToCamelCase);
  } else if (
    typeof input === "object" &&
    [Object.prototype, null].includes(Object.getPrototypeOf(input))
  ) {
    return Object.fromEntries(
      Object.entries(input).map(([key, value]) => [
        camelCase(key),
        convertToCamelCase(value),
      ]),
    );
  }
  return input;
};

// リクエストはキャメルケース→スネークケースに変換
api.interceptors.request.use((req) => {
  req.params = convertToSnakeCase(req.params);
  req.data = convertToSnakeCase(req.data);
  return req;
});

// レスポンスはスネークケース→キャメルケースに変換
api.interceptors.response.use((res) => {
  res.data = convertToCamelCase(res.data);
  return res;
});
