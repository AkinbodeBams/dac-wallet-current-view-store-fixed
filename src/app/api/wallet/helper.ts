export function getParameterValue(url: string, key: string): string | null {
  const urlParams = new URLSearchParams(url);
  let id = null;
  const paramsArray = Array.from(urlParams.entries());
  for (const [key, value] of paramsArray) {
    if (key.includes("id")) {
      id = value;
      break; // Exit loop once id is found
    }
  }
  return id;
}
