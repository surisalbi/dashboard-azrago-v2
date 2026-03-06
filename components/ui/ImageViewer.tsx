'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Download,
  Maximize2,
  Minimize2,
  XCircle,
} from 'lucide-react';

interface ImageViewerProps {
  imageUrl: string;
  fileName: string;
  onClose: () => void;
}

export default function ImageViewer({ imageUrl, fileName, onClose }: ImageViewerProps) {
  const [scale, setScale] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'Escape':
          onClose();
          break;
        case '+':
        case '=':
          handleZoomIn();
          break;
        case '-':
          handleZoomOut();
          break;
        case 'r':
        case 'R':
          handleRotate();
          break;
        case 'f':
        case 'F':
          toggleFullscreen();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleZoomIn = () => setScale((prev) => Math.min(prev + 0.25, 3));
  const handleZoomOut = () => setScale((prev) => Math.max(prev - 0.25, 0.5));
  const handleRotate = () => setRotation((prev) => (prev + 90) % 360);
  const resetView = () => {
    setScale(1);
    setRotation(0);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = fileName || 'bukti-pembayaran.jpg';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImageLoad = () => {
    setIsLoading(false);
    setHasError(false);
  };

  const handleImageError = () => {
    setIsLoading(false);
    setHasError(true);
  };

  return (
    <div className="fixed inset-0 bg-black/95 backdrop-blur-sm z-[100] flex items-center justify-center">
      {/* Top controls */}
      <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-10">
        <div className="flex items-center gap-2">
          <span className="text-white text-sm font-medium truncate max-w-md">{fileName}</span>
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleDownload}
            className="p-2 bg-gray-800/80 text-white rounded-lg hover:bg-gray-700/80 backdrop-blur-sm transition-all"
            title="Download (D)"
          >
            <Download className="w-5 h-5" />
          </button>

          <button
            onClick={toggleFullscreen}
            className="p-2 bg-gray-800/80 text-white rounded-lg hover:bg-gray-700/80 backdrop-blur-sm transition-all"
            title="Fullscreen (F)"
          >
            {isFullscreen ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
          </button>

          <button
            onClick={onClose}
            className="p-2 bg-gray-800/80 text-white rounded-lg hover:bg-gray-700/80 backdrop-blur-sm transition-all"
            title="Close (ESC)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Bottom controls */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2 bg-gray-900/80 backdrop-blur-sm rounded-lg p-2 z-10">
        <button
          onClick={handleZoomOut}
          className="p-2 text-white hover:bg-gray-700/50 rounded"
          title="Zoom Out (-)"
        >
          <ZoomOut className="w-5 h-5" />
        </button>

        <button
          onClick={resetView}
          className="px-4 py-2 text-white hover:bg-gray-700/50 rounded text-sm font-medium"
        >
          {Math.round(scale * 100)}%
        </button>

        <button
          onClick={handleZoomIn}
          className="p-2 text-white hover:bg-gray-700/50 rounded"
          title="Zoom In (+)"
        >
          <ZoomIn className="w-5 h-5" />
        </button>

        <div className="w-px bg-gray-600 mx-2" />

        <button
          onClick={handleRotate}
          className="p-2 text-white hover:bg-gray-700/50 rounded"
          title="Rotate (R)"
        >
          <RotateCw className="w-5 h-5" />
        </button>
      </div>

      {/* Image container */}
      <div className={`relative ${isLoading ? 'flex items-center justify-center' : ''}`}>
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        )}

        {hasError ? (
          <div className="text-center p-8">
            <div className="text-red-500 mb-4">
              <XCircle className="w-16 h-16 mx-auto" />
            </div>
            <p className="text-white text-lg font-medium mb-2">Gagal memuat gambar</p>
            <p className="text-gray-400 text-sm mb-4">URL: {imageUrl.substring(0, 100)}...</p>
            <a
              href={imageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 inline-flex items-center gap-2"
            >
              Buka di tab baru
            </a>
          </div>
        ) : (
          <img
            src={imageUrl}
            alt={fileName || 'Bukti pembayaran'}
            className={`max-w-[90vw] max-h-[80vh] object-contain transition-all duration-200 ${
              isLoading ? 'opacity-0' : 'opacity-100'
            }`}
            style={{
              transform: `scale(${scale}) rotate(${rotation}deg)`,
            }}
            onLoad={handleImageLoad}
            onError={handleImageError}
          />
        )}
      </div>

      {/* Help text */}
      <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2 text-gray-400 text-xs text-center">
        Gunakan mouse wheel untuk zoom, drag untuk menggeser
      </div>
    </div>
  );
}
