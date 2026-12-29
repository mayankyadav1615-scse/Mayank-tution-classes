export interface DriveFileItem {
  id: string;
  name: string;
  mimeType: string;
  size?: string;
  modifiedTime?: string;
  webViewLink?: string;
  parents?: string[];
}

export class DriveAuthError extends Error {
  constructor(message = 'Your Google Drive session expired. Please reconnect.') {
    super(message);
    this.name = 'DriveAuthError';
  }
}

const DRIVE_FILES_URL = 'https://www.googleapis.com/drive/v3/files';
const DRIVE_UPLOAD_URL = 'https://www.googleapis.com/upload/drive/v3/files';
export const FOLDER_MIME = 'application/vnd.google-apps.folder';

async function checkResponse(res: Response): Promise<void> {
  if (res.status === 401) {
    throw new DriveAuthError();
  }
  if (!res.ok) {
    let message = `Google Drive request failed (${res.status})`;
    try {
      const body = (await res.json()) as { error?: { message?: string } };
      if (body.error?.message) {
        message = body.error.message;
      }
    } catch {
      // Keep default error message
    }
    throw new Error(message);
  }
}

function escapeQueryLiteral(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

export async function listDriveFiles(
  accessToken: string,
  options: { folderId?: string | null; search?: string } = {},
): Promise<DriveFileItem[]> {
  const clauses = ['trashed = false'];
  if (options.search && options.search.trim()) {
    clauses.push(`name contains '${escapeQueryLiteral(options.search.trim())}'`);
  } else if (options.folderId) {
    clauses.push(`'${escapeQueryLiteral(options.folderId)}' in parents`);
  } else {
    clauses.push(`'root' in parents`);
  }

  const params = new URLSearchParams({
    q: clauses.join(' and '),
    pageSize: '50',
    orderBy: 'folder,modifiedTime desc',
    fields: 'files(id,name,mimeType,size,modifiedTime,webViewLink,parents)',
  });

  const res = await fetch(`${DRIVE_FILES_URL}?${params.toString()}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  await checkResponse(res);
  const data = (await res.json()) as { files?: DriveFileItem[] };
  return data.files ?? [];
}

export async function createDriveFolder(
  accessToken: string,
  name: string,
  parentId?: string | null,
): Promise<DriveFileItem> {
  const metadata: Record<string, unknown> = {
    name: name.trim(),
    mimeType: FOLDER_MIME,
  };
  if (parentId) {
    metadata.parents = [parentId];
  }
  const res = await fetch(DRIVE_FILES_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(metadata),
  });
  await checkResponse(res);
  return (await res.json()) as DriveFileItem;
}

export async function uploadDriveFile(
  accessToken: string,
  file: File,
  parentId?: string | null,
): Promise<DriveFileItem> {
  const metadata: Record<string, unknown> = {
    name: file.name,
  };
  if (parentId) {
    metadata.parents = [parentId];
  }

  const form = new FormData();
  form.append(
    'metadata',
    new Blob([JSON.stringify(metadata)], { type: 'application/json' }),
  );
  form.append('file', file);

  const res = await fetch(`${DRIVE_UPLOAD_URL}?uploadType=multipart&fields=id,name,mimeType,size,modifiedTime,webViewLink`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}` },
    body: form,
  });
  await checkResponse(res);
  return (await res.json()) as DriveFileItem;
}

export async function renameDriveFile(
  accessToken: string,
  fileId: string,
  newName: string,
): Promise<DriveFileItem> {
  const res = await fetch(`${DRIVE_FILES_URL}/${encodeURIComponent(fileId)}?fields=id,name,mimeType,size,modifiedTime,webViewLink`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ name: newName.trim() }),
  });
  await checkResponse(res);
  return (await res.json()) as DriveFileItem;
}

export async function deleteDriveFile(
  accessToken: string,
  fileId: string,
): Promise<void> {
  const res = await fetch(`${DRIVE_FILES_URL}/${encodeURIComponent(fileId)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  await checkResponse(res);
}

export async function downloadDriveFile(
  accessToken: string,
  file: DriveFileItem,
): Promise<void> {
  let url = `${DRIVE_FILES_URL}/${encodeURIComponent(file.id)}?alt=media`;
  let downloadName = file.name;

  if (file.mimeType === 'application/vnd.google-apps.document') {
    url = `${DRIVE_FILES_URL}/${encodeURIComponent(file.id)}/export?mimeType=application/pdf`;
    if (!downloadName.endsWith('.pdf')) downloadName += '.pdf';
  } else if (file.mimeType === 'application/vnd.google-apps.spreadsheet') {
    url = `${DRIVE_FILES_URL}/${encodeURIComponent(file.id)}/export?mimeType=text/csv`;
    if (!downloadName.endsWith('.csv')) downloadName += '.csv';
  } else if (file.mimeType === 'application/vnd.google-apps.presentation') {
    url = `${DRIVE_FILES_URL}/${encodeURIComponent(file.id)}/export?mimeType=application/pdf`;
    if (!downloadName.endsWith('.pdf')) downloadName += '.pdf';
  }

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  await checkResponse(res);
  const blob = await res.blob();
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = downloadName;
  anchor.click();
  URL.revokeObjectURL(objectUrl);
}

export function formatBytes(raw?: string): string {
  const n = Number(raw);
  if (!raw || Number.isNaN(n) || n <= 0) return '—';
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

export function getReadableFileType(mimeType: string): string {
  if (mimeType === FOLDER_MIME) return 'Folder';
  if (mimeType === 'application/vnd.google-apps.document') return 'Google Doc';
  if (mimeType === 'application/vnd.google-apps.spreadsheet') return 'Google Sheet';
  if (mimeType === 'application/vnd.google-apps.presentation') return 'Google Slides';
  if (mimeType === 'application/pdf') return 'PDF';
  if (mimeType.startsWith('image/')) return 'Image';
  if (mimeType.startsWith('text/')) return 'Text';
  return 'File';
}
