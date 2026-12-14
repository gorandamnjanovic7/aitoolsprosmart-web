// ============================================================================
// FAJL: src/dodatno/V10AdminMediaGuard.jsx
// ULOGA: Blokira skidanje slika/videa svim posetiocima + daje direktan Download samo Adminu
// ============================================================================
import React, { useEffect, useState } from 'react';
import { DownloadCloud, Loader2 } from 'lucide-react';
import { v8Toast } from '../v8Utils';

// Provera da li je korisnik Admin (identična tvojim ostalim stranicama)
export const V10_ADMIN_EMAILS = [
  'damnjanovicgoran7@gmail.com',
  'aitoolsprosmart@gmail.com',
  'info@aitoolsprosmart.com'
];

export const isV10AdminUser = (user) => {
  if (!user?.email) return false;
  const email = user.email.toLowerCase().trim();
  return V10_ADMIN_EMAILS.includes(email);
};

// Skida Cloudinary transformacije (npr. w_320,f_webp,q_auto) da Admin skine punu originalnu sliku/video
export const getOriginalCloudinaryUrl = (url = '') => {
  if (!url || typeof url !== 'string') return url;
  if (!url.includes('res.cloudinary.com')) return url;
  return url.replace(/\/upload\/(?:[^/]+,[^/]+\/|[a-z]_[^/]+\/)+/i, '/upload/');
};

// 1. GLOBALNI ŠTIT ZA STRANICU (Blokira desni klik i prevlačenje slika/videa za ne-admine)
export const useV10AntiTheftShield = (isAdmin = false) => {
  useEffect(() => {
    if (isAdmin) return undefined;

    const blockMediaContext = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      const insideProtected = e.target?.closest?.('[data-v10-protected="true"]');
      if (tag === 'img' || tag === 'video' || tag === 'canvas' || insideProtected) {
        e.preventDefault();
        return false;
      }
    };

    const blockMediaDrag = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'img' || tag === 'video') {
        e.preventDefault();
        return false;
      }
    };

    document.addEventListener('contextmenu', blockMediaContext);
    document.addEventListener('dragstart', blockMediaDrag);

    return () => {
      document.removeEventListener('contextmenu', blockMediaContext);
      document.removeEventListener('dragstart', blockMediaDrag);
    };
  }, [isAdmin]);
};

// 2. DUGME ZA DIREKTNO SKIDANJE SLIKE ILI VIDEA (VIDLJIVO ISKLJUČIVO ADMINU!)
export const V10AdminDownloadBtn = ({
  isAdmin = false,
  url = '',
  filename = 'V10_Master_Asset',
  compact = false,
  className = ''
}) => {
  const [downloading, setDownloading] = useState(false);

  // Obični posetioci i kupci uopšte ne dobijaju ovaj HTML element u DOM-u
  if (!isAdmin || !url) return null;

  const handleAdminDownload = async (e) => {
    e.stopPropagation();
    e.preventDefault();
    if (downloading) return;

    setDownloading(true);
    const cleanUrl = getOriginalCloudinaryUrl(url);

    try {
      const response = await fetch(cleanUrl, { mode: 'cors' });
      if (!response.ok) throw new Error('Network error');
      const blob = await response.blob();

      // Odredi pravu ekstenziju (.jpg, .webp, .mp4, .webm)
      let ext = 'jpg';
      if (blob.type.includes('mp4')) ext = 'mp4';
      else if (blob.type.includes('webm')) ext = 'webm';
      else if (blob.type.includes('png')) ext = 'png';
      else if (blob.type.includes('webp')) ext = 'webp';
      else {
        const urlExt = cleanUrl.split('?')[0].split('.').pop().toLowerCase();
        if (['jpg', 'jpeg', 'png', 'webp', 'mp4', 'webm', 'mov'].includes(urlExt)) {
          ext = urlExt;
        }
      }

      const safeName = String(filename)
        .replace(/[^a-zA-Z0-9_\-. ]/g, '')
        .trim()
        .replace(/\s+/g, '_') || 'V10_Asset';

      const finalFileName = safeName.toLowerCase().endsWith(`.${ext}`)
        ? safeName
        : `${safeName}.${ext}`;

      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = finalFileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);

      v8Toast?.success?.(`✅ Admin Download: ${finalFileName}`);
    } catch {
      // Fallback ako eksterni server (npr. Drive) ne dozvoljava CORS fetch
      window.open(cleanUrl, '_blank', 'noopener,noreferrer');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleAdminDownload}
      title="ADMIN ONLY: Skini originalnu sliku / video"
      className={`z-30 flex items-center justify-center gap-1 rounded-lg bg-emerald-600/95 hover:bg-emerald-500 text-white border border-emerald-300/50 shadow-lg cursor-pointer transition-all ${
        compact ? 'w-6 h-6 p-0' : 'px-2.5 py-1.5 text-[10px] font-black uppercase tracking-wider'
      } ${className}`}
    >
      {downloading ? (
        <Loader2 size={compact ? 12 : 13} className="animate-spin" />
      ) : (
        <>
          <DownloadCloud size={compact ? 12 : 13} />
          {!compact && <span>Admin Save</span>}
        </>
      )}
    </button>
  );
};