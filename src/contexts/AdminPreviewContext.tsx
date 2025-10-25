import { createContext, useContext, useState, useEffect, ReactNode } from "react";

type PreviewMode = 'paid' | 'free_paid';

interface AdminPreviewContextType {
  previewMode: PreviewMode;
  setPreviewMode: (mode: PreviewMode) => void;
  isPreviewActive: boolean;
}

const AdminPreviewContext = createContext<AdminPreviewContextType | undefined>(undefined);

const STORAGE_KEY = 'ignitia.previewMode';

export function AdminPreviewProvider({ children }: { children: ReactNode }) {
  const [previewMode, setPreviewModeState] = useState<PreviewMode>(() => {
    // Check URL params first
    const params = new URLSearchParams(window.location.search);
    const urlMode = params.get('preview');
    if (urlMode === 'paid' || urlMode === 'free_paid') {
      return urlMode;
    }
    
    // Then check localStorage
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'paid' || stored === 'free_paid') {
      return stored;
    }
    
    return 'free_paid';
  });

  const setPreviewMode = (mode: PreviewMode) => {
    setPreviewModeState(mode);
    localStorage.setItem(STORAGE_KEY, mode);
    // Trigger a custom event for components that need to react to changes
    window.dispatchEvent(new CustomEvent('ignitia:preview-changed', { detail: { mode } }));
  };

  useEffect(() => {
    // Sync with URL param changes
    const params = new URLSearchParams(window.location.search);
    const urlMode = params.get('preview');
    if (urlMode === 'paid' || urlMode === 'free_paid') {
      setPreviewModeState(urlMode);
    }
  }, []);

  return (
    <AdminPreviewContext.Provider value={{ 
      previewMode, 
      setPreviewMode,
      isPreviewActive: true 
    }}>
      {children}
    </AdminPreviewContext.Provider>
  );
}

export function useAdminPreview() {
  const context = useContext(AdminPreviewContext);
  if (!context) {
    throw new Error('useAdminPreview must be used within AdminPreviewProvider');
  }
  return context;
}
