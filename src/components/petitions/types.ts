export type PetitionDocumentKind =
  | "OFFICIAL_LETTER"
  | "SUBMITTED_PETITION"
  | "DEPARTMENT_REPLY"
  | "SUPPORTING_DOC"
  | "FEATURED_IMAGE"
  | "RELATED_IMAGE";

export interface PublicPetitionDocument {
  id: string;
  petition_id: string;
  document_kind: PetitionDocumentKind;
  title: string;
  file_name: string;
  original_file_name: string;
  mime_type: string;
  file_size: number;
  storage_path: string;
  page_count: number;
  is_public: boolean;
  reply_authority?: string | null;
  reply_reference?: string | null;
  reply_date?: string | null;
  notes?: string | null;
  created_at: string;
}

export interface PublicPetition {
  id: string;
  title: string;
  slug?: string | null;
  reference_number: string;
  category: string;
  incident_date?: string | null;
  description: string;
  content?: string | null;
  featured_image_url?: string | null;
  petition_pdf_url?: string | null;
  status: string;
  published_at?: string | null;
  views_count: number;
  shares_count: number;
  pages_count: number;
  letters_count: number;
  replies_count: number;
  total_pages: number;
  documents?: PublicPetitionDocument[];
  created_at: string;
  updated_at: string;
}

export interface PublicPetitionsListResponse {
  items: PublicPetition[];
  categories: string[];
  totalCount: number;
  page: number;
  limit: number;
}

export const DEFAULT_PETITION_CATEGORIES = [
  "Tribal Rights",
  "Mob Violence",
  "Women's Rights",
  "Civil Rights",
  "Caste Discrimination",
];

export function formatPetitionDate(dateStr?: string | null): string {
  if (!dateStr) return "";
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function resolvePetitionImageUrl(petition: PublicPetition): string | null {
  const raw = petition.featured_image_url;
  if (raw && raw.trim().length > 0) {
    if (raw.startsWith("/uploads/petitions/")) {
      return `/api/petitions/media?path=${encodeURIComponent(raw)}`;
    }
    return raw;
  }
  const imgDoc = (petition.documents || []).find(
    (d) => d.document_kind === "FEATURED_IMAGE"
  );
  if (imgDoc?.storage_path) {
    const normalized = imgDoc.storage_path.startsWith("/")
      ? imgDoc.storage_path
      : `/${imgDoc.storage_path}`;
    return `/api/petitions/media?path=${encodeURIComponent(normalized)}`;
  }
  return null;
}

export function resolveOfficialLetterDoc(
  petition: PublicPetition
): PublicPetitionDocument | null {
  const docs = petition.documents || [];
  return (
    docs.find((d) => d.document_kind === "OFFICIAL_LETTER") ||
    docs.find((d) => d.document_kind === "SUBMITTED_PETITION") ||
    docs.find((d) => d.document_kind === "SUPPORTING_DOC") ||
    null
  );
}

export function resolveOfficialLetterViewUrl(petition: PublicPetition): string | null {
  const doc = resolveOfficialLetterDoc(petition);
  if (doc) {
    return `/api/petitions/documents/${encodeURIComponent(doc.id)}`;
  }
  if (petition.petition_pdf_url) {
    return petition.petition_pdf_url;
  }
  return null;
}

export function resolveOfficialLetterPageCount(petition: PublicPetition): number {
  const doc = resolveOfficialLetterDoc(petition);
  if (petition.total_pages && petition.total_pages > 0) return petition.total_pages;
  if (doc?.page_count && doc.page_count > 0) return doc.page_count;
  if (petition.pages_count && petition.pages_count > 0) return petition.pages_count;
  return 0;
}
