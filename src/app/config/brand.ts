/**
 * Identitas kampus (statis). Sebelumnya dibaca dari database lewat /public/campus; fitur branding
 * dinamis sedang dihapus sehingga nilai di sini menjadi sumber tunggal.
 */
export const brand = {
  name: 'Universitas Sanata Dharma',
  shortName: 'USD',
  appName: 'SIAKAD',
  appDescription: 'Sistem Informasi Akademik',
} as const

/** Judul tab browser: "SIA | Universitas Sanata Dharma". */
export const documentTitle = `SIA | ${brand.name}`
