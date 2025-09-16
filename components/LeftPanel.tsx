
import React, { useRef } from 'react';
import { AppState, SetAppState, Mode, CreateFunction, EditFunction, ImageFile, AspectRatio, StickerStyle, LogoStyle, ComicStyle } from '../types';
import { generateImageWithGemini } from '../services/geminiService';
import FunctionCard from './FunctionCard';
import UploadArea from './UploadArea';

interface LeftPanelProps {
  appState: AppState;
  setAppState: SetAppState;
}

const StyleButton: React.FC<{ label: string; isActive: boolean; onClick: () => void }> = ({ label, isActive, onClick }) => (
  <button
    onClick={onClick}
    className={`py-2 px-1 text-sm rounded-md transition flex-grow text-center ${isActive ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}
  >
    {label}
  </button>
);

const LeftPanel: React.FC<LeftPanelProps> = ({ appState, setAppState }) => {
  const { 
    mode, createFunction, editFunction, prompt, isLoading, 
    showTwoImageUpload, image1, image2, aspectRatio,
    stickerStyle, logoStyle, logoColor, comicStyle
  } = appState;

  const imageUploadRef = useRef<HTMLInputElement>(null);
  const imageUpload1Ref = useRef<HTMLInputElement>(null);
  const imageUpload2Ref = useRef<HTMLInputElement>(null);
  
  const handleModeChange = (newMode: Mode) => {
    setAppState(prev => ({ ...prev, mode: newMode, image1: null, image2: null, error: null }));
  };
  
  const handleCreateFuncChange = (func: CreateFunction) => {
    setAppState(prev => ({ 
      ...prev, 
      createFunction: func,
      logoColor: '', // Reset color field when switching
    }));
  };
  
  const handleEditFuncChange = (func: EditFunction, requiresTwo: boolean) => {
    setAppState(prev => ({ ...prev, editFunction: func, showTwoImageUpload: requiresTwo }));
  };

  const handlePromptChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setAppState(prev => ({ ...prev, prompt: e.target.value }));
  };

  const handleAspectRatioChange = (ratio: AspectRatio) => {
    setAppState(prev => ({ ...prev, aspectRatio: ratio }));
  };

  const handleStickerStyleChange = (style: StickerStyle) => {
    setAppState(prev => ({ ...prev, stickerStyle: style }));
  };

  const handleLogoStyleChange = (style: LogoStyle) => {
    setAppState(prev => ({ ...prev, logoStyle: style }));
  };

  const handleLogoColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAppState(prev => ({ ...prev, logoColor: e.target.value }));
  };

  const handleComicStyleChange = (style: ComicStyle) => {
    setAppState(prev => ({ ...prev, comicStyle: style }));
  };

  const fileToBase64 = (file: File): Promise<ImageFile> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64String = (reader.result as string).split(',')[1];
        resolve({ base64: base64String, mimeType: file.type });
      };
      reader.onerror = error => reject(error);
    });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, imageIndex?: number) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setAppState(prev => ({ ...prev, error: "File size cannot exceed 10MB."}));
        return;
      }
      const imageFile = await fileToBase64(file);
      if (imageIndex === 1) {
        setAppState(prev => ({ ...prev, image1: imageFile }));
      } else if (imageIndex === 2) {
        setAppState(prev => ({ ...prev, image2: imageFile }));
      } else {
        setAppState(prev => ({ ...prev, image1: imageFile }));
      }
    }
  };

  const generateImage = async () => {
    if (isLoading || !prompt) return;

    setAppState(prev => ({ ...prev, isLoading: true, error: null }));
    try {
      const newImage = await generateImageWithGemini(appState);
      setAppState(prev => ({ 
        ...prev, 
        generatedImages: [newImage, ...prev.generatedImages] 
      }));
    } catch (error) {
      setAppState(prev => ({ ...prev, error: error as string }));
    } finally {
      setAppState(prev => ({ ...prev, isLoading: false }));
    }
  };

  const backToEditFunctions = () => {
    setAppState(prev => ({ ...prev, showTwoImageUpload: false }));
  };

  const aspectRatios: AspectRatio[] = ['1:1', '16:9', '9:16', '4:3', '3:4'];
  const stickerStyles: StickerStyle[] = ['Die-cut', 'Circular', 'Quadrado', 'Personagem'];
  const logoStyles: LogoStyle[] = ['Minimalista', 'Moderno', 'Vintage', 'Geométrico'];
  const comicStyles: ComicStyle[] = ['Americano', 'Mangá', 'Cartoon', 'Noir'];


  return (
    <div className="left-panel lg:w-1/3 xl:w-1/4 bg-gray-800 p-6 flex flex-col space-y-6 overflow-y-auto h-screen">
      <header>
        <h1 className="panel-title text-3xl font-bold text-white">🎨 AI Image Studio</h1>
        <p className="panel-subtitle text-gray-400">Gerador profissional de imagens</p>
      </header>

      <div className="prompt-section">
        <div className="section-title text-lg font-semibold mb-2 text-gray-200">
          {mode === 'create' && createFunction === 'text' ? '📝 Texto para o Logo' : '💭 Descreva sua ideia'}
        </div>
        <textarea 
          id="prompt"
          className="prompt-input w-full bg-gray-700 border border-gray-600 rounded-lg p-3 text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:outline-none transition"
          placeholder={mode === 'create' && createFunction === 'text' ? "Digite o texto do logo..." : "Descreva a imagem que você deseja criar..."}
          rows={4}
          value={prompt}
          onChange={handlePromptChange}
        />
      </div>

      <div className="mode-toggle flex bg-gray-700 rounded-lg p-1">
        <button
          className={`mode-btn w-1/2 py-2 rounded-md transition ${mode === 'create' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-gray-600'}`}
          data-mode="create"
          onClick={() => handleModeChange('create')}
        >
          Criar
        </button>
        <button
          className={`mode-btn w-1/2 py-2 rounded-md transition ${mode === 'edit' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-gray-600'}`}
          data-mode="edit"
          onClick={() => handleModeChange('edit')}
        >
          Editar
        </button>
      </div>
      
      {mode === 'create' && (
        <>
          <div id="createFunctions" className="functions-section">
            <div className="functions-grid grid grid-cols-2 gap-4">
              <FunctionCard icon="✨" name="Prompt" dataFunction="free" isActive={createFunction === 'free'} onClick={() => handleCreateFuncChange('free')} />
              <FunctionCard icon="🏷️" name="Adesivos" dataFunction="sticker" isActive={createFunction === 'sticker'} onClick={() => handleCreateFuncChange('sticker')} />
              <FunctionCard icon="📝" name="Logo" dataFunction="text" isActive={createFunction === 'text'} onClick={() => handleCreateFuncChange('text')} />
              <FunctionCard icon="💭" name="HQ" dataFunction="comic" isActive={createFunction === 'comic'} onClick={() => handleCreateFuncChange('comic')} />
            </div>
          </div>

          {createFunction === 'sticker' && (
            <div className="options-section">
              <div className="section-title text-lg font-semibold mb-2 text-gray-200">✨ Estilo do Adesivo</div>
              <div className="flex gap-2">
                {stickerStyles.map(style => (
                  <StyleButton key={style} label={style} isActive={stickerStyle === style} onClick={() => handleStickerStyleChange(style)} />
                ))}
              </div>
            </div>
          )}

          {createFunction === 'text' && (
            <div className="options-section space-y-4">
              <div>
                <div className="section-title text-lg font-semibold mb-2 text-gray-200">🎨 Estilo do Logo</div>
                <div className="flex gap-2">
                  {logoStyles.map(style => (
                    <StyleButton key={style} label={style} isActive={logoStyle === style} onClick={() => handleLogoStyleChange(style)} />
                  ))}
                </div>
              </div>
              <div>
                <div className="section-title text-lg font-semibold mb-2 text-gray-200">🌈 Cor Predominante (Opcional)</div>
                <input 
                  type="text"
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2 text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:outline-none transition"
                  placeholder="Ex: azul, vermelho e preto"
                  value={logoColor}
                  onChange={handleLogoColorChange}
                />
              </div>
            </div>
          )}

          {createFunction === 'comic' && (
             <div className="options-section">
              <div className="section-title text-lg font-semibold mb-2 text-gray-200">💥 Estilo de HQ</div>
              <div className="flex gap-2">
                {comicStyles.map(style => (
                  <StyleButton key={style} label={style} isActive={comicStyle === style} onClick={() => handleComicStyleChange(style)} />
                ))}
              </div>
            </div>
          )}

          <div className="aspect-ratio-section">
            <div className="section-title text-lg font-semibold mb-2 text-gray-200">🖼️ Proporção da Imagem</div>
            <div className="grid grid-cols-5 gap-2">
              {aspectRatios.map((ratio) => (
                <button
                  key={ratio}
                  onClick={() => handleAspectRatioChange(ratio)}
                  className={`py-2 px-1 text-sm rounded-md transition ${aspectRatio === ratio ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}
                >
                  {ratio}
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      {mode === 'edit' && !showTwoImageUpload && (
        <div id="editFunctions" className="functions-section">
          <div className="functions-grid grid grid-cols-2 gap-4">
            <FunctionCard icon="➕" name="Adicionar" dataFunction="add-remove" isActive={editFunction === 'add-remove'} onClick={() => handleEditFuncChange('add-remove', false)} />
            <FunctionCard icon="🎯" name="Retoque" dataFunction="retouch" isActive={editFunction === 'retouch'} onClick={() => handleEditFuncChange('retouch', false)} />
            <FunctionCard icon="🎨" name="Estilo" dataFunction="style" isActive={editFunction === 'style'} onClick={() => handleEditFuncChange('style', false)} />
            <FunctionCard icon="🖼️" name="Unir" dataFunction="compose" dataRequiresTwo={true} isActive={editFunction === 'compose'} onClick={() => handleEditFuncChange('compose', true)} />
          </div>
        </div>
      )}

      {mode === 'edit' && showTwoImageUpload && (
        <div id="twoImagesSection" className="functions-section flex flex-col space-y-4">
          <div className="section-title text-lg font-semibold text-gray-200">📸 Duas Imagens Necessárias</div>
          <UploadArea 
            id="imageUpload1" 
            label="Primeira Imagem" 
            imagePreviewSrc={image1 ? `data:${image1.mimeType};base64,${image1.base64}` : ''}
            onUploadClick={() => imageUpload1Ref.current?.click()}
            onFileChange={(e) => handleImageUpload(e, 1)}
            uploadRef={imageUpload1Ref}
            isDual={true}
          />
          <UploadArea
            id="imageUpload2"
            label="Segunda Imagem"
            imagePreviewSrc={image2 ? `data:${image2.mimeType};base64,${image2.base64}`: ''}
            onUploadClick={() => imageUpload2Ref.current?.click()}
            onFileChange={(e) => handleImageUpload(e, 2)}
            uploadRef={imageUpload2Ref}
            isDual={true}
          />
          <button className="back-btn w-full text-left text-blue-400 hover:text-blue-300 transition" onClick={backToEditFunctions}>
            ← Voltar para Edição
          </button>
        </div>
      )}

      {mode === 'edit' && !showTwoImageUpload && (
        <div className="dynamic-content">
          <UploadArea 
            id="imageUpload"
            label="Clique ou arraste uma imagem"
            subtext="PNG, JPG, WebP (máx. 10MB)"
            imagePreviewSrc={image1 ? `data:${image1.mimeType};base64,${image1.base64}` : ''}
            onUploadClick={() => imageUploadRef.current?.click()}
            onFileChange={handleImageUpload}
            uploadRef={imageUploadRef}
          />
        </div>
      )}

      <div className="mt-auto pt-6">
        <button id="generateBtn" className="generate-btn w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center transition disabled:bg-gray-500" onClick={generateImage} disabled={isLoading || !prompt}>
          {isLoading ? (
            <>
              <div className="spinner w-5 h-5 border-2 border-t-transparent border-white rounded-full animate-spin mr-3"></div>
              <span>Gerando...</span>
            </>
          ) : (
            <span className="btn-text">🚀 Gerar Imagem</span>
          )}
        </button>
      </div>
    </div>
  );
};

export default LeftPanel;