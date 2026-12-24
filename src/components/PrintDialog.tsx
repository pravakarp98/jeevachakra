'use client';

import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckSquare, Printer, Square, X } from 'lucide-react';
import { ChartStyle, ColorMode } from '@/lib/types';

export type PrintSectionId =
  | 'summary'
  | 'd1d9'
  | 'planets'
  | 'twelveHouses'
  | 'avakahadaPanchang'
  | 'lifeReport'
  | 'lagnaReport'
  | 'moonNakshatra'
  | 'numerology'
  | 'vargaCharts'
  | 'vargaMatrix'
  | 'bhavaChalit'
  | 'jaimini'
  | 'upagrahas'
  | 'ashtakavarga'
  | 'shadbala'
  | 'maitri'
  | 'aspects'
  | 'yogasBhavas'
  | 'vimshottari'
  | 'yogini'
  | 'chara'
  | 'sadesati'
  | 'varshaphal'
  | 'kp'
  | 'lalKitab'
  | 'colorsStars';

export interface PrintSectionDef {
  id: PrintSectionId;
  label: string;
  group: 'Core' | 'Reports' | 'Charts' | 'Strengths' | 'Dasha' | 'Timing' | 'Systems';
}

export const PRINT_SECTIONS: PrintSectionDef[] = [
  { id: 'summary', label: 'Summary KPI Cards', group: 'Core' },
  { id: 'd1d9', label: 'Lagna (D1) & Navamsa (D9) Charts', group: 'Core' },
  { id: 'planets', label: 'Planetary Positions Table', group: 'Core' },
  { id: 'twelveHouses', label: 'The Twelve Houses Guide', group: 'Core' },
  { id: 'avakahadaPanchang', label: 'Avakahada, Panchang & Solar Timings', group: 'Core' },

  { id: 'lifeReport', label: 'Life Report (Love, Work, Money, Health...)', group: 'Reports' },
  { id: 'lagnaReport', label: 'Lagna / Ascendant Report', group: 'Reports' },
  { id: 'moonNakshatra', label: 'Moon, Nakshatra & Isht Devata', group: 'Reports' },
  { id: 'numerology', label: 'Numerology', group: 'Reports' },

  { id: 'vargaCharts', label: 'All Divisional Charts (19)', group: 'Charts' },
  { id: 'vargaMatrix', label: 'Shodashvarga Sign Matrix & Vimshopaka', group: 'Charts' },
  { id: 'bhavaChalit', label: 'Bhava Chalit Table', group: 'Charts' },
  { id: 'jaimini', label: 'Jaimini (Karakamsa, Swamsa & Arudhas)', group: 'Charts' },
  { id: 'upagrahas', label: 'Upagrahas', group: 'Charts' },

  { id: 'ashtakavarga', label: 'Ashtakavarga (SAV & BAV)', group: 'Strengths' },
  { id: 'shadbala', label: 'Shadbala & Bhavabala', group: 'Strengths' },
  { id: 'maitri', label: 'Friendship Table (Maitri)', group: 'Strengths' },
  { id: 'aspects', label: 'Western Aspects', group: 'Strengths' },
  { id: 'yogasBhavas', label: 'Yogas, Manglik, Kaal Sarp & 12 Bhavas', group: 'Strengths' },

  { id: 'vimshottari', label: 'Vimshottari Dasha (120y)', group: 'Dasha' },
  { id: 'yogini', label: 'Yogini Dasha (36y)', group: 'Dasha' },
  { id: 'chara', label: 'Chara Dasha (Jaimini)', group: 'Dasha' },

  { id: 'sadesati', label: 'Shani Sade Sati & Dhaiya Timeline', group: 'Timing' },
  { id: 'varshaphal', label: 'Varshaphal (Current Year)', group: 'Timing' },

  { id: 'kp', label: 'KP System (Cusps & Significators)', group: 'Systems' },
  { id: 'lalKitab', label: 'Lal Kitab (Debts & Dasha)', group: 'Systems' },
  { id: 'colorsStars', label: 'Astronomical Planet Colors', group: 'Systems' },
];

export const PRINT_PRESETS: Array<{ label: string; ids: PrintSectionId[] }> = [
  {
    label: 'Quick Summary',
    ids: ['summary', 'd1d9', 'planets', 'twelveHouses', 'avakahadaPanchang'],
  },
  {
    label: 'Life & Lagna',
    ids: ['summary', 'd1d9', 'planets', 'lifeReport', 'lagnaReport', 'moonNakshatra', 'yogasBhavas'],
  },
  {
    label: 'Essential Kundli',
    ids: [
      'summary',
      'd1d9',
      'planets',
      'twelveHouses',
      'avakahadaPanchang',
      'lifeReport',
      'lagnaReport',
      'vargaCharts',
      'ashtakavarga',
      'yogasBhavas',
      'vimshottari',
    ],
  },
  {
    label: 'Complete Dossier',
    ids: PRINT_SECTIONS.map((s) => s.id),
  },
];

const GROUP_ORDER: PrintSectionDef['group'][] = [
  'Core',
  'Reports',
  'Charts',
  'Strengths',
  'Dasha',
  'Timing',
  'Systems',
];

interface PrintDialogProps {
  open: boolean;
  selected: Set<PrintSectionId>;
  chartStyle: ChartStyle;
  colorMode: ColorMode;
  onToggle: (id: PrintSectionId) => void;
  onApplyPreset: (ids: PrintSectionId[]) => void;
  onChartStyleChange: (style: ChartStyle) => void;
  onColorModeChange: (mode: ColorMode) => void;
  onConfirmPrint: () => void;
  onClose: () => void;
}

export function PrintDialog({
  open,
  selected,
  chartStyle,
  colorMode,
  onToggle,
  onApplyPreset,
  onChartStyleChange,
  onColorModeChange,
  onConfirmPrint,
  onClose,
}: PrintDialogProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const effectiveStyle: ChartStyle = chartStyle === 'wheel' ? 'north' : chartStyle;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-[#1a1815]/40 backdrop-blur-[2px] flex items-center justify-center p-4 print-hide"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Choose sections to print"
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-2xl border border-[#e6e0d5] bg-[#faf8f4] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
          >
            {/* Header */}
            <div className="px-5 sm:px-6 py-4 bg-white border-b border-[#ece6da] flex items-start justify-between gap-3">
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#a67f43]">
                  A4 Print &amp; Save as PDF
                </p>
                <h2 className="font-serif text-2xl font-semibold text-[#1a1815]">
                  Choose What to Print
                </h2>
                <p className="text-xs text-[#827b71] mt-0.5">
                  Builds a clean A4 layout with every selected section — even sections from other tabs.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close print dialog"
                className="p-1.5 rounded-lg text-[#827b71] hover:text-[#1a1815] hover:bg-[#f3efe8] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
              {/* Presets & Options */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {PRINT_PRESETS.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => onApplyPreset(preset.ids)}
                        className="px-2.5 py-1 rounded-full border border-[#dfd5c3] bg-white hover:bg-[#f5efe4] text-[11px] font-medium text-[#58524a] cursor-pointer transition-colors"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => onApplyPreset([])}
                    className="text-[11px] text-[#827b71] hover:text-[#1a1815] underline underline-offset-2 cursor-pointer"
                  >
                    Clear all
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-[#58524a]">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] text-[#827b71]">Chart Style:</span>
                    <div className="inline-flex rounded-lg border border-[#e6e0d5] bg-white p-0.5">
                      {(['north', 'south', 'east'] as ChartStyle[]).map((cs) => (
                        <button
                          key={cs}
                          type="button"
                          onClick={() => onChartStyleChange(cs)}
                          className={`px-2 py-0.5 rounded text-[11px] capitalize cursor-pointer ${
                            effectiveStyle === cs
                              ? 'bg-[#1a1815] text-white'
                              : 'text-[#58524a]'
                          }`}
                        >
                          {cs}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] text-[#827b71]">Colors:</span>
                    <div className="inline-flex rounded-lg border border-[#e6e0d5] bg-white p-0.5">
                      {(['astronomical', 'navagraha'] as ColorMode[]).map((cm) => (
                        <button
                          key={cm}
                          type="button"
                          onClick={() => onColorModeChange(cm)}
                          className={`px-2 py-0.5 rounded text-[11px] cursor-pointer ${
                            colorMode === cm
                              ? 'bg-[#1a1815] text-white'
                              : 'text-[#58524a]'
                          }`}
                        >
                          {cm === 'astronomical' ? 'True Color' : 'Navagraha'}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Grouped Checkboxes */}
              <div className="space-y-4">
                {GROUP_ORDER.map((group) => {
                  const items = PRINT_SECTIONS.filter((s) => s.group === group);
                  return (
                    <div key={group} className="space-y-2">
                      <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#a67f43]">
                        {group}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {items.map((item) => {
                          const checked = selected.has(item.id);
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => onToggle(item.id)}
                              className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                                checked
                                  ? 'border-[#b08d57] bg-white text-[#1a1815] font-medium'
                                  : 'border-[#e6e0d5] bg-[#fcfbf8] text-[#6b645a] hover:bg-white'
                              }`}
                            >
                              {checked ? (
                                <CheckSquare className="w-4 h-4 text-[#8c6730] shrink-0" />
                              ) : (
                                <Square className="w-4 h-4 text-[#b5ac9f] shrink-0" />
                              )}
                              <span className="truncate">{item.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Footer */}
            <div className="px-5 sm:px-6 py-4 bg-white border-t border-[#ece6da] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-[11px] text-[#827b71]">
                <strong>{selected.size}</strong> of {PRINT_SECTIONS.length} sections selected · Enable &ldquo;Background graphics&rdquo; in print preview for full color.
              </p>
              <div className="flex items-center gap-2 self-end sm:self-auto">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl border border-[#e6e0d5] bg-white hover:bg-[#f3efe8] text-xs font-medium text-[#58524a] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={selected.size === 0}
                  onClick={onConfirmPrint}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1a1815] hover:bg-[#2c2822] text-[#faf8f4] text-xs font-medium disabled:opacity-40 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5 text-[#d8bd8c]" />
                  <span>Print Selected ({selected.size})</span>
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
