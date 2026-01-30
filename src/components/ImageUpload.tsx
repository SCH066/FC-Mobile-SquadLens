import React, { useCallback, useState, useRef, useEffect } from 'react';

const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const ACCEPTED_EXT = ['.jpg', '.jpeg', '.png', '.webp'];

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function validateFile(file: File): string | null {
  if (!ACCEPTED_TYPES.includes(file.type)) {
    return `僅支援 ${ACCEPTED_EXT.join(', ')} 格式`;
  }
  if (file.size > MAX_SIZE_BYTES) {
    return `檔案不得超過 5MB（目前 ${formatFileSize(file.size)}）`;
  }
  return null;
}

export interface ImageUploadProps {
  onFileSelect?: (file: File) => void;
  onClear?: () => void;
  className?: string;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({
  onFileSelect,
  onClear,
  className = '',
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const clearPreview = useCallback(() => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
  }, [previewUrl]);

  const setFileWithPreview = useCallback(
    (newFile: File | null) => {
      clearPreview();
      setFile(newFile);
      setError(null);
      if (newFile) {
        setPreviewUrl(URL.createObjectURL(newFile));
        onFileSelect?.(newFile);
      } else {
        onClear?.();
      }
    },
    [clearPreview, onFileSelect, onClear]
  );

  useEffect(() => {
    return () => clearPreview();
  }, [clearPreview]);

  const handleFile = useCallback(
    (selectedFile: File | null) => {
      if (!selectedFile) {
        setFileWithPreview(null);
        return;
      }
      const err = validateFile(selectedFile);
      if (err) {
        setError(err);
        setFileWithPreview(null);
        return;
      }
      setFileWithPreview(selectedFile);
    },
    [setFileWithPreview]
  );

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);
      const item = e.dataTransfer.files[0];
      if (item?.type?.startsWith('image/')) {
        handleFile(item);
      } else if (item) {
        setError(`僅支援 ${ACCEPTED_EXT.join(', ')} 格式`);
      }
    },
    [handleFile]
  );

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const selected = e.target.files?.[0] ?? null;
      handleFile(selected);
      e.target.value = '';
    },
    [handleFile]
  );

  const handleClick = useCallback(() => {
    inputRef.current?.click();
  }, []);

  const handleRemove = useCallback(() => {
    setFileWithPreview(null);
    setError(null);
  }, [setFileWithPreview]);

  return (
    <div className={className}>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_EXT.join(',')}
        onChange={handleInputChange}
        className="hidden"
        aria-label="選擇截圖檔案"
      />

      {!file ? (
        <div
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={handleClick}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleClick();
            }
          }}
          className={`
            relative flex min-h-[200px] cursor-pointer flex-col items-center justify-center
            rounded-xl border-2 border-dashed transition-all duration-200
            bg-slate-900/50
            ${isDragging
              ? 'border-ea-blue bg-ea-blue/10'
              : 'border-slate-600 hover:border-ea-blue/50 hover:bg-slate-800/50'
            }
          `}
        >
          <div className="flex flex-col items-center gap-2 text-center">
            <svg
              className="h-12 w-12 text-slate-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            <p className="text-sm font-medium text-slate-300">
              <span className="text-ea-blue">拖放截圖</span>到這裡，或點擊選擇檔案
            </p>
            <p className="text-xs text-slate-500">
              JPG、PNG、WebP，最大 5MB
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="relative overflow-hidden rounded-xl border border-slate-600 bg-slate-900/50">
            <img
              src={previewUrl ?? undefined}
              alt="截圖預覽"
              className="h-auto max-h-[320px] w-full object-contain"
            />
            <div className="absolute right-2 top-2 flex gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleClick();
                }}
                className="rounded-lg bg-slate-800/90 px-3 py-1.5 text-xs font-medium text-slate-200 shadow-lg transition hover:bg-slate-700"
              >
                更換
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemove();
                }}
                className="rounded-lg bg-red-900/80 px-3 py-1.5 text-xs font-medium text-red-100 shadow-lg transition hover:bg-red-800"
              >
                移除
              </button>
            </div>
          </div>
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{file.name}</span>
            <span>{formatFileSize(file.size)}</span>
          </div>
        </div>
      )}

      {error && (
        <div
          className="mt-2 rounded-lg border border-red-500/50 bg-red-950/30 px-3 py-2 text-sm text-red-200"
          role="alert"
        >
          {error}
        </div>
      )}
    </div>
  );
};
