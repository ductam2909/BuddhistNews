export class ApiUnavailableError extends Error {
  constructor(message = 'Backend API endpoint is unavailable in static mode.') {
    super(message);
    this.name = 'ApiUnavailableError';
  }
}

export async function fetchApiJson<T>(url: string, fallbackError?: string): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      headers: {
        Accept: 'application/json',
      },
    });
  } catch {
    throw new ApiUnavailableError('Không kết nối được tới /api');
  }

  const contentType = res.headers.get('content-type') || '';
  const bodyText = await res.text();
  const trimmed = bodyText.trim();

  const looksLikeHtml =
    contentType.includes('text/html') ||
    trimmed.startsWith('<!doctype') ||
    trimmed.startsWith('<!DOCTYPE') ||
    trimmed.startsWith('<html');

  if (looksLikeHtml || res.status === 404 || res.status === 405) {
    throw new ApiUnavailableError('Máy chủ API (/api) không khả dụng trong bản dựng tĩnh.');
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(bodyText);
  } catch {
    throw new Error(fallbackError || `Máy chủ trả về dữ liệu không hợp lệ (HTTP ${res.status}).`);
  }

  if (!res.ok) {
    const serverMessage =
      parsed &&
      typeof parsed === 'object' &&
      'error' in parsed &&
      typeof (parsed as { error?: unknown }).error === 'string'
        ? (parsed as { error: string }).error
        : null;
    throw new Error(serverMessage || fallbackError || `Máy chủ phản hồi mã lỗi ${res.status}`);
  }

  return parsed as T;
}
