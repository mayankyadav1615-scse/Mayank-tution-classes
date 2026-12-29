import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Folder,
  FileText,
  Upload,
  FolderPlus,
  RefreshCw,
  Search,
  Download,
  ExternalLink,
  Pencil,
  Trash2,
  ChevronRight,
  AlertCircle,
  CheckCircle2,
  X,
} from 'lucide-react';
import {
  DriveAuthError,
  FOLDER_MIME,
  createDriveFolder,
  deleteDriveFile,
  downloadDriveFile,
  formatBytes,
  getReadableFileType,
  listDriveFiles,
  renameDriveFile,
  uploadDriveFile,
  type DriveFileItem,
} from '../lib/driveApi';
import { formatShortDate } from '../lib/validation';
import { GoogleSignInButton } from './GoogleSignInButton';

interface DriveNotesSectionProps {
  accessToken: string | null;
  isSigningIn: boolean;
  onConnectDrive: () => Promise<void>;
  onTokenExpired: () => void;
}

interface Crumb {
  id: string | null;
  name: string;
}

export function DriveNotesSection({
  accessToken,
  isSigningIn,
  onConnectDrive,
  onTokenExpired,
}: DriveNotesSectionProps) {
  const [files, setFiles] = useState<DriveFileItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [breadcrumbs, setBreadcrumbs] = useState<Crumb[]>([{ id: null, name: 'My Drive' }]);
  const [busyAction, setBusyAction] = useState<string | null>(null);

  // Dialog states
  const [showFolderModal, setShowFolderModal] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [renameTarget, setRenameTarget] = useState<DriveFileItem | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<DriveFileItem | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const currentFolder = breadcrumbs[breadcrumbs.length - 1];

  const showNotice = (text: string) => {
    setNotice(text);
    window.setTimeout(() => setNotice(null), 4000);
  };

  const fetchFiles = useCallback(
    async (folderId: string | null, search: string) => {
      if (!accessToken) return;
      setLoading(true);
      setError(null);
      try {
        const result = await listDriveFiles(accessToken, { folderId, search });
        setFiles(result);
      } catch (err) {
        if (err instanceof DriveAuthError) {
          onTokenExpired();
          setError(err.message);
        } else {
          setError(err instanceof Error ? err.message : 'Unable to load Google Drive files.');
        }
      } finally {
        setLoading(false);
      }
    },
    [accessToken, onTokenExpired],
  );

  useEffect(() => {
    if (!accessToken) {
      setFiles([]);
      return;
    }
    void fetchFiles(currentFolder.id, searchQuery);
  }, [accessToken, currentFolder.id, fetchFiles]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void fetchFiles(currentFolder.id, searchQuery);
  };

  const handleOpenFolder = (folder: DriveFileItem) => {
    setSearchQuery('');
    setBreadcrumbs((prev) => [...prev, { id: folder.id, name: folder.name }]);
  };

  const handleJumpCrumb = (idx: number) => {
    setSearchQuery('');
    setBreadcrumbs((prev) => prev.slice(0, idx + 1));
  };

  const handleCreateFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accessToken || !newFolderName.trim()) return;
    setBusyAction('create-folder');
    try {
      await createDriveFolder(accessToken, newFolderName.trim(), currentFolder.id);
      setShowFolderModal(false);
      setNewFolderName('');
      showNotice('Created folder in Google Drive.');
      await fetchFiles(currentFolder.id, searchQuery);
    } catch (err) {
      if (err instanceof DriveAuthError) onTokenExpired();
      setError(err instanceof Error ? err.message : 'Could not create folder.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !accessToken) return;
    setBusyAction('upload');
    setError(null);
    try {
      await uploadDriveFile(accessToken, file, currentFolder.id);
      showNotice(`Uploaded "${file.name}" to Google Drive.`);
      await fetchFiles(currentFolder.id, searchQuery);
    } catch (err) {
      if (err instanceof DriveAuthError) onTokenExpired();
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleConfirmRename = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accessToken || !renameTarget || !renameValue.trim()) return;
    setBusyAction('rename');
    try {
      await renameDriveFile(accessToken, renameTarget.id, renameValue.trim());
      showNotice(`Renamed to "${renameValue.trim()}".`);
      setRenameTarget(null);
      setRenameValue('');
      await fetchFiles(currentFolder.id, searchQuery);
    } catch (err) {
      if (err instanceof DriveAuthError) onTokenExpired();
      setError(err instanceof Error ? err.message : 'Could not rename file.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!accessToken || !deleteTarget) return;
    setBusyAction('delete');
    try {
      await deleteDriveFile(accessToken, deleteTarget.id);
      showNotice(`Deleted "${deleteTarget.name}" from Google Drive.`);
      setDeleteTarget(null);
      await fetchFiles(currentFolder.id, searchQuery);
    } catch (err) {
      if (err instanceof DriveAuthError) onTokenExpired();
      setError(err instanceof Error ? err.message : 'Could not delete file.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleDownload = async (item: DriveFileItem) => {
    if (!accessToken) return;
    setBusyAction(item.id);
    try {
      await downloadDriveFile(accessToken, item);
      showNotice(`Downloaded "${item.name}".`);
    } catch (err) {
      if (err instanceof DriveAuthError) onTokenExpired();
      setError(err instanceof Error ? err.message : 'Could not download file.');
    } finally {
      setBusyAction(null);
    }
  };

  // Signed-out / unlinked Drive view (real auth gate, zero fake data)
  if (!accessToken) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-8 md:p-12 text-center space-y-5">
        <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center mx-auto">
          <Folder className="w-6 h-6" aria-hidden="true" />
        </div>
        <div className="max-w-lg mx-auto space-y-2">
          <h2 className="font-display text-2xl font-semibold text-gray-900">
            Connect Google Drive for Study Files
          </h2>
          <p className="text-sm text-gray-600 leading-relaxed">
            Access, upload, organize, download, and manage your real PDF notes, worksheets, and question papers directly from Google Drive inside Mayank Tuition Classes.
          </p>
        </div>
        {error && (
          <p className="text-xs text-red-700 max-w-md mx-auto">{error}</p>
        )}
        <div className="flex justify-center pt-1">
          <GoogleSignInButton
            onClick={() => void onConnectDrive()}
            disabled={isSigningIn}
            label={isSigningIn ? 'Connecting…' : 'Sign in with Google'}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md">
          <Search
            className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Google Drive files…"
            aria-label="Search Google Drive files"
            className="w-full pl-9 pr-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:bg-white"
          />
        </form>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={(e) => void handleFileSelected(e)}
          />
          <button
            type="button"
            disabled={busyAction === 'upload'}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-60 cursor-pointer whitespace-nowrap"
          >
            <Upload className="w-4 h-4" aria-hidden="true" />
            <span>{busyAction === 'upload' ? 'Uploading…' : 'Upload File'}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowFolderModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-gray-800 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer whitespace-nowrap"
          >
            <FolderPlus className="w-4 h-4" aria-hidden="true" />
            <span>New Folder</span>
          </button>
          <button
            type="button"
            aria-label="Refresh files"
            onClick={() => void fetchFiles(currentFolder.id, searchQuery)}
            className="inline-flex items-center justify-center w-9 h-9 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Breadcrumbs */}
      <nav aria-label="Google Drive folders" className="flex flex-wrap items-center gap-1 text-sm text-gray-600">
        {breadcrumbs.map((crumb, idx) => {
          const isLast = idx === breadcrumbs.length - 1;
          return (
            <span key={`${crumb.id ?? 'root'}-${idx}`} className="inline-flex items-center gap-1">
              {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-gray-400" aria-hidden="true" />}
              <button
                type="button"
                onClick={() => handleJumpCrumb(idx)}
                className={`cursor-pointer hover:text-blue-700 ${
                  isLast ? 'font-semibold text-gray-900' : 'text-gray-600'
                }`}
              >
                {crumb.name}
              </button>
            </span>
          );
        })}
      </nav>

      {notice && (
        <div
          role="status"
          className="flex items-center gap-2 px-4 py-3 text-sm bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{notice}</span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm bg-red-50 border border-red-200 text-red-800 rounded-lg"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => void fetchFiles(currentFolder.id, searchQuery)}
            className="text-xs font-medium underline cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Real File Table */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-x-auto">
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3, 4].map((row) => (
              <div key={row} className="h-10 bg-gray-100 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : files.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <Folder className="w-8 h-8 text-gray-400 mx-auto" aria-hidden="true" />
            <h3 className="font-display text-lg font-semibold text-gray-900">
              No files in this folder
            </h3>
            <p className="text-sm text-gray-600">
              Upload a PDF note or create a folder to organize your study materials in Google Drive.
            </p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50 text-xs font-medium text-gray-600">
                <th className="px-5 py-3.5">Name</th>
                <th className="px-4 py-3.5">Type</th>
                <th className="px-4 py-3.5">Modified</th>
                <th className="px-4 py-3.5 text-right">Size</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {files.map((item) => {
                const isFolder = item.mimeType === FOLDER_MIME;
                return (
                  <tr key={item.id} className="hover:bg-gray-50/70">
                    <td className="px-5 py-3.5">
                      {isFolder ? (
                        <button
                          type="button"
                          onClick={() => handleOpenFolder(item)}
                          className="inline-flex items-center gap-2.5 font-medium text-gray-900 hover:text-blue-700 cursor-pointer text-left"
                        >
                          <Folder className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
                          <span className="truncate max-w-[300px]">{item.name}</span>
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-2.5 text-gray-900">
                          <FileText className="w-4 h-4 text-gray-500 shrink-0" aria-hidden="true" />
                          <span className="truncate max-w-[300px]">{item.name}</span>
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-gray-600">
                      {getReadableFileType(item.mimeType)}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-gray-600 tabular-nums">
                      {formatShortDate(item.modifiedTime)}
                    </td>
                    <td className="px-4 py-3.5 text-right text-xs font-mono-tabular text-gray-600">
                      {isFolder ? '—' : formatBytes(item.size)}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        {item.webViewLink && (
                          <a
                            href={item.webViewLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open ${item.name} in Google Drive`}
                            className="p-1.5 text-gray-500 hover:text-blue-700 hover:bg-blue-50 rounded-md"
                          >
                            <ExternalLink className="w-4 h-4" aria-hidden="true" />
                          </a>
                        )}
                        {!isFolder && (
                          <button
                            type="button"
                            disabled={busyAction === item.id}
                            aria-label={`Download ${item.name}`}
                            onClick={() => void handleDownload(item)}
                            className="p-1.5 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-md cursor-pointer disabled:opacity-50"
                          >
                            <Download className="w-4 h-4" aria-hidden="true" />
                          </button>
                        )}
                        <button
                          type="button"
                          aria-label={`Rename ${item.name}`}
                          onClick={() => {
                            setRenameTarget(item);
                            setRenameValue(item.name);
                          }}
                          className="p-1.5 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-md cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${item.name}`}
                          onClick={() => setDeleteTarget(item)}
                          className="p-1.5 text-gray-500 hover:text-red-700 hover:bg-red-50 rounded-md cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Create Folder Modal */}
      {showFolderModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          onClick={() => setShowFolderModal(false)}
        >
          <form
            onSubmit={handleCreateFolder}
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-gray-200 rounded-xl max-w-md w-full p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-semibold text-gray-900">
                Create Folder
              </h3>
              <button
                type="button"
                aria-label="Close dialog"
                onClick={() => setShowFolderModal(false)}
                className="p-1 text-gray-500 hover:bg-gray-100 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Folder Name
              </label>
              <input
                required
                autoFocus
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                placeholder="e.g. Class 12 Physics Notes"
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:bg-white"
              />
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowFolderModal(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busyAction === 'create-folder'}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 cursor-pointer"
              >
                {busyAction === 'create-folder' ? 'Creating…' : 'Create'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Rename Confirmation Modal (Explicit Confirmation for Mutating Drive Files) */}
      {renameTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          onClick={() => setRenameTarget(null)}
        >
          <form
            onSubmit={handleConfirmRename}
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-gray-200 rounded-xl max-w-md w-full p-6 space-y-4"
          >
            <h3 className="font-display text-xl font-semibold text-gray-900">
              Confirm Rename in Google Drive
            </h3>
            <p className="text-sm text-gray-600">
              Rename <span className="font-medium text-gray-900">“{renameTarget.name}”</span> in your Google Drive?
            </p>
            <input
              required
              autoFocus
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:bg-white"
            />
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRenameTarget(null)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busyAction === 'rename'}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 cursor-pointer"
              >
                {busyAction === 'rename' ? 'Renaming…' : 'Confirm Rename'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal (Mandatory Destructive Operation Confirmation) */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-gray-200 rounded-xl max-w-md w-full p-6 space-y-4"
          >
            <h3 className="font-display text-xl font-semibold text-gray-900">
              Delete from Google Drive?
            </h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              Permanently delete{' '}
              <span className="font-semibold text-gray-900">“{deleteTarget.name}”</span>{' '}
              from your Google Drive? This action cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyAction === 'delete'}
                onClick={() => void handleConfirmDelete()}
                className="px-4 py-2 text-sm font-medium text-white bg-red-700 rounded-lg hover:bg-red-800 cursor-pointer disabled:opacity-60"
              >
                {busyAction === 'delete' ? 'Deleting…' : 'Delete File'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
