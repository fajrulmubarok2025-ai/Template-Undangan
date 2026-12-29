const ROMAN_MONTHS = [
  'I', 'II', 'III', 'IV', 'V', 'VI',
  'VII', 'VIII', 'IX', 'X', 'XI', 'XII',
];

export function formatLetterNumber(
  pattern: string,
  seq: number,
  orgCode: string,
  categoryCode = 'UMUM',
  date = new Date()
): string {
  const monthIdx = date.getMonth();
  const monthNum = String(monthIdx + 1).padStart(2, '0');
  const monthRoman = ROMAN_MONTHS[monthIdx];
  const year = String(date.getFullYear());
  const seq3 = String(seq).padStart(3, '0');
  const seq4 = String(seq).padStart(4, '0');

  return pattern
    .replaceAll('{seq4}', seq4)
    .replaceAll('{seq3}', seq3)
    .replaceAll('{seq}', seq3)
    .replaceAll('{code}', (orgCode || 'NK').toUpperCase())
    .replaceAll('{category}', (categoryCode || 'UMUM').toUpperCase())
    .replaceAll('{monthRoman}', monthRoman)
    .replaceAll('{month}', monthNum)
    .replaceAll('{year}', year);
}

export const PLACEHOLDER_TOKENS = [
  { token: '{{nama}}', label: 'Nama Penerima' },
  { token: '{{instansi}}', label: 'Instansi Penerima' },
  { token: '{{jabatan}}', label: 'Jabatan' },
  { token: '{{alamat}}', label: 'Alamat' },
  { token: '{{tanggal_acara}}', label: 'Tanggal Acara' },
  { token: '{{waktu_acara}}', label: 'Waktu Acara' },
  { token: '{{lokasi_acara}}', label: 'Lokasi Acara' },
  { token: '{{pengirim}}', label: 'Nama Instansi Kita' },
];

export function applyAutoFill(
  text: string,
  values: Record<string, string>
): string {
  let result = text;
  Object.entries(values).forEach(([key, val]) => {
    if (val !== undefined) {
      result = result.replaceAll(`{{${key}}}`, val);
    }
  });
  return result;
}
