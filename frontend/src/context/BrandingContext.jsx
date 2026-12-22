import { createContext, useContext, useEffect, useState } from 'react';
import { healthAPI, configAPI } from '../services/api';
import { useAuth } from './AuthContext';

const BrandingContext = createContext();

export const useBranding = () => {
  const context = useContext(BrandingContext);
  if (!context) {
    throw new Error('useBranding must be used within BrandingProvider');
  }
  return context;
};

const DEFAULT_BRANDING = { name: 'Dojo Manager', logoDataUrl: null };

export const BrandingProvider = ({ children }) => {
  const [branding, setBranding] = useState(DEFAULT_BRANDING);
  const { user } = useAuth();

  useEffect(() => {
    let active = true;

    // El health check es público: permite pintar la marca en el Login.
    healthAPI.getHealth()
      .then(response => {
        if (active && response.data?.branding) {
          setBranding(response.data.branding);
        }
      })
      .catch(() => {
        // Mantiene el nombre por defecto si el backend no responde.
      });

    return () => { active = false; };
  }, []);

  // Al iniciar sesión se refresca desde el endpoint autenticado.
  useEffect(() => {
    if (!user) {
      return;
    }

    configAPI.getBranding()
      .then(response => setBranding(response.data))
      .catch(() => {
        // Mantiene la marca obtenida del health check.
      });
  }, [user]);

  useEffect(() => {
    document.title = branding.name;

    let icon = document.querySelector("link[rel~='icon']");
    if (branding.logoDataUrl) {
      if (!icon) {
        icon = document.createElement('link');
        icon.rel = 'icon';
        document.head.appendChild(icon);
      }
      icon.href = branding.logoDataUrl;
    } else if (icon) {
      icon.remove();
    }
  }, [branding]);

  return (
    <BrandingContext.Provider value={branding}>
      {children}
    </BrandingContext.Provider>
  );
};
