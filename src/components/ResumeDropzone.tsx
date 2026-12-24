import { type ChangeEvent, type DragEvent, useRef, useState } from 'react';
import { AlertCircle, FileText, Trash2, UploadCloud } from 'lucide-react';
import {
  formatFileSize,
  RESUME_ACCEPTED_EXTENSIONS,
  RESUME_MAX_LABEL,
  validateResumeFile,
} from '../lib/enquiryValidation';

interface ResumeDropzoneProps {
  file: File | null;
  error?: string;
  /**
   * Optional real upload progress (0-100). Never shown unless a real upload
   * process passes a numeric value.
   */
  uploadProgress?: number | null;
  onFileSelect: (file: File | null, validationError?: string) => void;
}

export function ResumeDropzone({
  file,
  error,
  uploadProgress = null,
  onFileSelect,
}: ResumeDropzoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handlePickedFile = (picked: File | null) => {
    if (!picked) return;
    const validationErr = validateResumeFile(picked);
    if (validationErr) {
      onFileSelect(null, validationErr);
    } else {
      onFileSelect(picked, undefined);
    }
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
    const droppedFile = event.dataTransfer.files?.[0] ?? null;
    handlePickedFile(droppedFile);
  };

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const picked = event.target.files?.[0] ?? null;
    handlePickedFile(picked);
    event.target.value = '';
  };

  const handleRemove = () => {
    onFileSelect(null, undefined);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  return (
    <div>
      <label
        htmlFor="candidate-resume-upload"
        className="block text-xs font-semibold text-navy-900 mb-1.5"
      >
        Resume Upload <span className="text-red-600">*</span>
      </label>

      <input
        ref={inputRef}
        id="candidate-resume-upload"
        type="file"
        accept={RESUME_ACCEPTED_EXTENSIONS.join(',')}
        onChange={handleInputChange}
        aria-invalid={Boolean(error)}
        aria-describedby="resume-upload-hint resume-upload-error"
        className="sr-only"
      />

      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`rounded-xl border-2 border-dashed p-6 sm:p-7 text-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-600 ${
          error
            ? 'border-red-300 bg-red-50/40'
            : isDragging
              ? 'border-electric-600 bg-blue-50/60'
              : file
                ? 'border-electric-600/50 bg-surface-50'
                : 'border-slate-300 bg-surface-50 hover:border-electric-600/60 hover:bg-blue-50/25'
        }`}
      >
        {!file ? (
          <div className="flex flex-col items-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-navy-900 text-white mb-3">
              <UploadCloud className="h-5 w-5" aria-hidden="true" />
            </div>
            <p className="font-display text-sm font-semibold text-navy-900">
              Drag and drop your resume here, or click to browse
            </p>
            <p id="resume-upload-hint" className="mt-1.5 text-xs text-ink-500">
              Accepted formats: PDF, DOC, DOCX · Maximum file size: {RESUME_MAX_LABEL}
            </p>
          </div>
        ) : (
          <div
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3 min-w-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-electric-600 text-white">
                <FileText className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-navy-900 truncate">
                  {file.name}
                </p>
                <p className="text-xs text-ink-500 tabular-nums">
                  {formatFileSize(file.size)} · Ready for secure upload
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-navy-900 hover:border-navy-900 transition-colors cursor-pointer"
              >
                Replace
              </button>
              <button
                type="button"
                onClick={handleRemove}
                aria-label="Remove selected resume"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-white text-ink-500 hover:text-red-700 hover:border-red-300 transition-colors cursor-pointer"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* Only renders when a real upload progress value is supplied */}
        {typeof uploadProgress === 'number' &&
          uploadProgress >= 0 &&
          uploadProgress <= 100 && (
            <div className="mt-4 text-left" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between text-xs text-ink-600 mb-1">
                <span>Uploading resume</span>
                <span className="tabular-nums font-medium">{uploadProgress}%</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
                <div
                  className="h-full rounded-full bg-electric-600 transition-[width] duration-150"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}
      </div>

      {error && (
        <p
          id="resume-upload-error"
          role="alert"
          className="mt-2 flex items-center gap-1.5 text-xs text-red-700"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
