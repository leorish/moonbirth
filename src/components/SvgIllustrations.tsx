import React from "react";
import { motion } from "motion/react";

interface SvgProps {
  className?: string;
}

/**
 * Vintage botanical red lily for corners & keepsake frame
 */
export const RedLilySvg: React.FC<SvgProps> = ({ className = "w-28 h-28" }) => (
  <svg viewBox="0 0 140 140" className={className} fill="none" aria-hidden="true">
    <path
      d="M70 128 C48 112, 22 104, 16 82 C36 86, 56 98, 70 116 Z"
      fill="#2b4532"
      stroke="#192b1e"
      strokeWidth="1.5"
    />
    <path
      d="M72 128 C94 114, 118 102, 126 78 C104 84, 86 98, 72 116 Z"
      fill="#35553e"
      stroke="#192b1e"
      strokeWidth="1.5"
    />
    <path d="M70 132 Q70 96 70 74" stroke="#2f4f37" strokeWidth="4" strokeLinecap="round" />
    <path
      d="M70 64 C52 38, 22 36, 18 54 C24 72, 46 78, 70 72 Z"
      fill="#6b0f1f"
      stroke="#3f0811"
      strokeWidth="1.2"
    />
    <path
      d="M70 64 C88 38, 118 36, 122 54 C116 72, 94 78, 70 72 Z"
      fill="#6b0f1f"
      stroke="#3f0811"
      strokeWidth="1.2"
    />
    <path
      d="M70 64 C54 32, 54 12, 70 8 C86 12, 86 32, 70 64 Z"
      fill="#8b1a2b"
      stroke="#4d0b15"
      strokeWidth="1.2"
    />
    <path
      d="M70 66 C48 56, 30 68, 34 88 C48 92, 64 84, 70 72 Z"
      fill="#a11f34"
      stroke="#520b17"
      strokeWidth="1.2"
    />
    <path
      d="M70 66 C92 56, 110 68, 106 88 C92 92, 76 84, 70 72 Z"
      fill="#a11f34"
      stroke="#520b17"
      strokeWidth="1.2"
    />
    <path
      d="M70 68 C58 84, 58 104, 70 112 C82 104, 82 84, 70 68 Z"
      fill="#b4263d"
      stroke="#5c0f1e"
      strokeWidth="1.2"
    />
    <path d="M70 64 Q70 38 70 22" stroke="#e8a7b5" strokeWidth="1.2" opacity="0.65" />
    <path d="M70 68 Q50 72 42 82" stroke="#e8a7b5" strokeWidth="1.1" opacity="0.55" />
    <path d="M70 68 Q90 72 98 82" stroke="#e8a7b5" strokeWidth="1.1" opacity="0.55" />
    <circle cx="66" cy="52" r="1.4" fill="#e8dcc4" opacity="0.7" />
    <circle cx="74" cy="48" r="1.3" fill="#e8dcc4" opacity="0.7" />
    <circle cx="62" cy="74" r="1.3" fill="#e8dcc4" opacity="0.65" />
    <circle cx="78" cy="75" r="1.3" fill="#e8dcc4" opacity="0.65" />
    <path d="M70 66 Q56 46 50 38" stroke="#e8dcc4" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M70 66 Q70 42 70 32" stroke="#e8dcc4" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M70 66 Q84 46 90 38" stroke="#e8dcc4" strokeWidth="1.5" strokeLinecap="round" />
    <ellipse cx="49" cy="37" rx="3.2" ry="1.8" transform="rotate(-35 49 37)" fill="#c9a45c" />
    <ellipse cx="70" cy="31" rx="3.2" ry="1.8" fill="#c9a45c" />
    <ellipse cx="91" cy="37" rx="3.2" ry="1.8" transform="rotate(35 91 37)" fill="#c9a45c" />
  </svg>
);

/**
 * Blush pink peony/rose illustration for corners
 */
export const PinkPeonySvg: React.FC<SvgProps> = ({ className = "w-28 h-28" }) => (
  <svg viewBox="0 0 140 140" className={className} fill="none" aria-hidden="true">
    <path
      d="M28 96 C12 80, 14 54, 34 48 C44 64, 44 82, 28 96 Z"
      fill="#2b4532"
      stroke="#18291d"
      strokeWidth="1.3"
    />
    <path
      d="M110 98 C126 82, 124 56, 104 50 C94 66, 94 84, 110 98 Z"
      fill="#35553e"
      stroke="#18291d"
      strokeWidth="1.3"
    />
    <path
      d="M70 124 C54 114, 42 104, 52 88 C66 94, 78 106, 70 124 Z"
      fill="#2b4532"
      stroke="#18291d"
      strokeWidth="1.3"
    />
    <circle cx="52" cy="60" r="24" fill="#c97488" stroke="#8b3b4e" strokeWidth="1.2" />
    <circle cx="88" cy="60" r="24" fill="#c97488" stroke="#8b3b4e" strokeWidth="1.2" />
    <circle cx="70" cy="46" r="24" fill="#d9899b" stroke="#8b3b4e" strokeWidth="1.2" />
    <circle cx="70" cy="82" r="24" fill="#d27f93" stroke="#8b3b4e" strokeWidth="1.2" />
    <circle cx="58" cy="66" r="18" fill="#e8a7b5" stroke="#a65267" strokeWidth="1" />
    <circle cx="82" cy="66" r="18" fill="#e8a7b5" stroke="#a65267" strokeWidth="1" />
    <circle cx="70" cy="56" r="18" fill="#f1bcc8" stroke="#a65267" strokeWidth="1" />
    <path
      d="M54 66 C56 50, 84 50, 86 66 C86 80, 54 80, 54 66 Z"
      fill="#f5ced7"
      stroke="#b45f74"
      strokeWidth="1"
    />
    <path d="M62 64 C65 56, 76 56, 78 64 C77 72, 63 72, 62 64 Z" fill="#d97d93" />
    <circle cx="70" cy="64" r="4" fill="#c9a45c" />
  </svg>
);

/**
 * Custom Kawaii Chibi Couple SVG
 * Prachi (right) MUST keep rich dark brown / deep ebony skin (#3b1f14)
 * and natural curly/coily black hair puffs/curls (#110c0d).
 */
export const ChibiCoupleSvg: React.FC<SvgProps & { isHugging?: boolean }> = ({
  className = "w-64 h-56",
  isHugging = false,
}) => (
  <svg
    viewBox="0 0 280 230"
    className={className}
    fill="none"
    role="img"
    aria-label="Cute chibi couple cuddling warmly, with Prachi smiling in her natural coily puffs"
  >
    <ellipse cx="140" cy="210" rx="88" ry="12" fill="#5c0f1e" opacity="0.16" />

    {/* Floating heart */}
    <motion.path
      animate={isHugging ? { scale: [1, 1.24, 1], y: [0, -5, 0] } : { y: [0, -2, 0] }}
      transition={{ duration: 1.2, repeat: isHugging ? 2 : Infinity }}
      style={{ transformOrigin: "140px 45px" }}
      d="M140 38 C134 26, 116 27, 116 40 C116 53, 140 65, 140 65 C140 65, 164 53, 164 40 C164 27, 146 26, 140 38 Z"
      fill="#a11f34"
      stroke="#5c0f1e"
      strokeWidth="2"
    />
    <path
      d="M124 37 C124 33, 129 32, 131 34"
      stroke="#f3e6e0"
      strokeWidth="2"
      strokeLinecap="round"
      opacity="0.7"
    />

    {/* ============ BOY (LEFT) ============ */}
    <motion.g
      animate={{ x: isHugging ? 7 : 0 }}
      transition={{ type: "spring", stiffness: 200, damping: 14 }}
    >
      <rect x="86" y="176" width="16" height="24" rx="8" fill="#2c2023" />
      <rect x="108" y="176" width="16" height="24" rx="8" fill="#2c2023" />
      <path
        d="M72 138 C70 166, 76 184, 106 184 C132 184, 138 166, 134 138 Z"
        fill="#382529"
        stroke="#1f1114"
        strokeWidth="2.5"
      />
      <path d="M88 138 Q104 148 120 138" stroke="#e8dcc4" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="104" cy="92" rx="39" ry="37" fill="#1e1516" />
      <ellipse cx="105" cy="98" rx="35" ry="32" fill="#d8a888" stroke="#3b1d17" strokeWidth="2.4" />
      <path
        d="M69 92 C70 60, 138 58, 141 90 C134 78, 122 76, 114 84 C105 74, 92 76, 84 85 C78 80, 72 84, 69 92 Z"
        fill="#1e1516"
        stroke="#120b0c"
        strokeWidth="2"
      />
      <path d="M86 100 Q92 94 98 100" stroke="#2c1714" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M112 100 Q118 94 124 100" stroke="#2c1714" strokeWidth="2.6" strokeLinecap="round" />
      <ellipse cx="83" cy="107" rx="5.5" ry="3.2" fill="#e88a96" opacity={isHugging ? 0.85 : 0.65} />
      <ellipse cx="126" cy="107" rx="5.5" ry="3.2" fill="#e88a96" opacity={isHugging ? 0.85 : 0.65} />
      <path d="M100 110 Q105 115 110 110" stroke="#3b1d17" strokeWidth="2.2" strokeLinecap="round" />
    </motion.g>

    {/* ============ PRACHI (RIGHT — DEEP EBONY SKIN & NATURAL CURLY/COILY HAIR) ============ */}
    <motion.g
      animate={{ x: isHugging ? -7 : 0 }}
      transition={{ type: "spring", stiffness: 200, damping: 14 }}
    >
      <circle cx="144" cy="68" r="22" fill="#110c0d" stroke="#080506" strokeWidth="2" />
      <circle cx="206" cy="68" r="22" fill="#110c0d" stroke="#080506" strokeWidth="2" />
      <circle cx="175" cy="58" r="22" fill="#110c0d" />
      <circle cx="136" cy="90" r="18" fill="#110c0d" />
      <circle cx="214" cy="90" r="18" fill="#110c0d" />
      <circle cx="142" cy="112" r="16" fill="#110c0d" />
      <circle cx="208" cy="112" r="16" fill="#110c0d" />

      <path d="M198 52 L212 46 L209 59 Z" fill="#e8a7b5" stroke="#8b1a2b" strokeWidth="1.3" />
      <path d="M214 55 L224 64 L209 61 Z" fill="#e8a7b5" stroke="#8b1a2b" strokeWidth="1.3" />
      <circle cx="209" cy="56" r="3" fill="#c9a45c" />

      <rect x="155" y="176" width="16" height="24" rx="8" fill="#2c1419" />
      <rect x="177" y="176" width="16" height="24" rx="8" fill="#2c1419" />

      <path
        d="M142 138 C138 168, 144 185, 174 185 C204 185, 209 168, 204 138 Z"
        fill="#8b1a2b"
        stroke="#4a0b15"
        strokeWidth="2.5"
      />
      <path
        d="M156 138 Q165 147 174 140 Q183 147 192 138"
        stroke="#e8dcc4"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M174 156 C172 152, 166 153, 166 157 C166 161, 174 166, 174 166 C174 166, 182 161, 182 157 C182 153, 176 152, 174 156 Z"
        fill="#c9a45c"
      />

      <ellipse cx="175" cy="98" rx="35" ry="32" fill="#3b1f14" stroke="#1e0d08" strokeWidth="2.4" />
      <ellipse cx="175" cy="92" rx="22" ry="12" fill="#4d291b" opacity="0.45" />

      <path
        d="M141 86 C145 73, 155 70, 163 76 C170 68, 181 68, 188 76 C196 70, 205 74, 209 86 C203 77, 193 78, 187 82 C180 76, 170 76, 163 82 C156 78, 147 78, 141 86 Z"
        fill="#110c0d"
      />
      <path d="M135 64 C139 58, 146 57, 151 61" stroke="#36282b" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M198 61 C203 57, 210 58, 214 64" stroke="#36282b" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M167 50 C172 47, 178 47, 183 50" stroke="#36282b" strokeWidth="2.2" strokeLinecap="round" />

      {isHugging ? (
        <>
          <path d="M153 101 Q159 95 165 101" stroke="#0f0909" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M184 101 Q190 95 196 101" stroke="#0f0909" strokeWidth="2.6" strokeLinecap="round" />
        </>
      ) : (
        <>
          <ellipse cx="159" cy="100" rx="5.2" ry="6" fill="#0f0909" />
          <ellipse cx="190" cy="100" rx="5.2" ry="6" fill="#0f0909" />
          <circle cx="157" cy="98" r="2" fill="#ffffff" />
          <circle cx="188" cy="98" r="2" fill="#ffffff" />
          <circle cx="161" cy="102" r="1" fill="#ffffff" opacity="0.8" />
          <circle cx="192" cy="102" r="1" fill="#ffffff" opacity="0.8" />
          <path d="M153 96 L150 93" stroke="#0f0909" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M196 96 L199 93" stroke="#0f0909" strokeWidth="1.6" strokeLinecap="round" />
        </>
      )}

      <ellipse cx="151" cy="108" rx="6" ry="3.4" fill="#c7566a" opacity={isHugging ? 0.85 : 0.6} />
      <ellipse cx="198" cy="108" rx="6" ry="3.4" fill="#c7566a" opacity={isHugging ? 0.85 : 0.6} />
      <path d="M168 110 Q174.5 117 181 110" stroke="#180a06" strokeWidth="2.4" strokeLinecap="round" />

      <path
        d="M148 152 C142 158, 142 164, 148 165"
        stroke="#4a0b15"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="148" cy="164" r="6" fill="#3b1f14" stroke="#1e0d08" strokeWidth="1.8" />
    </motion.g>

    {/* Boy's hugging arm */}
    <path
      d="M124 146 C138 144, 152 148, 158 156 C161 160, 156 167, 148 164 C138 160, 128 158, 120 158"
      fill="#382529"
      stroke="#1f1114"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    <circle cx="155" cy="160" r="6.5" fill="#d8a888" stroke="#3b1d17" strokeWidth="1.8" />
  </svg>
);

export const PrachiStickerSvg: React.FC<SvgProps> = ({ className = "w-12 h-12" }) => (
  <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
    <circle cx="32" cy="32" r="30" fill="#e8dcc4" stroke="#8b1a2b" strokeWidth="2" />
    <circle cx="18" cy="22" r="9" fill="#110c0d" />
    <circle cx="46" cy="22" r="9" fill="#110c0d" />
    <circle cx="32" cy="17" r="9" fill="#110c0d" />
    <circle cx="17" cy="33" r="7" fill="#110c0d" />
    <circle cx="47" cy="33" r="7" fill="#110c0d" />
    <ellipse cx="32" cy="34" rx="15" ry="14" fill="#3b1f14" stroke="#1e0d08" strokeWidth="1.4" />
    <circle cx="26" cy="34" r="2.2" fill="#0f0909" />
    <circle cx="38" cy="34" r="2.2" fill="#0f0909" />
    <circle cx="25.2" cy="33.2" r="0.8" fill="#ffffff" />
    <circle cx="37.2" cy="33.2" r="0.8" fill="#ffffff" />
    <ellipse cx="22.5" cy="38" rx="2.6" ry="1.5" fill="#c7566a" opacity="0.6" />
    <ellipse cx="41.5" cy="38" rx="2.6" ry="1.5" fill="#c7566a" opacity="0.6" />
    <path d="M28 40 Q32 43.5 36 40" stroke="#180a06" strokeWidth="1.6" strokeLinecap="round" />
    <circle cx="44" cy="18" r="2.5" fill="#e8a7b5" />
  </svg>
);

export const VintageCameraSvg: React.FC<SvgProps> = ({ className = "w-24 h-24" }) => (
  <svg viewBox="0 0 120 100" className={className} fill="none" aria-hidden="true">
    <rect x="14" y="28" width="92" height="58" rx="10" fill="#2c1d1f" stroke="#c9a45c" strokeWidth="2.2" />
    <path d="M14 38 C14 31, 19 28, 24 28 L96 28 C101 28, 106 31, 106 38 L106 44 L14 44 Z" fill="#dcd2c0" />
    <rect x="42" y="18" width="36" height="12" rx="4" fill="#c9a45c" stroke="#4a2e16" strokeWidth="1.5" />
    <rect x="52" y="21" width="16" height="6" rx="2" fill="#1e242b" />
    <rect x="24" y="21" width="11" height="7" rx="2" fill="#8b1a2b" />
    <rect x="82" y="31" width="15" height="9" rx="2" fill="#f3e6e0" stroke="#7d6c53" strokeWidth="1.2" />
    <circle cx="60" cy="60" r="22" fill="#c9a45c" stroke="#4a2e16" strokeWidth="2" />
    <circle cx="60" cy="60" r="17" fill="#1a1315" stroke="#dcd2c0" strokeWidth="1.5" />
    <circle cx="60" cy="60" r="11" fill="#2b2633" />
    <circle cx="55" cy="55" r="3.5" fill="#e8a7b5" opacity="0.5" />
    <circle cx="64" cy="64" r="1.5" fill="#ffffff" opacity="0.6" />
  </svg>
);

export const GramophoneSvg: React.FC<SvgProps> = ({ className = "w-24 h-24" }) => (
  <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
    <rect x="22" y="84" width="76" height="22" rx="4" fill="#4f2218" stroke="#c9a45c" strokeWidth="2" />
    <rect x="28" y="90" width="64" height="10" rx="2" fill="#3a160e" />
    <ellipse cx="58" cy="82" rx="28" ry="6" fill="#171112" stroke="#c9a45c" strokeWidth="1" />
    <ellipse cx="58" cy="82" rx="8" ry="2" fill="#8b1a2b" />
    <path d="M84 82 L84 60 Q84 52 74 52" stroke="#c9a45c" strokeWidth="4" strokeLinecap="round" />
    <path
      d="M72 52 C52 46, 26 30, 22 14 C36 10, 62 18, 78 44 Z"
      fill="#c9a45c"
      stroke="#7a5b24"
      strokeWidth="2"
    />
    <ellipse cx="29" cy="20" rx="8" ry="15" transform="rotate(-38 29 20)" fill="#9c7934" stroke="#614615" strokeWidth="1.5" />
    <path d="M96 34 L96 18 L106 15 L106 30" stroke="#e8a7b5" strokeWidth="2" strokeLinecap="round" />
    <circle cx="93" cy="35" r="3.5" fill="#e8a7b5" />
    <circle cx="103" cy="31" r="3.5" fill="#e8a7b5" />
  </svg>
);

export const VinylRecordSvg: React.FC<SvgProps> = ({ className = "w-36 h-36" }) => (
  <svg viewBox="0 0 140 140" className={className} fill="none" aria-hidden="true">
    <circle cx="70" cy="70" r="66" fill="#140d0f" stroke="#3d2b2e" strokeWidth="2" />
    <circle cx="70" cy="70" r="56" stroke="#291d20" strokeWidth="1.2" />
    <circle cx="70" cy="70" r="46" stroke="#291d20" strokeWidth="1.2" />
    <circle cx="70" cy="70" r="36" stroke="#291d20" strokeWidth="1.2" />
    <path d="M26 42 A54 54 0 0 1 98 24" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" opacity="0.14" />
    <path d="M114 98 A54 54 0 0 1 42 116" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.1" />
    <circle cx="70" cy="70" r="24" fill="#8b1a2b" stroke="#c9a45c" strokeWidth="2" />
    <circle cx="70" cy="70" r="19" stroke="#e8dcc4" strokeWidth="0.8" strokeDasharray="3 2" opacity="0.7" />
    <circle cx="70" cy="70" r="4.5" fill="#140d0f" stroke="#e8dcc4" strokeWidth="1.2" />
  </svg>
);

export const WaxSealEnvelopeSvg: React.FC<SvgProps> = ({ className = "w-24 h-20" }) => (
  <svg viewBox="0 0 120 90" className={className} fill="none" aria-hidden="true">
    <rect x="10" y="14" width="100" height="64" rx="6" fill="#e8dcc4" stroke="#b39c73" strokeWidth="2" />
    <path d="M10 16 L60 52 L110 16" stroke="#b39c73" strokeWidth="2" fill="#dfd0b2" />
    <path d="M10 76 L45 45 M110 76 L75 45" stroke="#c2ac84" strokeWidth="1.5" />
    <path d="M10 46 L110 46" stroke="#e8a7b5" strokeWidth="3.5" opacity="0.85" />
    <circle cx="60" cy="48" r="12" fill="#8b1a2b" stroke="#5c0f1e" strokeWidth="2" />
    <path
      d="M60 44 C58 41, 54 42, 54 45 C54 49, 60 53, 60 53 C60 53, 66 49, 66 45 C66 42, 62 41, 60 44 Z"
      fill="#e8a7b5"
    />
  </svg>
);

export const SilverLocketCoverSvg: React.FC<SvgProps> = ({ className = "w-24 h-24" }) => (
  <svg viewBox="0 0 100 100" className={className} fill="none" aria-hidden="true">
    <circle cx="50" cy="14" r="6" stroke="#d9dfe6" strokeWidth="3" />
    <path
      d="M50 30 C40 16, 14 20, 14 44 C14 66, 50 88, 50 88 C50 88, 86 66, 86 44 C86 20, 60 16, 50 30 Z"
      fill="url(#silverGrad)"
      stroke="#8d99a6"
      strokeWidth="2.5"
    />
    <path
      d="M50 37 C43 27, 23 30, 23 45 C23 61, 50 78, 50 78 C50 78, 77 61, 77 45 C77 30, 57 27, 50 37 Z"
      stroke="#ffffff"
      strokeWidth="1.2"
      strokeDasharray="3 2"
      opacity="0.7"
    />
    <path d="M24 38 C32 28, 44 30, 48 36" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
    <path
      d="M50 48 C47 44, 41 45, 41 49 C41 54, 50 60, 50 60 C50 60, 59 54, 59 49 C59 45, 53 44, 50 48 Z"
      fill="#8b1a2b"
      opacity="0.75"
    />
    <defs>
      <linearGradient id="silverGrad" x1="14" y1="20" x2="86" y2="88" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#f2f5f8" />
        <stop offset="50%" stopColor="#bfc8d2" />
        <stop offset="100%" stopColor="#8994a0" />
      </linearGradient>
    </defs>
  </svg>
);

export const LaceTrimSvg: React.FC<SvgProps> = ({ className = "w-full h-7" }) => (
  <svg viewBox="0 0 400 28" preserveAspectRatio="none" className={className} fill="none" aria-hidden="true">
    <defs>
      <pattern id="laceUnit" x="0" y="0" width="40" height="28" patternUnits="userSpaceOnUse">
        <path d="M0 4 Q10 26 20 4 Q30 26 40 4" fill="#f3e6e0" fillOpacity="0.88" stroke="#e8dcc4" strokeWidth="1" />
        <circle cx="10" cy="11" r="2.2" fill="#5c0f1e" fillOpacity="0.6" />
        <circle cx="30" cy="11" r="2.2" fill="#5c0f1e" fillOpacity="0.6" />
        <circle cx="20" cy="6" r="1.5" fill="#5c0f1e" fillOpacity="0.45" />
      </pattern>
    </defs>
    <rect x="0" y="0" width="400" height="28" fill="url(#laceUnit)" />
  </svg>
);

/**
 * Etched Black-and-White Cut-Out Hands Holding Bouquet + Optional Extra Added Flowers
 */
export const RoseBouquetHandsSvg: React.FC<SvgProps & { extraFlowers?: string[] }> = ({
  className = "w-64 h-72",
  extraFlowers = [],
}) => (
  <svg
    viewBox="0 0 260 290"
    className={className}
    fill="none"
    role="img"
    aria-label="Vintage cut-out hands holding a bouquet of pink roses"
  >
    <rect x="26" y="18" width="208" height="254" rx="18" fill="#e8dcc4" stroke="#c9a45c" strokeWidth="2" />
    <rect x="34" y="26" width="192" height="238" rx="14" stroke="#8b1a2b" strokeWidth="1" strokeDasharray="5 4" opacity="0.45" />

    <path d="M74 118 C52 96, 54 70, 78 68 C88 86, 86 106, 74 118 Z" fill="#2c4633" />
    <path d="M186 118 C208 96, 206 70, 182 68 C172 86, 174 106, 186 118 Z" fill="#2c4633" />
    <path d="M130 56 C118 36, 142 36, 130 56 Z" fill="#35553e" />
    <path d="M98 76 C84 54, 102 46, 114 66 Z" fill="#35553e" />
    <path d="M162 76 C176 54, 158 46, 146 66 Z" fill="#35553e" />

    <path d="M74 128 L130 202 L186 128 Q130 144 74 128 Z" fill="#f5ede0" stroke="#a89474" strokeWidth="1.6" />

    {/* Base 6 pink & crimson roses */}
    {[
      { cx: 130, cy: 76, r: 22, outer: "#d97d93", inner: "#f3c1cd" },
      { cx: 96, cy: 92, r: 20, outer: "#e8a7b5", inner: "#fae0e6" },
      { cx: 164, cy: 92, r: 20, outer: "#e8a7b5", inner: "#fae0e6" },
      { cx: 112, cy: 116, r: 19, outer: "#c6637b", inner: "#edaec0" },
      { cx: 148, cy: 116, r: 19, outer: "#c6637b", inner: "#edaec0" },
      { cx: 130, cy: 102, r: 21, outer: "#b54964", inner: "#e8a7b5" },
    ].map((rose, i) => (
      <g key={i}>
        <circle cx={rose.cx} cy={rose.cy} r={rose.r} fill={rose.outer} stroke="#78283c" strokeWidth="1.3" />
        <circle cx={rose.cx - 3} cy={rose.cy - 2} r={rose.r * 0.65} fill={rose.inner} />
        <path
          d={`M${rose.cx - 7} ${rose.cy} C${rose.cx - 4} ${rose.cy - 8}, ${rose.cx + 7} ${rose.cy - 7}, ${rose.cx + 6} ${rose.cy + 1} C${rose.cx + 4} ${rose.cy + 6}, ${rose.cx - 3} ${rose.cy + 5}, ${rose.cx - 2} ${rose.cy}`}
          stroke="#78283c"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </g>
    ))}

    {/* Interactive Pick-a-Flower additions tucked into bouquet */}
    {extraFlowers.includes("crimson-lily") && (
      <g transform="translate(64, 48) scale(0.95)">
        <circle cx="14" cy="14" r="13" fill="#8b1a2b" stroke="#4d0b15" strokeWidth="1.2" />
        <circle cx="14" cy="14" r="6" fill="#c9a45c" />
      </g>
    )}
    {extraFlowers.includes("gold-peony") && (
      <g transform="translate(172, 48) scale(0.95)">
        <circle cx="14" cy="14" r="13" fill="#c9a45c" stroke="#7a5b24" strokeWidth="1.2" />
        <circle cx="14" cy="14" r="7" fill="#f3e6e0" />
      </g>
    )}
    {extraFlowers.includes("babys-breath") && (
      <g fill="#ffffff" stroke="#c9a45c" strokeWidth="0.8">
        <circle cx="80" cy="64" r="4.5" />
        <circle cx="180" cy="64" r="4.5" />
        <circle cx="130" cy="48" r="4.5" />
        <circle cx="110" cy="54" r="3.5" />
        <circle cx="150" cy="54" r="3.5" />
      </g>
    )}
    {extraFlowers.includes("lavender-sprig") && (
      <g fill="#b18dc7" stroke="#5e3e73" strokeWidth="0.9">
        <ellipse cx="92" cy="52" rx="4" ry="7" transform="rotate(-20 92 52)" />
        <ellipse cx="168" cy="52" rx="4" ry="7" transform="rotate(20 168 52)" />
      </g>
    )}
    {extraFlowers.includes("blush-rose") && (
      <g transform="translate(116, 42)">
        <circle cx="14" cy="14" r="13" fill="#f5ced7" stroke="#a65267" strokeWidth="1.2" />
        <circle cx="14" cy="14" r="6.5" fill="#d97d93" />
      </g>
    )}

    <path d="M122 192 L114 242 M130 194 L130 245 M138 192 L146 242" stroke="#2c4633" strokeWidth="4" strokeLinecap="round" />

    <path
      d="M66 226 C72 198, 90 176, 114 166 C126 162, 134 170, 128 180 C122 188, 110 196, 108 206 C104 218, 88 238, 74 244 Z"
      fill="#f4f2ee"
      stroke="#1e191a"
      strokeWidth="2.4"
    />
    <path d="M84 212 L98 200 M80 222 L95 210 M106 176 L118 172" stroke="#1e191a" strokeWidth="1.2" opacity="0.55" />

    <path
      d="M194 226 C188 198, 170 176, 146 166 C134 162, 126 170, 132 180 C138 188, 150 196, 152 206 C156 218, 172 238, 186 244 Z"
      fill="#e9e5de"
      stroke="#1e191a"
      strokeWidth="2.4"
    />
    <path
      d="M112 182 C122 178, 136 178, 148 182 C152 184, 150 192, 142 192 L118 192 C110 192, 108 184, 112 182 Z"
      fill="#f4f2ee"
      stroke="#1e191a"
      strokeWidth="2.2"
    />
    <path
      d="M115 193 C124 190, 136 190, 145 193 C148 196, 146 202, 139 202 L121 202 C113 202, 111 196, 115 193 Z"
      fill="#f4f2ee"
      stroke="#1e191a"
      strokeWidth="2.2"
    />
    <path d="M116 206 Q130 214 144 206" stroke="#8b1a2b" strokeWidth="5" strokeLinecap="round" />
    <path d="M130 210 L118 228 M130 210 L142 228" stroke="#8b1a2b" strokeWidth="3.5" strokeLinecap="round" />
  </svg>
);

export const PostageStampSvg: React.FC<SvgProps> = ({ className = "w-16 h-20" }) => (
  <svg viewBox="0 0 72 86" className={className} fill="none" aria-hidden="true">
    <rect x="4" y="4" width="64" height="78" fill="#f3e6e0" stroke="#c9a45c" strokeWidth="2.5" strokeDasharray="4 3" />
    <rect x="10" y="10" width="52" height="66" fill="#e8dcc4" stroke="#8b1a2b" strokeWidth="1" />
    <path
      d="M36 33 C32 27, 23 28, 23 35 C23 43, 36 52, 36 52 C36 52, 49 43, 49 35 C49 28, 40 27, 36 33 Z"
      fill="#8b1a2b"
    />
    <text x="36" y="68" textAnchor="middle" fill="#5c0f1e" fontSize="8" fontFamily="Special Elite, monospace">
      XVI · LOVE
    </text>
  </svg>
);

export const SpiralNotebookSvg: React.FC<SvgProps> = ({ className = "w-40 h-44" }) => (
  <svg viewBox="0 0 160 180" className={className} fill="none" aria-hidden="true">
    <rect x="18" y="10" width="132" height="160" rx="6" fill="#e8dcc4" stroke="#b69f76" strokeWidth="2" />
    {[38, 56, 74, 92, 110, 128, 146].map((y) => (
      <line key={y} x1="34" y1={y} x2="138" y2={y} stroke="#8b1a2b" strokeWidth="0.8" opacity="0.25" />
    ))}
    <line x1="36" y1="14" x2="36" y2="166" stroke="#c7566a" strokeWidth="1.2" opacity="0.4" />
    {[24, 42, 60, 78, 96, 114, 132, 150].map((y) => (
      <g key={y}>
        <circle cx="23" cy={y} r="3.5" fill="#3b1219" />
        <path d={`M6 ${y - 2} C12 ${y - 6}, 20 ${y - 4}, 23 ${y}`} stroke="#9aa3ad" strokeWidth="2.5" strokeLinecap="round" />
      </g>
    ))}
  </svg>
);

/**
 * Vintage Glass Jar of 16 Folded Paper Notes (Screen 6 Secret Keepsake)
 */
export const GlassJar16Svg: React.FC<SvgProps> = ({ className = "w-24 h-28" }) => (
  <svg viewBox="0 0 110 130" className={className} fill="none" aria-hidden="true">
    {/* Cork / brass lid */}
    <rect x="33" y="10" width="44" height="14" rx="3" fill="#c9a45c" stroke="#7a5b24" strokeWidth="2" />
    <rect x="30" y="22" width="50" height="7" rx="3" fill="#8b1a2b" stroke="#4d0b15" strokeWidth="1.5" />
    {/* Glass body */}
    <path
      d="M28 32 C22 38, 20 48, 20 62 L20 106 C20 115, 27 120, 36 120 L74 120 C83 120, 90 115, 90 106 L90 62 C90 48, 88 38, 82 32 Z"
      fill="#f3e6e0"
      fillOpacity="0.22"
      stroke="#e8dcc4"
      strokeWidth="2.2"
    />
    {/* Little folded paper notes inside */}
    <rect x="30" y="88" width="18" height="11" rx="2" transform="rotate(-14 30 88)" fill="#e8dcc4" stroke="#b89f76" />
    <rect x="48" y="92" width="19" height="11" rx="2" transform="rotate(10 48 92)" fill="#e8a7b5" stroke="#8b1a2b" />
    <rect x="64" y="84" width="18" height="11" rx="2" transform="rotate(-18 64 84)" fill="#f4ead7" stroke="#b89f76" />
    <rect x="34" y="72" width="18" height="11" rx="2" transform="rotate(15 34 72)" fill="#f4ead7" stroke="#c9a45c" />
    <rect x="54" y="70" width="18" height="11" rx="2" transform="rotate(-8 54 70)" fill="#e8dcc4" stroke="#b89f76" />
    <rect x="42" y="56" width="18" height="10" rx="2" transform="rotate(8 42 56)" fill="#e8a7b5" stroke="#8b1a2b" />
    {/* Label tag */}
    <rect x="35" y="44" width="40" height="22" rx="3" fill="#e8dcc4" stroke="#c9a45c" strokeWidth="1.5" />
    <text x="55" y="58" textAnchor="middle" fill="#5c0f1e" fontSize="11" fontFamily="Special Elite, monospace">
      16 ♥
    </text>
    {/* Glass highlight */}
    <path d="M27 46 L27 104" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" opacity="0.45" />
  </svg>
);

/**
 * Interactive Antique Music Box with Hinged Lid
 */
export const MusicBoxSvg: React.FC<SvgProps & { isOpen?: boolean; isPlaying?: boolean }> = ({
  className = "w-44 h-40",
  isOpen = false,
  isPlaying = false,
}) => (
  <svg viewBox="0 0 180 150" className={className} fill="none" aria-hidden="true">
    {/* Open / Closed hinged lid */}
    <motion.g
      animate={{ rotateX: isOpen ? -62 : 0, y: isOpen ? -14 : 0 }}
      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
      style={{ transformOrigin: "90px 58px" }}
    >
      <rect x="28" y="24" width="124" height="36" rx="5" fill="#4f121e" stroke="#c9a45c" strokeWidth="2.4" />
      <rect x="38" y="31" width="104" height="22" rx="3" fill="#2f0a11" stroke="#c9a45c" strokeWidth="1" />
      {/* Mini mirror heart inside lid */}
      <path
        d="M90 38 C87 34, 81 35, 81 39 C81 44, 90 49, 90 49 C90 49, 99 44, 99 39 C99 35, 93 34, 90 38 Z"
        fill="#e8a7b5"
      />
    </motion.g>

    {/* Mechanical golden cylinder inside box */}
    <rect x="32" y="58" width="116" height="24" fill="#1e080d" stroke="#c9a45c" strokeWidth="2" />
    <rect x="46" y="64" width="60" height="12" rx="3" fill="#c9a45c" stroke="#7a5b24" />
    {[54, 64, 74, 84, 94].map((x, idx) => (
      <motion.circle
        key={x}
        cx={x}
        cy={70}
        r="1.8"
        fill="#240a0e"
        animate={isPlaying ? { cy: [67, 73, 67] } : undefined}
        transition={{ duration: 0.6, repeat: Infinity, delay: idx * 0.12 }}
      />
    ))}

    {/* Spinning tiny ballerina/heart gear */}
    <motion.g
      animate={isPlaying ? { rotate: 360 } : undefined}
      transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
      style={{ transformOrigin: "126px 70px" }}
    >
      <circle cx="126" cy="70" r="8" fill="#8b1a2b" stroke="#e8dcc4" strokeWidth="1.5" />
      <path d="M126 65 L128 70 L126 75 L124 70 Z" fill="#c9a45c" />
    </motion.g>

    {/* Wooden carved cabinet base */}
    <rect x="24" y="82" width="132" height="44" rx="5" fill="#5c1321" stroke="#c9a45c" strokeWidth="2.5" />
    <rect x="36" y="92" width="108" height="24" rx="3" fill="#3a0a13" stroke="#c9a45c" strokeWidth="1" />
    <circle cx="90" cy="104" r="4" fill="#c9a45c" />
  </svg>
);

/**
 * Illustrated 2-Tier 18th Birthday Cake with EXACTLY 18 Flickering Candles
 */
export const Cake16CandlesSvg: React.FC<SvgProps & { candlesLit: boolean; reducedMotion?: boolean }> = ({
  className = "w-72 h-64",
  candlesLit,
  reducedMotion = false,
}) => {
  // Exact 18 candle X positions across top & bottom tiers (8 top + 10 outer)
  const topCandles = [94, 107, 120, 133, 146, 159, 172, 185];
  const lowerCandles = [56, 67, 78, 89, 100, 180, 191, 202, 213, 224];
  const allCandles = [
    ...topCandles.map((x) => ({ x, y: 54 })),
    ...lowerCandles.map((x) => ({ x, y: 100 })),
  ];

  return (
    <svg
      viewBox="0 0 280 230"
      className={className}
      fill="none"
      role="img"
      aria-label={`Birthday cake with 18 candles, currently ${candlesLit ? "lit" : "blown out"}`}
    >
      {/* Porcelain pedestal plate */}
      <ellipse cx="140" cy="198" rx="112" ry="16" fill="#e8dcc4" stroke="#c9a45c" strokeWidth="2.5" />
      <rect x="122" y="202" width="36" height="16" rx="4" fill="#d6c5a3" stroke="#c9a45c" strokeWidth="1.5" />
      <ellipse cx="140" cy="218" rx="52" ry="7" fill="#e8dcc4" stroke="#c9a45c" strokeWidth="2" />

      {/* Bottom tier */}
      <rect x="48" y="126" width="184" height="68" rx="12" fill="#8b1a2b" stroke="#4d0b15" strokeWidth="2.2" />
      {/* Cream frosting drips on bottom tier */}
      <path
        d="M48 134 Q64 152 80 136 Q96 156 112 136 Q128 154 140 138 Q154 156 170 136 Q186 154 202 136 Q218 150 232 134 L232 126 L48 126 Z"
        fill="#f3e6e0"
      />
      {/* Rosettes on bottom tier */}
      {[75, 118, 162, 205].map((cx) => (
        <circle key={cx} cx={cx} cy="168" r="7" fill="#e8a7b5" stroke="#c9a45c" strokeWidth="1.2" />
      ))}

      {/* Top tier */}
      <rect x="80" y="76" width="120" height="52" rx="10" fill="#a11f34" stroke="#4d0b15" strokeWidth="2" />
      <path
        d="M80 84 Q96 98 112 85 Q128 100 140 86 Q152 100 168 85 Q184 98 200 84 L200 76 L80 76 Z"
        fill="#f3e6e0"
      />
      <text x="140" y="114" textAnchor="middle" fill="#f3e6e0" fontSize="14" fontFamily="Great Vibes, cursive">
        Sweet 18
      </text>

      {/* Exactly 18 Candles */}
      {allCandles.map((c, idx) => (
        <g key={idx}>
          <rect
            x={c.x - 2.2}
            y={c.y}
            width="4.4"
            height="24"
            rx="1.5"
            fill={idx % 2 === 0 ? "#f3e6e0" : "#e8a7b5"}
            stroke="#c9a45c"
            strokeWidth="0.9"
          />
          <line x1={c.x} y1={c.y} x2={c.x} y2={c.y - 4} stroke="#2c1518" strokeWidth="1.2" />

          {candlesLit ? (
            <motion.g
              animate={
                reducedMotion
                  ? undefined
                  : {
                      scaleY: [1, 1.18, 0.92, 1.1, 1],
                      rotate: [-4, 4, -3, 3, -4],
                    }
              }
              transition={{ duration: 0.9 + (idx % 4) * 0.15, repeat: Infinity }}
              style={{ transformOrigin: `${c.x}px ${c.y - 4}px` }}
            >
              <ellipse cx={c.x} cy={c.y - 9} rx="3.2" ry="5.5" fill="#ffb84d" opacity="0.95" />
              <ellipse cx={c.x} cy={c.y - 8} rx="1.6" ry="3.2" fill="#fff6cc" />
            </motion.g>
          ) : (
            <motion.path
              initial={{ opacity: 0.85, y: 0 }}
              animate={{ opacity: [0.8, 0.45, 0], y: -22 }}
              transition={{ duration: 1.8, delay: (idx % 5) * 0.08 }}
              d={`M${c.x} ${c.y - 5} Q${c.x + 3} ${c.y - 12} ${c.x - 2} ${c.y - 19}`}
              stroke="#e8dcc4"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          )}
        </g>
      ))}
    </svg>
  );
};
