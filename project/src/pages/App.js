import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./App.module.css";

const HEX_BANDS = [
  "#1D4ED8",
  "#2563EB",
  "#0EA5E9",
  "#10B981",
  "#F59E0B",
  "#EF4444",
  "#8B5CF6",
];

const CATEGORY_DOTS = [
  "#1D4ED8",
  "#0EA5E9",
  "#10B981",
  "#F59E0B",
  "#EF4444",
  "#8B5CF6",
  "#EC4899",
];

const TAGLINE_WORDS = ["YOUR", "CODE.", "YOUR", "PATTERNS.", "YOUR", "GROWTH."];

export default function App() {
  const navigate = useNavigate();
  const [phase, setPhase] = useState("idle"); // idle → hex → wordmark → tagline → dots → done
  const [bandsVisible, setBandsVisible] = useState(Array(7).fill(false));
  const [wordmarkVisible, setWordmarkVisible] = useState(false);
  const [subtitleVisible, setSubtitleVisible] = useState(false);
  const [wordsVisible, setWordsVisible] = useState(Array(6).fill(false));
  const [dotsVisible, setDotsVisible] = useState(Array(7).fill(false));
  const [dividerVisible, setDividerVisible] = useState(false);
  const [hexBorderVisible, setHexBorderVisible] = useState(false);
  const [lensVisible, setLensVisible] = useState(false);
  const [fadeOut, setFadeOut] = useState(false);
  const isMounted = useRef(true);

  // ── Animation sequence ────────────────────────────────────────────────────
  useEffect(() => {
    isMounted.current = true;
    const t = [];

    const at = (ms, fn) => {
      const id = setTimeout(() => { if (isMounted.current) fn(); }, ms);
      t.push(id);
    };

    // Phase 1: bands slide in one by one (0–700ms)
    HEX_BANDS.forEach((_, i) => {
      at(i * 90, () => {
        setBandsVisible(prev => {
          const next = [...prev];
          next[i] = true;
          return next;
        });
      });
    });

    // Phase 2: hex border draws (650ms)
    at(650, () => setHexBorderVisible(true));

    // Phase 3: lens crosshair appears (820ms)
    at(820, () => setLensVisible(true));

    // Phase 4: wordmark fades up (950ms)
    at(950, () => setWordmarkVisible(true));

    // Phase 5: subtitle (1150ms)
    at(1150, () => setSubtitleVisible(true));

    // Phase 6: divider line (1250ms)
    at(1250, () => setDividerVisible(true));

    // Phase 7: tagline words stagger (1350ms–1900ms)
    TAGLINE_WORDS.forEach((_, i) => {
      at(1350 + i * 100, () => {
        setWordsVisible(prev => {
          const next = [...prev];
          next[i] = true;
          return next;
        });
      });
    });

    // Phase 8: dots pop in (1500ms–1850ms)
    CATEGORY_DOTS.forEach((_, i) => {
      at(1500 + i * 55, () => {
        setDotsVisible(prev => {
          const next = [...prev];
          next[i] = true;
          return next;
        });
      });
    });

    // Phase 9: hold + fade out (2600ms)
    at(2600, () => setFadeOut(true));

    return () => {
      isMounted.current = false;
      t.forEach(clearTimeout);
    };
  }, []);

  // ── Session check + navigate after animation ──────────────────────────────
  useEffect(() => {
    let isMountedLocal = true;

    const checkSession = async () => {
      try {
        const response = await fetch("/api/sync/check-session");
        const data = await response.json();
        if (!isMountedLocal) return;

        const destination = data?.valid ? "/sync" : "/login";

        // wait for fade-out before navigating (fade is 600ms, starts at 2600ms)
        setTimeout(() => {
          if (isMountedLocal) {
            if (data?.valid) localStorage.setItem("session_token", data.session_token);
            navigate(destination);
          }
        }, 3300);
      } catch {
        if (!isMountedLocal) return;
        setTimeout(() => { if (isMountedLocal) navigate("/login"); }, 3300);
      }
    };

    checkSession();
    return () => { isMountedLocal = false; };
  }, [navigate]);

  return (
    <main className={`${styles.page} ${fadeOut ? styles.fadeOut : ""}`}>
      <div className={`${styles.center} ${fadeOut ? styles.fadeOutContent : ""}`}>

        {/* ── Logo row ─────────────────────────────────────────────────────── */}
        <div className={styles.logoRow}>

          {/* Hex */}
          <div className={styles.hexWrap}>
            <svg
              className={styles.hexSvg}
              viewBox="44 36 112 128"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <clipPath id="splash-hex">
                  <polygon points="100,36 156,68 156,132 100,164 44,132 44,68" />
                </clipPath>
              </defs>

              {/* Dark fill */}
              <polygon
                points="100,36 156,68 156,132 100,164 44,132 44,68"
                fill="#0F172A"
              />

              {/* Color bands — each slides in from left */}
              {HEX_BANDS.map((color, i) => (
                <rect
                  key={i}
                  x="44" y={36 + i * 18.3} width="112" height="18.5"
                  fill={color}
                  clipPath="url(#splash-hex)"
                  className={`${styles.band} ${bandsVisible[i] ? styles.bandVisible : ""}`}
                  style={{ transitionDelay: `0ms` }}
                />
              ))}

              {/* Outer rings */}
              <circle cx="100" cy="100" r="38" fill="none" stroke="#fff" strokeWidth="1.5" strokeOpacity="0.12"
                className={`${styles.ring} ${lensVisible ? styles.ringVisible : ""}`} />
              <circle cx="100" cy="100" r="26" fill="none" stroke="#fff" strokeWidth="1" strokeOpacity="0.2"
                className={`${styles.ring} ${lensVisible ? styles.ringVisible : ""}`}
                style={{ transitionDelay: "80ms" }} />

              {/* Crosshair */}
              <circle cx="100" cy="100" r="12" fill="none" stroke="#fff" strokeWidth="2.5" strokeOpacity="0.9"
                className={`${styles.lens} ${lensVisible ? styles.lensVisible : ""}`} />
              <line x1="86" y1="100" x2="74" y2="100" stroke="#fff" strokeWidth="2" strokeOpacity="0.7"
                className={`${styles.lens} ${lensVisible ? styles.lensVisible : ""}`} />
              <line x1="114" y1="100" x2="126" y2="100" stroke="#fff" strokeWidth="2" strokeOpacity="0.7"
                className={`${styles.lens} ${lensVisible ? styles.lensVisible : ""}`} />
              <line x1="100" y1="86" x2="100" y2="74" stroke="#fff" strokeWidth="2" strokeOpacity="0.7"
                className={`${styles.lens} ${lensVisible ? styles.lensVisible : ""}`} />
              <line x1="100" y1="114" x2="100" y2="126" stroke="#fff" strokeWidth="2" strokeOpacity="0.7"
                className={`${styles.lens} ${lensVisible ? styles.lensVisible : ""}`} />
              <line x1="109" y1="109" x2="121" y2="121" stroke="#fff" strokeWidth="3" strokeOpacity="0.9" strokeLinecap="round"
                className={`${styles.lens} ${lensVisible ? styles.lensVisible : ""}`} />
              <circle cx="123" cy="123" r="4" fill="#fff" fillOpacity="0.9"
                className={`${styles.lens} ${lensVisible ? styles.lensVisible : ""}`} />

              {/* Hex border — draws via stroke-dashoffset */}
              <polygon
                points="100,36 156,68 156,132 100,164 44,132 44,68"
                fill="none"
                stroke="#2563EB"
                strokeWidth="2.5"
                className={`${styles.hexBorder} ${hexBorderVisible ? styles.hexBorderVisible : ""}`}
              />
            </svg>
          </div>

          {/* Wordmark */}
          <div className={`${styles.wordmarkBlock} ${wordmarkVisible ? styles.wordmarkVisible : ""}`}>
            <div className={styles.wordmark}>
              <span className={styles.dev}>Dev</span>
              <span className={styles.lens2}>Lens</span>
            </div>
            <div className={`${styles.subtitle} ${subtitleVisible ? styles.subtitleVisible : ""}`}>
              DEVELOPER GROWTH
            </div>
          </div>
        </div>

        {/* ── Divider ───────────────────────────────────────────────────────── */}
        <div className={`${styles.divider} ${dividerVisible ? styles.dividerVisible : ""}`} />

        {/* ── Bottom row: dots + tagline ────────────────────────────────────── */}
        <div className={styles.bottomRow}>
          <div className={styles.dots}>
            {CATEGORY_DOTS.map((color, i) => (
              <span
                key={i}
                className={`${styles.dot} ${dotsVisible[i] ? styles.dotVisible : ""}`}
                style={{ background: color }}
              />
            ))}
          </div>
          <div className={styles.tagline}>
            {TAGLINE_WORDS.map((word, i) => (
              <span
                key={i}
                className={`${styles.word} ${wordsVisible[i] ? styles.wordVisible : ""}`}
              >
                {word}
              </span>
            ))}
          </div>
        </div>

      </div>
    </main>
  );
}