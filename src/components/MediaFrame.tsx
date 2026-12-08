import React, { useState } from 'react';
import { SchematicType } from '../types';

interface MediaFrameProps {
  src?: string;
  alt: string;
  schematicType: SchematicType;
  label?: string;
  className?: string;
  imgClassName?: string;
}

function TechnicalSchematic({ type, label }: { type: SchematicType; label?: string }) {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[#111111] p-6 text-white select-none">
      {/* Subtle architectural grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.12) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      {/* Crisp geometric SVG illustration per production line */}
      <svg
        viewBox="0 0 240 140"
        className="relative z-10 h-28 w-48 text-white"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {type === 'senaletica' && (
          <>
            <rect x="28" y="24" width="184" height="92" stroke="currentColor" strokeWidth="2" />
            <rect x="38" y="34" width="60" height="72" stroke="#E10600" strokeWidth="2" />
            <line x1="114" y1="48" x2="192" y2="48" stroke="currentColor" strokeWidth="3" />
            <line x1="114" y1="68" x2="176" y2="68" stroke="currentColor" strokeOpacity="0.6" strokeWidth="2" />
            <line x1="114" y1="86" x2="160" y2="86" stroke="currentColor" strokeOpacity="0.4" strokeWidth="2" />
            <circle cx="68" cy="70" r="14" stroke="currentColor" strokeWidth="2" />
          </>
        )}

        {type === 'gigantografia' && (
          <>
            <rect x="24" y="22" width="192" height="96" stroke="currentColor" strokeWidth="2" />
            <line x1="24" y1="22" x2="216" y2="118" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" />
            <line x1="216" y1="22" x2="24" y2="118" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" />
            <rect x="44" y="42" width="152" height="56" stroke="#E10600" strokeWidth="2" />
            <circle cx="32" cy="30" r="2.5" fill="#E10600" />
            <circle cx="208" cy="30" r="2.5" fill="#E10600" />
            <circle cx="32" cy="110" r="2.5" fill="#E10600" />
            <circle cx="208" cy="110" r="2.5" fill="#E10600" />
          </>
        )}

        {type === 'remodelacion' && (
          <>
            <rect x="24" y="36" width="192" height="78" stroke="currentColor" strokeWidth="2" />
            <rect x="36" y="48" width="168" height="24" stroke="#E10600" strokeWidth="2" />
            <rect x="48" y="82" width="66" height="32" stroke="currentColor" strokeWidth="1.5" />
            <rect x="126" y="82" width="66" height="32" stroke="currentColor" strokeWidth="1.5" />
            <line x1="16" y1="114" x2="224" y2="114" stroke="currentColor" strokeWidth="2" />
          </>
        )}

        {(type === 'corporeo' ||
          type === 'valla' ||
          type === 'rotulacion' ||
          type === 'uniformes' ||
          type === 'dtf' ||
          type === 'laser') && (
          <>
            <rect x="30" y="28" width="180" height="84" stroke="currentColor" strokeWidth="2" />
            <path d="M56 88L84 48H116L88 88H56Z" stroke="currentColor" strokeWidth="2" />
            <path d="M126 88V48H176" stroke="#E10600" strokeWidth="2.5" />
            <line x1="126" y1="68" x2="164" y2="68" stroke="#E10600" strokeWidth="2.5" />
          </>
        )}
      </svg>

      {label && (
        <span className="relative z-10 mt-3 text-center font-mono text-xs font-medium tracking-wider text-neutral-400">
          {label}
        </span>
      )}
    </div>
  );
}

export const MediaFrame: React.FC<MediaFrameProps> = ({
  src,
  alt,
  schematicType,
  label,
  className = '',
  imgClassName = '',
}) => {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div className={`overflow-hidden bg-[#111111] ${className}`}>
        <TechnicalSchematic type={schematicType} label={label || alt} />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#111111] ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className={`h-full w-full object-cover ${imgClassName}`}
      />
    </div>
  );
};
