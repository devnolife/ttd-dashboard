export const DOCUMENT_TYPES = [
  'kkp',
  'skripsi',
  'tesis',
  'disertasi',
  'magang',
  'pkl',
  'proposal',
] as const;

export const PRODI_OPTIONS = [
  'informatika',
  'sistem_informasi',
  'teknik_elektro',
  'teknik_mesin',
  'teknik_sipil',
  'manajemen',
  'akuntansi',
] as const;

export const ROLE_OPTIONS = [
  'dosen_pembimbing',
  'ketua_prodi',
  'dekan',
  'wakil_dekan',
  'sekretaris_prodi',
  'dosen_penguji',
  'koordinator_pkl',
] as const;

// Array format for form components
export const ROLES = [
  { value: 'dosen_pembimbing', label: 'Dosen Pembimbing' },
  { value: 'ketua_prodi', label: 'Ketua Program Studi' },
  { value: 'dekan', label: 'Dekan' },
  { value: 'wakil_dekan', label: 'Wakil Dekan' },
  { value: 'sekretaris_prodi', label: 'Sekretaris Program Studi' },
  { value: 'dosen_penguji', label: 'Dosen Penguji' },
  { value: 'koordinator_pkl', label: 'Koordinator PKL' },
] as const;

export const PRODIS = [
  { value: 'informatika', label: 'Teknik Informatika' },
  { value: 'sistem_informasi', label: 'Sistem Informasi' },
  { value: 'teknik_elektro', label: 'Teknik Elektro' },
  { value: 'teknik_mesin', label: 'Teknik Mesin' },
  { value: 'teknik_sipil', label: 'Teknik Sipil' },
  { value: 'manajemen', label: 'Manajemen' },
  { value: 'akuntansi', label: 'Akuntansi' },
] as const;

export const FIELD_TYPES = [
  'text',
  'number',
  'date',
  'email',
  'select',
  'textarea',
] as const;

export const DOCUMENT_STATUS = [
  'pending',
  'signed',
  'verified',
] as const;

export type DocumentType = typeof DOCUMENT_TYPES[number];
export type ProdiType = typeof PRODI_OPTIONS[number];
export type RoleType = typeof ROLE_OPTIONS[number];
export type FieldType = typeof FIELD_TYPES[number];
export type DocumentStatus = typeof DOCUMENT_STATUS[number];

// Helper functions
export const getDocumentTypeLabel = (type: string): string => {
  if (!type) return 'Unknown Type';

  const labels: Record<string, string> = {
    kkp: 'Kerja Kuliah Praktek',
    skripsi: 'Skripsi',
    tesis: 'Tesis',
    disertasi: 'Disertasi',
    magang: 'Magang',
    pkl: 'Praktik Kerja Lapangan',
    proposal: 'Proposal',
  };
  return labels[type] || type.toUpperCase();
};

export const getProdiLabel = (prodi: string): string => {
  if (!prodi) return 'Unknown Program';

  const labels: Record<string, string> = {
    informatika: 'Teknik Informatika',
    sistem_informasi: 'Sistem Informasi',
    teknik_elektro: 'Teknik Elektro',
    teknik_mesin: 'Teknik Mesin',
    teknik_sipil: 'Teknik Sipil',
    manajemen: 'Manajemen',
    akuntansi: 'Akuntansi',
  };
  return labels[prodi] || prodi.replace('_', ' ').toUpperCase();
};

export const getRoleLabel = (role: string): string => {
  if (!role) return 'Unknown Role';

  const labels: Record<string, string> = {
    dosen_pembimbing: 'Dosen Pembimbing',
    ketua_prodi: 'Ketua Program Studi',
    dekan: 'Dekan',
    wakil_dekan: 'Wakil Dekan',
    sekretaris_prodi: 'Sekretaris Program Studi',
    dosen_penguji: 'Dosen Penguji',
    koordinator_pkl: 'Koordinator PKL',
  };
  return labels[role] || role.replace('_', ' ').toUpperCase();
};

export const getStatusBadgeVariant = (status: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  switch (status) {
    case 'signed':
      return 'default';
    case 'verified':
      return 'secondary';
    case 'pending':
      return 'outline';
    default:
      return 'outline';
  }
};

export const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('id-ID', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const formatDateTime = (dateString: string): string => {
  return new Date(dateString).toLocaleString('id-ID');
};
