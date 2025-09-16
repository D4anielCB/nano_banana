import React from 'react';
import { AppState, SetAppState } from '../types';

interface ImageDetailModalProps {
  appState: AppState;
  setAppState: SetAppState;
}

const ImageDetailModal: React.FC<ImageDetailModalProps> = ({ appState, setAppState }) => {
  const { activeImage } = appState;

  if (!activeImage) return null;

  const { url, prompt } = activeImage;

  const handleClose = () => {
    setAppState(prev => ({ ...prev, activeImage: null }));
  };

  const handleDownload = () => {
    if (!url) return;
    const link = document.createElement('a');
    link.href = url;
    link.download = `ai-image-${Date.now()}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleEdit = () => {
    if (!url) return;
    fetch(url)
        .then(res => res.blob())
        .then(blob => {
            const reader = new FileReader();
            reader.onload = () => {
                const base64String = (reader.result as string).split(',')[1];
                setAppState(prev => ({
                    ...prev,
                    mode: 'edit',
                    image1: { base64: base64String, mimeType: blob.type },
                    activeImage: null, // Close modal
                    showTwoImageUpload: false,
                    prompt: '',
                    error: null,
                }));
            };
            reader.readAsDataURL(blob);
        });
  };

  const handleDelete = () => {
    if(!url) return;
    setAppState(prev => ({
        ...prev,
        generatedImages: prev.generatedImages.filter(img => img.url !== url),
        activeImage: null, // Close modal
    }));
  };

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-80 flex flex-col items-center justify-center p-4 z-50"
      onClick={handleClose}
    >
      <div 
        className="modal-content bg-gray-800 rounded-lg overflow-hidden w-full max-w-4xl flex flex-col relative"
        onClick={e => e.stopPropagation()} // Prevent click inside from closing modal
      >
        <button 
          className="absolute top-2 right-2 text-white bg-black bg-opacity-50 rounded-full w-8 h-8 flex items-center justify-center text-xl z-10 hover:bg-opacity-75"
          onClick={handleClose}
        >
          &times;
        </button>
        <div className="w-full max-h-[75vh] flex items-center justify-center bg-gray-900">
            <img src={url} alt="Generated Art Detail" className="w-auto h-auto max-w-full max-h-[75vh] object-contain" />
        </div>
        
        {prompt && (
            <div className="p-4 bg-gray-800 border-t border-gray-700">
                <p className="text-xs text-gray-400 max-h-20 overflow-y-auto leading-relaxed">
                    <strong className="font-semibold text-gray-200 block mb-1">Prompt:</strong> 
                    {prompt}
                </p>
            </div>
        )}

        <div className="grid grid-cols-3 gap-2 p-4 bg-gray-900 border-t border-gray-700">
            <button className="modal-btn bg-gray-600 hover:bg-gray-500 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center transition" onClick={handleEdit}>✏️ Editar</button>
            <button className="modal-btn bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center transition" onClick={handleDownload}>💾 Salvar</button>
            <button className="modal-btn bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center transition" onClick={handleDelete}>🗑️ Apagar</button>
        </div>
      </div>
    </div>
  );
};

export default ImageDetailModal;