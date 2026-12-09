import { useId } from 'react';
import { useTheme } from '../context/ThemeContext';
import { CLINIC_IMAGES } from '../data/clinic';

interface DoctorEmblemProps {
  className?: string;
  /**
   * 'light' uses the white-background clinic logo with bold deep-teal linework,
   * 3D extruded thickness, glossy enamel specular highlight, and sculpted depth
   * for light surfaces.
   * 'dark' uses the black-background clinic logo with luminous white & aqua-teal
   * linework and 3D depth for teal/dark surfaces.
   * When omitted, automatically follows the active website theme.
   */
  variant?: 'light' | 'dark';
}

/**
 * Krishna Dental Clinic official hospital emblem, rendering both light-surface and
 * dark-surface logo assets color-harmonized to the website's clinical teal palette
 * with thickened tooth line clarity, 3D extruded bevel wall, specular highlight,
 * and floating cast shadow.
 */
export function DoctorEmblem({ className = 'w-8 h-8', variant }: DoctorEmblemProps) {
  const rawId = useId();
  const { theme } = useTheme();
  const filterId = `kdc-emblem-3d-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const resolvedVariant: 'light' | 'dark' = variant ?? theme;

  const isDark = resolvedVariant === 'dark';
  const logoSrc = isDark ? CLINIC_IMAGES.logoDark : CLINIC_IMAGES.logoLight;

  // sRGB color matrices extract true alpha transparency from the white/black backgrounds
  // and map the tooth outline & inner motif to Krishna Dental Clinic's luminous cyan-teal palette (#77D1D4 / #295E60).
  const matrixValues = isDark
    ? '0.96 0.04 0 0 0  0 0.88 0.14 0 0  0 0.22 0.80 0 0  2.45 2.45 2.45 0 -0.18'
    : '0.96 0 0 0 0.02  0 0.50 0.16 0 0.30  0 0.18 0.46 0 0.33  -1.65 -1.65 -1.65 0 4.78';

  const extrudeColor = isDark ? '#0B2F32' : '#033A40';
  const shadowColor = isDark ? '#000000' : '#033035';
  const shadowOpacity = isDark ? '0.72' : '0.45';

  return (
    <svg
      viewBox="0 0 100 100"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Krishna Dental Clinic emblem"
      className={`${className} select-none overflow-hidden`}
    >
      <defs>
        <filter
          id={filterId}
          colorInterpolationFilters="sRGB"
          x="-15%"
          y="-15%"
          width="130%"
          height="130%"
        >
          {/* Thicken the delicate tooth linework so the full tooth silhouette reads clearly at every size */}
          <feMorphology
            in="SourceGraphic"
            operator={isDark ? 'dilate' : 'erode'}
            radius={isDark ? '0.8' : '0.85'}
            result="boldRaw"
          />

          {/* Extract transparent background and color-match to website clinical teal */}
          <feColorMatrix in="boldRaw" type="matrix" values={matrixValues} result="tealTooth" />

          {/* Build a smooth 3D enamel height-map bevel and glossy specular highlight */}
          <feGaussianBlur in="tealTooth" stdDeviation="1" result="alphaBlur" />
          <feSpecularLighting
            in="alphaBlur"
            surfaceScale="4.5"
            specularConstant="1.15"
            specularExponent="18"
            lightingColor="#FFFFFF"
            result="specRaw"
          >
            <fePointLight x="22" y="14" z="48" />
          </feSpecularLighting>
          <feComposite in="specRaw" in2="tealTooth" operator="in" result="specClipped" />
          <feComposite
            in="tealTooth"
            in2="specClipped"
            operator="arithmetic"
            k1="0"
            k2="1"
            k3="0.72"
            k4="0"
            result="beveledTooth"
          />

          {/* Create a solid 3D extruded side-wall behind the beveled tooth */}
          <feFlood floodColor={extrudeColor} floodOpacity="0.92" result="extrudeTint" />
          <feComposite in="extrudeTint" in2="tealTooth" operator="in" result="extrudeShape" />
          <feOffset in="extrudeShape" dx="0.65" dy="0.9" result="extrudeMid" />
          <feOffset in="extrudeShape" dx="1.3" dy="1.8" result="extrudeDeep" />

          {/* Cast a soft floating 3D shadow underneath the extruded emblem */}
          <feDropShadow
            in="extrudeDeep"
            dx="1.1"
            dy="2.4"
            stdDeviation="1.5"
            floodColor={shadowColor}
            floodOpacity={shadowOpacity}
            result="extrudeShadow"
          />

          <feMerge>
            <feMergeNode in="extrudeShadow" />
            <feMergeNode in="extrudeMid" />
            <feMergeNode in="beveledTooth" />
          </feMerge>
        </filter>
      </defs>
      <image
        href={logoSrc}
        x="-21"
        y="-21"
        width="142"
        height="142"
        preserveAspectRatio="xMidYMid meet"
        filter={`url(#${filterId})`}
      />
    </svg>
  );
}
