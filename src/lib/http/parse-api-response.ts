export type ParsedApiResponse<T = any> = {
  data: T | null;
  message: string;
  isJson: boolean;
};

export async function parseApiResponse<T = any>(
  response: Response,
  fallbackMessage: string,
): Promise<ParsedApiResponse<T>> {
  const contentType = response.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");

  if (isJson) {
    const data = await response.json().catch(() => null);
    const message =
      (data as any)?.error ||
      (data as any)?.message ||
      fallbackMessage;

    return {
      data,
      message,
      isJson: true,
    };
  }

  const text = await response.text().catch(() => "");
  const message = response.ok
    ? fallbackMessage
    : text.includes("<!DOCTYPE") || text.includes("<html")
      ? "We hit an unexpected server response. Please try again."
      : text.trim() || fallbackMessage;

  return {
    data: null,
    message,
    isJson: false,
  };
}
