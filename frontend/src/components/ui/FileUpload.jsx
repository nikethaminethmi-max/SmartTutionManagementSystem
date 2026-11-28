import React, { useState, useRef } from 'react';
import { UploadCloud, File, X, AlertCircle } from 'lucide-react';

function FileUpload({
  accept = '.pdf,.png,.jpg,.jpeg',
  maxSizeMB = 5,
  onFileSelect,
  multiple = false,
  label = 'Upload Document',
  helpText = 'PDF, PNG or JPG up to 5MB',
  error,
}) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [validationError, setValidationError] = useState('');
  const fileInputRef = useRef(null);

  const handleFiles = (filesList) => {
    const filesArray = Array.from(filesList);
    let invalid = '';

    const validFiles = filesArray.filter((file) => {
      if (file.size > maxSizeMB * 1024 * 1024) {
        invalid = `File "${file.name}" exceeds ${maxSizeMB}MB limit.`;
        return false;
      }
      return true;
    });

    if (invalid) {
      setValidationError(invalid);
      return;
    }

    setValidationError('');
    setSelectedFiles(multiple ? [...selectedFiles, ...validFiles] : [validFiles[0]]);
    if (onFileSelect) {
      onFileSelect(multiple ? validFiles : validFiles[0]);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleRemove = (index, e) => {
    e.stopPropagation();
    const updated = selectedFiles.filter((_, i) => i !== index);
    setSelectedFiles(updated);
    if (onFileSelect) {
      onFileSelect(multiple ? updated : null);
    }
  };

  return (
    <div className="w-full space-y-2">
      {label && <label className="block text-sm font-medium text-[#0F172A]">{label}</label>}

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`relative flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-card cursor-pointer transition-colors ${
          isDragOver
            ? 'border-[#4F7CBC] bg-[#CADCF7]/40'
            : 'border-[#BAC9C1] bg-white hover:bg-[#CADCF7]/15'
        }`}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
        aria-label="Upload file dropzone"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={(e) => {
            if (e.target.files && e.target.files.length > 0) {
              handleFiles(e.target.files);
            }
          }}
          className="hidden"
        />

        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#CADCF7]">
          <UploadCloud className="h-6 w-6 text-[#2E5A88]" />
        </div>

        <p className="mt-3 text-sm font-medium text-[#0F172A]">
          <span className="text-[#2E5A88] underline underline-offset-2">Click to browse</span> or drag and drop
        </p>
        <p className="mt-1 text-xs text-[#475569]">{helpText}</p>
      </div>

      {(validationError || error) && (
        <p className="text-xs text-[#B91C1C] flex items-center gap-1 mt-1">
          <AlertCircle size={14} />
          {validationError || error}
        </p>
      )}

      {selectedFiles.length > 0 && (
        <ul className="mt-3 space-y-2" aria-label="Selected files">
          {selectedFiles.map((file, idx) => (
            <li
              key={`${file.name}-${idx}`}
              className="flex items-center justify-between p-2.5 rounded-lg bg-white border border-[#BAC9C1]/50 text-xs"
            >
              <div className="flex items-center gap-2 truncate">
                <File className="h-4 w-4 text-[#2E5A88] shrink-0" />
                <span className="font-medium text-[#0F172A] truncate">{file.name}</span>
                <span className="text-[#475569] shrink-0">
                  ({(file.size / (1024 * 1024)).toFixed(2)} MB)
                </span>
              </div>
              <button
                type="button"
                onClick={(e) => handleRemove(idx, e)}
                className="p-1 rounded hover:bg-gray-100 text-[#475569] hover:text-[#B91C1C]"
                aria-label={`Remove ${file.name}`}
              >
                <X size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default FileUpload;

