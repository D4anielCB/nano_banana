
import React from 'react';
import { AppState, SetAppState, GeneratedImage } from '../types';

interface RightPanelProps {
  appState: AppState;
  setAppState: SetAppState;
}

const RightPanel: React.FC<RightPanelProps> = ({ appState, setAppState }) => {
  const { generatedImages, isLoading, error } = appState;

  const handleImageClick = (image: GeneratedImage) => {
    setAppState(prev => ({...prev, activeImage: image}));
  }

  const renderContent = () => {
    if (isLoading && generatedImages.length === 0) {
      return (
        <div id="loadingContainer" className="loading-container flex flex-col items-center justify-center text-center">
          <div className="loading-spinner w-16 h-16 border-4 border-t-transparent border-blue-500 rounded-full animate-spin"></div>
          <div className="loading-text text-xl mt-4 text-gray-300">Gerando sua imagem...</div>
        </div>
      );
    }

    if (error) {
        return (
            <div className="result-placeholder flex flex-col items-center justify-center text-center text-red-400">
                <div className="result-placeholder-icon text-6xl mb-4">⚠️</div>
                <div className="text-xl font-semibold">Ocorreu um erro</div>
                <p className="mt-2 text-gray-400 max-w-sm">{error}</p>
            </div>
        )
    }

    if (generatedImages.length > 0) {
      return (
        <div className="w-full h-full overflow-y-auto">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {generatedImages.map((image, index) => (
                <div key={image.url + index} className="aspect-square bg-gray-800 rounded-lg overflow-hidden cursor-pointer group relative" onClick={() => handleImageClick(image)}>
                    <img src={image.url} alt={`Generated Art ${index + 1}`} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all duration-300 flex items-center justify-center">
                        <span className="text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300">🔍</span>
                    </div>
                </div>
            ))}
            </div>
        </div>
      );
    }

    return (
      <div id="resultPlaceholder" className="result-placeholder flex flex-col items-center justify-center text-center text-gray-600">
        <div className="result-placeholder-icon text-8xl mb-4">🎨</div>
        <div className="text-2xl font-semibold">Sua obra de arte aparecerá aqui</div>
      </div>
    );
  };

  return (
    <div className="right-panel lg:w-2/3 xl:w-3/4 bg-gray-900 p-6 lg:p-10 flex items-center justify-center h-screen max-h-screen">
      {renderContent()}
    </div>
  );
};

export default RightPanel;