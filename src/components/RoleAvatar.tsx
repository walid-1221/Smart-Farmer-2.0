import React from "react";

export type AvatarRoleType = "PRODUCER" | "BUYER" | "OFFICER" | "AGENT";

interface RoleAvatarProps {
  role: AvatarRoleType;
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
}

const SIZE_CLASSES: Record<NonNullable<RoleAvatarProps["size"]>, string> = {
  sm: "w-10 h-10 rounded-xl",
  md: "w-14 h-14 rounded-2xl",
  lg: "w-20 h-20 rounded-2xl",
  xl: "w-44 h-44 sm:w-52 sm:h-52 rounded-3xl",
};

export const RoleAvatar: React.FC<RoleAvatarProps> = ({
  role,
  className = "",
  size = "md",
}) => {
  const sizeClass = SIZE_CLASSES[size];

  if (role === "PRODUCER") {
    return (
      <div
        className={`relative overflow-hidden bg-[#16181A] shrink-0 select-none ${sizeClass} ${className}`}
      >
        <img
          src="/assets/aistudio/image_5ce67a3d.png"
          alt="Producer Farmer 3D Avatar"
          className="w-full h-full object-cover object-top"
          draggable={false}
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-[#16181A] shrink-0 select-none flex items-center justify-center ${sizeClass} ${className}`}
    >
      {role === "BUYER" && (
        <svg viewBox="0 0 220 240" className="w-full h-full" aria-label="Enterprise Buyer 3D Avatar">
          <defs>
            <radialGradient id="buyerSkin" cx="45%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#F5C982" />
              <stop offset="70%" stopColor="#E3A857" />
              <stop offset="100%" stopColor="#B87730" />
            </radialGradient>
            <radialGradient id="buyerNose" cx="40%" cy="35%" r="60%">
              <stop offset="0%" stopColor="#EC8B4E" />
              <stop offset="100%" stopColor="#C15E24" />
            </radialGradient>
            <linearGradient id="buyerSuit" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#2A4365" />
              <stop offset="100%" stopColor="#16243B" />
            </linearGradient>
            <linearGradient id="buyerTie" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FB923C" />
              <stop offset="100%" stopColor="#EA580C" />
            </linearGradient>
            <linearGradient id="buyerHair" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#2D1E18" />
              <stop offset="100%" stopColor="#160D0A" />
            </linearGradient>
          </defs>

          {/* Neck */}
          <rect x="93" y="132" width="34" height="24" rx="10" fill="#C98A44" />

          {/* Suit Jacket Bust */}
          <path d="M40 224 C40 166 64 148 110 148 C156 148 180 166 180 224 C180 232 162 236 110 236 C58 236 40 232 40 224 Z" fill="url(#buyerSuit)" />
          {/* Crisp White Shirt V-Opening */}
          <polygon points="86,148 134,148 110,206" fill="#F8FAFC" />
          {/* Shirt Collar */}
          <polygon points="86,148 110,164 95,172" fill="#E2E8F0" />
          <polygon points="134,148 110,164 125,172" fill="#E2E8F0" />
          {/* Orange Tie */}
          <polygon points="103,158 117,158 119,192 110,206 101,192" fill="url(#buyerTie)" />
          <rect x="102" y="154" width="16" height="10" rx="4" fill="#F97316" />
          {/* Suit Lapels */}
          <polygon points="86,148 70,174 96,204 106,192" fill="#1E314D" />
          <polygon points="134,148 150,174 124,204 114,192" fill="#1E314D" />
          {/* Amber Pocket Square */}
          <polygon points="136,195 154,191 152,202 134,202" fill="#FBBF24" />
          {/* Suit Buttons */}
          <circle cx="110" cy="215" r="4" fill="#0F172A" />

          {/* Ears */}
          <circle cx="62" cy="92" r="15" fill="#D57B3B" />
          <circle cx="62" cy="92" r="8" fill="#B55D24" />
          <circle cx="158" cy="92" r="15" fill="#D57B3B" />
          <circle cx="158" cy="92" r="8" fill="#B55D24" />

          {/* Head */}
          <rect x="64" y="42" width="92" height="102" rx="44" fill="url(#buyerSkin)" />

          {/* Styled Clay Hair */}
          <path d="M58 76 C58 34 80 18 112 18 C144 18 164 34 162 76 C154 56 138 48 110 50 C84 52 68 58 58 76 Z" fill="url(#buyerHair)" />
          <path d="M74 28 C96 14 134 16 148 36 C128 32 98 34 74 28 Z" fill="#3D2B22" opacity="0.65" />

          {/* Happy Closed Arch Eyes */}
          <path d="M79 78 Q87 69 95 78" fill="none" stroke="#1E1410" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M125 78 Q133 69 141 78" fill="none" stroke="#1E1410" strokeWidth="5.5" strokeLinecap="round" />

          {/* Sleek Buyer Eyeglasses */}
          <rect x="72" y="65" width="32" height="24" rx="8" fill="none" stroke="#1E293B" strokeWidth="3.5" />
          <rect x="116" y="65" width="32" height="24" rx="8" fill="none" stroke="#1E293B" strokeWidth="3.5" />
          <line x1="104" y1="76" x2="116" y2="76" stroke="#1E293B" strokeWidth="3.5" />

          {/* Nose */}
          <circle cx="110" cy="95" r="13" fill="url(#buyerNose)" />

          {/* Cheerful Big Smile */}
          <rect x="89" y="111" width="42" height="20" rx="9" fill="#2A1810" />
          <rect x="92" y="113" width="36" height="8" rx="4" fill="#FFFFFF" />
          <rect x="93" y="121" width="34" height="7" rx="3.5" fill="#F1F5F9" />
        </svg>
      )}

      {role === "OFFICER" && (
        <svg viewBox="0 0 220 240" className="w-full h-full" aria-label="Agri Officer Doctor 3D Avatar">
          <defs>
            <radialGradient id="officerSkin" cx="45%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#F5C982" />
              <stop offset="70%" stopColor="#E3A857" />
              <stop offset="100%" stopColor="#B87730" />
            </radialGradient>
            <radialGradient id="officerNose" cx="40%" cy="35%" r="60%">
              <stop offset="0%" stopColor="#EC8B4E" />
              <stop offset="100%" stopColor="#C15E24" />
            </radialGradient>
            <linearGradient id="labCoat" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#CBD5E1" />
            </linearGradient>
            <linearGradient id="officerShirt" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#0284C7" />
            </linearGradient>
          </defs>

          {/* Neck */}
          <rect x="93" y="132" width="34" height="24" rx="10" fill="#C98A44" />

          {/* White Lab Coat Bust */}
          <path d="M40 224 C40 166 64 148 110 148 C156 148 180 166 180 224 C180 232 162 236 110 236 C58 236 40 232 40 224 Z" fill="url(#labCoat)" />
          {/* Sky-Blue Shirt Center */}
          <polygon points="88,148 132,148 122,235 98,235" fill="url(#officerShirt)" />
          {/* Lab Coat Lapels */}
          <polygon points="88,148 70,178 96,214 98,176" fill="#E2E8F0" />
          <polygon points="132,148 150,178 124,214 122,176" fill="#E2E8F0" />
          {/* Stethoscope Tube */}
          <path d="M74 150 C68 182 82 204 110 206 C138 204 152 182 146 150" fill="none" stroke="#0F766E" strokeWidth="7" strokeLinecap="round" />
          {/* Stethoscope Chestpiece */}
          <circle cx="110" cy="212" r="10" fill="#94A3B8" stroke="#475569" strokeWidth="2.5" />
          <circle cx="110" cy="212" r="4.5" fill="#0EA5E9" />
          {/* Lab Coat Pocket */}
          <rect x="136" y="196" width="24" height="20" rx="5" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.5" />
          <line x1="144" y1="190" x2="144" y2="201" stroke="#0284C7" strokeWidth="3" strokeLinecap="round" />

          {/* Ears */}
          <circle cx="62" cy="92" r="15" fill="#D57B3B" />
          <circle cx="62" cy="92" r="8" fill="#B55D24" />
          <circle cx="158" cy="92" r="15" fill="#D57B3B" />
          <circle cx="158" cy="92" r="8" fill="#B55D24" />

          {/* Head */}
          <rect x="64" y="42" width="92" height="102" rx="44" fill="url(#officerSkin)" />

          {/* Hair */}
          <path d="M60 74 C60 32 82 18 110 18 C138 18 160 32 160 74 C150 54 134 46 110 46 C86 46 70 54 60 74 Z" fill="#2A1D18" />
          {/* Doctor Headband Badge */}
          <rect x="86" y="34" width="48" height="12" rx="6" fill="#0EA5E9" opacity="0.9" />
          <circle cx="110" cy="40" r="4" fill="#FFFFFF" />

          {/* Happy Closed Eyes */}
          <path d="M79 79 Q87 70 95 79" fill="none" stroke="#1E1410" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M125 79 Q133 70 141 79" fill="none" stroke="#1E1410" strokeWidth="5.5" strokeLinecap="round" />

          {/* Round Doctor Glasses */}
          <circle cx="87" cy="77" r="14" fill="none" stroke="#0F172A" strokeWidth="3.5" />
          <circle cx="133" cy="77" r="14" fill="none" stroke="#0F172A" strokeWidth="3.5" />
          <line x1="101" y1="77" x2="119" y2="77" stroke="#0F172A" strokeWidth="3.5" />

          {/* Nose */}
          <circle cx="110" cy="95" r="13" fill="url(#officerNose)" />

          {/* Neat Mustache & Cheerful Smile */}
          <path d="M74 112 C80 138 140 138 146 112 C142 104 128 104 110 105 C92 104 78 104 74 112 Z" fill="#2A1D18" />
          <rect x="91" y="111" width="38" height="18" rx="8" fill="#FFFFFF" />
          <line x1="92" y1="120" x2="128" y2="120" stroke="#CBD5E1" strokeWidth="2" />
        </svg>
      )}

      {role === "AGENT" && (
        <svg viewBox="0 0 220 240" className="w-full h-full" aria-label="District Logistics Agent 3D Avatar">
          <defs>
            <radialGradient id="agentSkin" cx="45%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#F5C982" />
              <stop offset="70%" stopColor="#E3A857" />
              <stop offset="100%" stopColor="#B87730" />
            </radialGradient>
            <radialGradient id="agentNose" cx="40%" cy="35%" r="60%">
              <stop offset="0%" stopColor="#EC8B4E" />
              <stop offset="100%" stopColor="#C15E24" />
            </radialGradient>
            <linearGradient id="agentCap" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#A855F7" />
              <stop offset="100%" stopColor="#6B21A8" />
            </linearGradient>
            <linearGradient id="agentVest" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>
          </defs>

          {/* Neck */}
          <rect x="93" y="132" width="34" height="24" rx="10" fill="#C98A44" />

          {/* Dark Polo Base */}
          <path d="M40 224 C40 166 64 148 110 148 C156 148 180 166 180 224 C180 232 162 236 110 236 C58 236 40 232 40 224 Z" fill="#3B1D63" />
          {/* High-Vis Safety Vest Straps & Body */}
          <path d="M56 158 L92 152 L92 234 L44 231 C45 190 50 170 56 158 Z" fill="url(#agentVest)" />
          <path d="M164 158 L128 152 L128 234 L176 231 C175 190 170 170 164 158 Z" fill="url(#agentVest)" />
          {/* Reflective White Stripes */}
          <rect x="52" y="192" width="36" height="8" rx="3" fill="#F8FAFC" />
          <rect x="132" y="192" width="36" height="8" rx="3" fill="#F8FAFC" />
          {/* Hub ID Badge */}
          <rect x="136" y="168" width="22" height="16" rx="4" fill="#FFFFFF" />
          <rect x="140" y="172" width="14" height="4" rx="2" fill="#7C3AED" />
          {/* Zipper */}
          <line x1="110" y1="156" x2="110" y2="234" stroke="#FCD34D" strokeWidth="3.5" strokeLinecap="round" />

          {/* Ears */}
          <circle cx="62" cy="92" r="15" fill="#D57B3B" />
          <circle cx="62" cy="92" r="8" fill="#B55D24" />
          <circle cx="158" cy="92" r="15" fill="#D57B3B" />
          <circle cx="158" cy="92" r="8" fill="#B55D24" />

          {/* Head */}
          <rect x="64" y="44" width="92" height="100" rx="44" fill="url(#agentSkin)" />

          {/* Logistics Cap Dome & Brim */}
          <path d="M58 62 C58 24 82 12 110 12 C138 12 162 24 162 62 Z" fill="url(#agentCap)" />
          <ellipse cx="110" cy="60" rx="68" ry="12" fill="#7E22CE" />
          <circle cx="110" cy="34" r="9" fill="#FBBF24" />

          {/* Happy Closed Arch Eyes */}
          <path d="M79 80 Q87 71 95 80" fill="none" stroke="#1E1410" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M125 80 Q133 71 141 80" fill="none" stroke="#1E1410" strokeWidth="5.5" strokeLinecap="round" />

          {/* Headset Mic */}
          <path d="M62 94 C60 116 74 122 92 122" fill="none" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
          <circle cx="93" cy="122" r="4.5" fill="#F59E0B" />

          {/* Nose */}
          <circle cx="110" cy="96" r="13" fill="url(#agentNose)" />

          {/* Smile */}
          <rect x="89" y="113" width="42" height="20" rx="9" fill="#2A1810" />
          <rect x="92" y="115" width="36" height="8" rx="4" fill="#FFFFFF" />
          <rect x="93" y="123" width="34" height="7" rx="3.5" fill="#F1F5F9" />
        </svg>
      )}
    </div>
  );
};
