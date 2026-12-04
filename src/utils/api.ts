export async function fetchApiJson<T>(url: string, fallbackError?: string): Promise<T> {
  const res = await fetch(url, {
    headers: {
      Accept: 'application/json',
    },
  });

  const contentType = res.headers.get('content-type') || '';
  const bodyText = await res.text();
  const trimmed = bodyText.trim();

  const looksLikeHtml =
    contentType.includes('text/html') ||
    trimmed.startsWith('<!doctype') ||
    trimmed.startsWith('<!DOCTYPE') ||
    trimmed.startsWith('<html');

  if (looksLikeHtml) {
    throw new Error(
      'Không kết nối được máy chủ API (/api). Nếu bạn vừa build ra thư mục dist/, hãy khởi chạy bằng "npm start" hoặc "npm run preview" (không mở tĩnh trực tiếp).'
    );
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(bodyText);
  } catch {
    throw new Error(fallbackError || `Máy chủ trả về dữ liệu không hợp lệ (HTTP ${res.status}).`);
  }

  if (!res.ok) {
    const serverMessage =
      parsed && typeof parsed === 'object' && 'error' in parsed && typeof (parsed as { error?: unknown }).error === 'string'
        ? (parsed as { error: string }).error
        : null;
    throw new Error(serverMessage || fallbackError || `Máy chủ phản hồi mã lỗi ${res.status}`);
  }

  return parsed as T;
}
