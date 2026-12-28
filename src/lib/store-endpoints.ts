// These are the browser workflows. NestJS independently authorizes every protected operation.
const endpoints = [
  [/^\/(products|categories|articles)$/, "GET", "public"],
  [/^\/products\/\d+(\/(related|reviews))?$/, "GET", "public"],
  [/^\/products\/\d+\/views$/, "POST", "public"],
  [/^\/articles\/\d+$/, "GET", "public"],
  [/^\/auth\/(login|register|refresh)$/, "POST", "public"],
  [/^\/auth\/(logout|password)$/, "POST", "private"],
  [/^\/users\/me$/, "GET PATCH", "private"],
  [/^\/media\/(avatar|images)$/, "POST", "private"],
  [/^\/cart$/, "GET DELETE", "private"],
  [/^\/cart\/preview$/, "POST", "public"],
  [/^\/cart\/merge$/, "POST", "private"],
  [/^\/cart\/items$/, "POST", "private"],
  [/^\/cart\/items\/\d+$/, "PATCH DELETE", "private"],
  [/^\/orders$/, "GET POST", "private"],
  [/^\/reviews$/, "POST", "private"],
  [/^\/admin\/(products|articles)$/, "GET POST", "private"],
  [/^\/admin\/(products|articles)\/\d+$/, "PATCH", "private"],
  [/^\/admin\/(reviews|orders|users)$/, "GET", "private"],
  [/^\/admin\/reviews\/\d+$/, "PATCH DELETE", "private"],
  [/^\/admin\/users\/[\da-f-]{36}$/i, "PATCH", "private"],
  [/^\/admin\/orders\/\d+\/status$/, "PATCH", "private"],
  [/^\/admin\/variants\/\d+\/inventory$/, "POST", "private"],
] as const;

export function endpointAccess(path: string, method: string) {
  return endpoints.find(([pattern, methods]) =>
    pattern.test(path) && methods.split(" ").includes(method),
  )?.[2];
}
