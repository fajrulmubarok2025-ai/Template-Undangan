import type { LetterheadFontId } from '../types';

export interface LetterheadFontOption {
  id: LetterheadFontId;
  name: string;
  styleLabel: string;
  className: string;
  htmlCssFamily: string;
  wordFont: string;
  googleFontFamily: string;
}

export const DEFAULT_LETTERHEAD_FONT: LetterheadFontId = 'cormorant';

export const LETTERHEAD_FONTS: LetterheadFontOption[] = [
  {
    id: 'cormorant',
    name: 'Cormorant Garamond',
    styleLabel: 'Klasik Elegan',
    className: 'font-kop-cormorant',
    htmlCssFamily: '"Cormorant Garamond", Georgia, serif',
    wordFont: 'Georgia',
    googleFontFamily: 'Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,400',
  },
  {
    id: 'times',
    name: 'Times New Roman',
    styleLabel: 'Formal Dinas',
    className: 'font-kop-times',
    htmlCssFamily: '"Tinos", "Times New Roman", Times, serif',
    wordFont: 'Times New Roman',
    googleFontFamily: 'Tinos:ital,wght@0,400;0,700;1,400',
  },
  {
    id: 'playfair',
    name: 'Playfair Display',
    styleLabel: 'Eksekutif',
    className: 'font-kop-playfair',
    htmlCssFamily: '"Playfair Display", Georgia, serif',
    wordFont: 'Georgia',
    googleFontFamily: 'Playfair+Display:ital,wght@0,600;0,700;1,400',
  },
  {
    id: 'merriweather',
    name: 'Merriweather',
    styleLabel: 'Akademik & Yayasan',
    className: 'font-kop-merriweather',
    htmlCssFamily: '"Merriweather", Cambria, Georgia, serif',
    wordFont: 'Cambria',
    googleFontFamily: 'Merriweather:ital,wght@0,400;0,700;1,400',
  },
  {
    id: 'cinzel',
    name: 'Cinzel',
    styleLabel: 'Instansi Tinggi',
    className: 'font-kop-cinzel',
    htmlCssFamily: '"Cinzel", Georgia, serif',
    wordFont: 'Palatino Linotype',
    googleFontFamily: 'Cinzel:wght@600;700',
  },
  {
    id: 'jakarta',
    name: 'Plus Jakarta Sans',
    styleLabel: 'Modern Korporat',
    className: 'font-kop-jakarta',
    htmlCssFamily: '"Plus Jakarta Sans", -apple-system, sans-serif',
    wordFont: 'Calibri',
    googleFontFamily: 'Plus+Jakarta+Sans:wght@500;600;700',
  },
  {
    id: 'montserrat',
    name: 'Montserrat',
    styleLabel: 'Tegas & Modern',
    className: 'font-kop-montserrat',
    htmlCssFamily: '"Montserrat", Arial, sans-serif',
    wordFont: 'Arial',
    googleFontFamily: 'Montserrat:wght@600;700;800',
  },
  {
    id: 'amiri',
    name: 'Amiri',
    styleLabel: 'Islami & Klasik',
    className: 'font-kop-amiri',
    htmlCssFamily: '"Amiri", "Traditional Arabic", Georgia, serif',
    wordFont: 'Traditional Arabic',
    googleFontFamily: 'Amiri:ital,wght@0,400;0,700;1,400',
  },
];

export function getLetterheadFont(id?: LetterheadFontId): LetterheadFontOption {
  return LETTERHEAD_FONTS.find((f) => f.id === id) || LETTERHEAD_FONTS[0];
}
