
import React from 'react';

interface UploadAreaProps {
  id: string;
  label: string;
  subtext?: string;
  imagePreviewSrc: string;
  onUploadClick: () => void;
  onFileChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  uploadRef: React.RefObject<HTMLInputElement>;
  isDual?: boolean;
}

const UploadArea: React.FC<UploadAreaProps> = ({ id, label, subtext, imagePreviewSrc, onUploadClick, onFileChange, uploadRef, isDual = false }) => {
  const containerClass = isDual
    ? "upload-area-dual border-2 border-dashed border-gray-600 rounded-lg p-4 flex items-center space-x-4 cursor-pointer hover:border-blue-500 transition relative"
    : "upload-area border-2 border-dashed border-gray-600 rounded-lg p-6 text-center cursor-pointer hover:border-blue-500 transition relative";
  
  return (
    <div className={containerClass} onClick={onUploadClick}>
       {imagePreviewSrc ? (
        <img id={`${id.replace('Upload', 'Preview')}`} src={imagePreviewSrc} alt="Preview" className="image-preview absolute inset-0 w-full h-full object-cover rounded-lg" />
      ) : (
        <>
            <div className="text-4xl">{isDual ? null : '📁'}</div>
            <div className="flex flex-col text-left">
                <span className="font-semibold text-gray-200">{label}</span>
                <span className="upload-text text-sm text-gray-400">{subtext ?? 'Clique para selecionar'}</span>
            </div>
        </>
      )}
      <input
        type="file"
        id={id}
        accept="image/*"
        className="hidden"
        onChange={onFileChange}
        ref={uploadRef}
      />
    </div>
  );
};

export default UploadArea;
