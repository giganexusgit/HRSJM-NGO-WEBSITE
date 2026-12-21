"use client";

import Link from "next/link";
import {
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileText,
  FileUp,
  Trash2,
  AlertCircle,
  ShieldCheck,
  RefreshCw,
  Lock,
} from "lucide-react";
import styles from "./apply.module.css";
import { compressImageToDataUrl } from "@/lib/imageCompression";

export interface DocumentUploadItem {
  file: File | null;
  name: string;
  size: number;
  dataUrl?: string;
}

export interface Step3Data {
  photograph?: DocumentUploadItem;
  signature?: DocumentUploadItem;
  idProof: DocumentUploadItem;
  qualification: DocumentUploadItem;
  addressProof?: DocumentUploadItem;
  paymentScreenshot?: DocumentUploadItem;
  agreePrivacy: boolean;
  agreeTerms: boolean;
  agreePledge: boolean;
}

interface Step3Props {
  data: Step3Data;
  onChange: (field: keyof Step3Data, value: any) => void;
  onBack: () => void;
  onNext: () => void;
  errors: Record<string, string>;
}

type DocFieldKey = "photograph" | "signature" | "idProof" | "qualification";

interface DocSlotConfig {
  key: DocFieldKey;
  number: number;
  title: string;
  subtitle: string;
  hint: string;
  accept: string;
  imageOnly: boolean;
  maxBytes: number;
  maxLabel: string;
  browseLabel: string;
  privacyNote?: string;
}

const DOC_SLOTS: DocSlotConfig[] = [
  {
    key: "photograph",
    number: 1,
    title: "Passport Size Photograph",
    subtitle: "Accepts JPG, JPEG, PNG (Max 2 MB)",
    hint: "Recent clear passport size colour photograph with plain background.",
    accept: ".jpg,.jpeg,.png",
    imageOnly: true,
    maxBytes: 2 * 1024 * 1024,
    maxLabel: "2 MB",
    browseLabel: "Browse Photo",
  },
  {
    key: "signature",
    number: 2,
    title: "Applicant Signature",
    subtitle: "Accepts JPG, JPEG, PNG, PDF (Max 2 MB)",
    hint: "Clear signature on white paper or scanned signature PDF.",
    accept: ".jpg,.jpeg,.png,.pdf",
    imageOnly: false,
    maxBytes: 2 * 1024 * 1024,
    maxLabel: "2 MB",
    browseLabel: "Browse File",
  },
  {
    key: "idProof",
    number: 3,
    title: "Full Aadhaar Card",
    subtitle: "Complete Aadhaar (Front & Back) — Accepts JPG, JPEG, PNG, PDF (Max 5 MB)",
    hint: "Must be clearly readable showing both front and back sides.",
    accept: ".jpg,.jpeg,.png,.pdf",
    imageOnly: false,
    maxBytes: 5 * 1024 * 1024,
    maxLabel: "5 MB",
    browseLabel: "Browse File",
    privacyNote:
      "Privacy & Security: Masked Aadhaar (first 8 digits hidden) or another legally accepted identity document is preferred. Documents are encrypted in transit and restricted to authorized HRSJM administrators only.",
  },
  {
    key: "qualification",
    number: 4,
    title: "Education Proof",
    subtitle: "Accepts JPG, JPEG, PNG, PDF (Max 5 MB)",
    hint: "Examples: Marksheet, Degree Certificate, School Certificate, or other valid education proof.",
    accept: ".jpg,.jpeg,.png,.pdf",
    imageOnly: false,
    maxBytes: 5 * 1024 * 1024,
    maxLabel: "5 MB",
    browseLabel: "Browse File",
  },
];

export default function Step3DocumentUpload({
  data,
  onChange,
  onBack,
  onNext,
  errors,
}: Step3Props) {
  const inputRefs = useRef<Record<DocFieldKey, HTMLInputElement | null>>({
    photograph: null,
    signature: null,
    idProof: null,
    qualification: null,
  });

  const [localErrors, setLocalErrors] = useState<Partial<Record<DocFieldKey, string>>>({});
  const [dragOverField, setDragOverField] = useState<DocFieldKey | null>(null);

  const clearLocalError = (field: DocFieldKey) => {
    setLocalErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const processFile = async (slot: DocSlotConfig, file: File) => {
    const imageMimeTypes = ["image/jpeg", "image/jpg", "image/png"];
    const pdfMimeTypes = ["application/pdf"];
    const isImageExt = /\.(jpg|jpeg|png)$/i.test(file.name);
    const isPdfExt = /\.pdf$/i.test(file.name);
    const isImageMime = file.type ? imageMimeTypes.includes(file.type.toLowerCase()) : isImageExt;
    const isPdfMime = file.type ? pdfMimeTypes.includes(file.type.toLowerCase()) : isPdfExt;

    const isValidImage = isImageExt && isImageMime;
    const isValidPdf = isPdfExt && isPdfMime;

    if (slot.imageOnly && !isValidImage) {
      setLocalErrors((prev) => ({
        ...prev,
        [slot.key]: "Invalid file format. Please upload a JPG, JPEG, or PNG image.",
      }));
      return;
    }

    if (!slot.imageOnly && !isValidImage && !isValidPdf) {
      setLocalErrors((prev) => ({
        ...prev,
        [slot.key]: "Invalid file format. Please upload a JPG, JPEG, PNG, or PDF file.",
      }));
      return;
    }

    if (file.size > slot.maxBytes) {
      setLocalErrors((prev) => ({
        ...prev,
        [slot.key]: `File size must not exceed ${slot.maxLabel}. Please choose a smaller file.`,
      }));
      return;
    }

    clearLocalError(slot.key);

    if (isValidImage) {
      try {
        const { dataUrl, size } = await compressImageToDataUrl(file, {
          maxDimension: 1200,
          quality: 0.78,
        });

        onChange(slot.key, {
          file,
          name: file.name,
          size: size || file.size,
          dataUrl,
        });
        return;
      } catch {
        // Fall through to FileReader
      }
    }

    const reader = new FileReader();
    reader.onload = () => {
      onChange(slot.key, {
        file,
        name: file.name,
        size: file.size,
        dataUrl: reader.result as string,
      });
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = async (
    slot: DocSlotConfig,
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    await processFile(slot, file);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>, key: DocFieldKey) => {
    e.preventDefault();
    e.stopPropagation();
    if (dragOverField !== key) setDragOverField(key);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>, key: DocFieldKey) => {
    e.preventDefault();
    e.stopPropagation();
    if (dragOverField === key) setDragOverField(null);
  };

  const handleDrop = async (e: DragEvent<HTMLDivElement>, slot: DocSlotConfig) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOverField(null);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    await processFile(slot, file);
  };

  const handleRemove = (field: DocFieldKey) => {
    clearLocalError(field);
    onChange(field, {
      file: null,
      name: "",
      size: 0,
      dataUrl: undefined,
    });
  };

  const formatSize = (bytes: number) => {
    if (!bytes) return "";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const isImageItem = (item?: DocumentUploadItem) => {
    if (!item) return false;
    if (item.dataUrl?.startsWith("data:image/")) return true;
    return /\.(jpg|jpeg|png)$/i.test(item.name || "");
  };

  const isConsentChecked = Boolean(
    data.agreePrivacy && data.agreeTerms && data.agreePledge
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!isConsentChecked) return;
    onNext();
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className={styles.stepHeader}>
        <h2 className={styles.sectionHeading}>Documents &amp; Declarations</h2>
        <p className={styles.sectionSubtitle}>
          Please upload all four mandatory documents below to complete your membership application.
        </p>
      </div>

      <div className={styles.docCardsList}>
        {DOC_SLOTS.map((slot) => {
          const item = data[slot.key] as DocumentUploadItem | undefined;
          const hasFile = Boolean(item?.file || item?.dataUrl);
          const fieldError = localErrors[slot.key] || errors[slot.key];
          const isDragging = dragOverField === slot.key;

          return (
            <div
              key={slot.key}
              className={`${styles.docCard} ${fieldError ? styles.docCardError : ""}`}
            >
              <div className={styles.docCardMeta}>
                <span className={styles.docNumberBadge} aria-hidden="true">
                  {slot.number}
                </span>
                <div className={styles.docMetaText}>
                  <h3 className={styles.docTitle}>
                    {slot.title}{" "}
                    <span className={styles.fieldRequired}>* Required</span>
                  </h3>
                  <p className={styles.docSubtitle}>{slot.subtitle}</p>
                  <p className={styles.docHintText}>{slot.hint}</p>
                  {slot.privacyNote && (
                    <p className={styles.docPrivacyNote}>
                      <Lock size={12} strokeWidth={2.2} />
                      <span>{slot.privacyNote}</span>
                    </p>
                  )}
                  {fieldError && (
                    <p className={styles.fieldError} role="alert">
                      <AlertCircle size={12} strokeWidth={2} />
                      {fieldError}
                    </p>
                  )}
                </div>
              </div>

              <div
                className={`${styles.docUploadBox} ${
                  isDragging ? styles.docUploadBoxDragOver : ""
                } ${hasFile ? styles.docUploadBoxUploaded : ""}`}
                onDragOver={(e) => handleDragOver(e, slot.key)}
                onDragLeave={(e) => handleDragLeave(e, slot.key)}
                onDrop={(e) => handleDrop(e, slot)}
              >
                <input
                  ref={(el) => {
                    inputRefs.current[slot.key] = el;
                  }}
                  type="file"
                  accept={slot.accept}
                  style={{ display: "none" }}
                  onChange={(e) => handleFileChange(slot, e)}
                />

                {hasFile && item ? (
                  <div className={styles.docUploadedState}>
                    <div className={styles.docUploadedFile}>
                      {isImageItem(item) && item.dataUrl ? (
                        <img
                          src={item.dataUrl}
                          alt={`${slot.title} preview`}
                          className={styles.docPreviewThumb}
                        />
                      ) : (
                        <div className={styles.docPdfThumb} aria-hidden="true">
                          <FileText size={20} />
                          <span>PDF</span>
                        </div>
                      )}
                      <div className={styles.docUploadedMeta}>
                        <div className={styles.docStatusRow}>
                          <CheckCircle2 size={16} className={styles.docCheckIcon} />
                          <span className={styles.docStatusBadge}>Uploaded</span>
                        </div>
                        <span className={styles.docUploadedFileName} title={item.name}>
                          {item.name}
                        </span>
                        {item.size > 0 && (
                          <span className={styles.docUploadedFileSize}>
                            {formatSize(item.size)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className={styles.docUploadedActions}>
                      <button
                        type="button"
                        className={styles.docActionBtn}
                        onClick={() => inputRefs.current[slot.key]?.click()}
                        title={`Replace ${slot.title}`}
                      >
                        <RefreshCw size={14} /> Replace
                      </button>
                      <button
                        type="button"
                        className={styles.photoRemoveBtn}
                        onClick={() => handleRemove(slot.key)}
                        title={`Remove ${slot.title}`}
                      >
                        <Trash2 size={15} /> Remove
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div
                      className={styles.docUploadPrompt}
                      onClick={() => inputRefs.current[slot.key]?.click()}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          inputRefs.current[slot.key]?.click();
                        }
                      }}
                      style={{ cursor: "pointer" }}
                    >
                      <div className={styles.docUploadIcon} aria-hidden="true">
                        <FileUp size={18} strokeWidth={2.2} />
                      </div>
                      <div className={styles.docUploadInfo}>
                        <span className={styles.docUploadHeadline}>
                          Drag &amp; drop or tap to upload
                        </span>
                        <span className={styles.docUploadSub}>
                          {slot.imageOnly
                            ? `JPG, JPEG, PNG (Max ${slot.maxLabel})`
                            : `JPG, JPEG, PNG, PDF (Max ${slot.maxLabel})`}
                        </span>
                      </div>
                    </div>

                    <div className={styles.docActions}>
                      <button
                        type="button"
                        className={styles.docActionBtn}
                        onClick={() => inputRefs.current[slot.key]?.click()}
                      >
                        <FileText size={14} /> {slot.browseLabel}
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Declarations & Consents */}
      <div className={styles.consentSection}>
        <div className={styles.consentHeader}>
          <ShieldCheck size={18} className={styles.consentHeaderIcon} />
          <h4 className={styles.consentHeading}>Applicant Declarations &amp; Consents</h4>
        </div>

        <div className={styles.consentList}>
          {/* 1. Privacy Policy Consent */}
          <div
            className={`${styles.consentItem} ${
              data.agreePrivacy ? styles.consentItemChecked : ""
            } ${errors.agreePrivacy ? styles.consentItemError : ""}`}
          >
            <input
              id="consent-privacy"
              type="checkbox"
              checked={data.agreePrivacy}
              onChange={(e) => onChange("agreePrivacy", e.target.checked)}
              className={styles.consentCheckbox}
            />
            <label htmlFor="consent-privacy" className={styles.consentLabel}>
              I have read and agree to the{" "}
              <Link
                href="/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.consentLink}
              >
                Privacy Policy
              </Link>
              . I consent to the collection, verification, and processing of my personal
              information and uploaded documents by HRSJM.{" "}
              <span className={styles.fieldRequired}>*</span>
            </label>
          </div>
          {errors.agreePrivacy && (
            <p className={styles.fieldError} role="alert">
              <AlertCircle size={12} strokeWidth={2} />
              {errors.agreePrivacy}
            </p>
          )}

          {/* 2. Terms & Conditions Consent */}
          <div
            className={`${styles.consentItem} ${
              data.agreeTerms ? styles.consentItemChecked : ""
            } ${errors.agreeTerms ? styles.consentItemError : ""}`}
          >
            <input
              id="consent-terms"
              type="checkbox"
              checked={data.agreeTerms}
              onChange={(e) => onChange("agreeTerms", e.target.checked)}
              className={styles.consentCheckbox}
            />
            <label htmlFor="consent-terms" className={styles.consentLabel}>
              I have read and accept the{" "}
              <Link
                href="/terms"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.consentLink}
              >
                Terms &amp; Conditions
              </Link>{" "}
              of Human Rights And Social Justice Mission, and agree to abide by the
              rules, aims, and constitution of the organization.{" "}
              <span className={styles.fieldRequired}>*</span>
            </label>
          </div>
          {errors.agreeTerms && (
            <p className={styles.fieldError} role="alert">
              <AlertCircle size={12} strokeWidth={2} />
              {errors.agreeTerms}
            </p>
          )}

          {/* 3. HRSJM Member Pledge */}
          <div
            className={`${styles.consentItem} ${
              data.agreePledge ? styles.consentItemChecked : ""
            } ${errors.agreePledge ? styles.consentItemError : ""}`}
          >
            <input
              id="consent-pledge"
              type="checkbox"
              checked={data.agreePledge}
              onChange={(e) => onChange("agreePledge", e.target.checked)}
              className={styles.consentCheckbox}
            />
            <label htmlFor="consent-pledge" className={styles.consentLabel}>
              <strong>Member&apos;s Solemn Pledge:</strong> I solemnly take the HRSJM Membership Pledge:
              I pledge to dedicate myself to the protection of human rights, observe the NGO&apos;s
              Code of Conduct, refrain from corrupt or anti-social activities, and certify that all
              documents and information provided are genuine.{" "}
              <span className={styles.fieldRequired}>*</span>
            </label>
          </div>
          {errors.agreePledge && (
            <p className={styles.fieldError} role="alert">
              <AlertCircle size={12} strokeWidth={2} />
              {errors.agreePledge}
            </p>
          )}
        </div>

        {!isConsentChecked && (
          <div className={styles.consentNotice} role="status">
            <AlertCircle size={14} />
            <span>
              Please check all three consent boxes (Privacy Policy, Terms &amp; Conditions, and Member Pledge) above to proceed.
            </span>
          </div>
        )}
      </div>

      {/* Navigation Actions */}
      <div className={styles.navActions}>
        <button
          type="button"
          className={styles.btnOutline}
          onClick={onBack}
        >
          <ArrowLeft size={16} strokeWidth={2.4} /> Back
        </button>
        <button
          type="submit"
          className={styles.btnGold}
          disabled={!isConsentChecked}
          title={
            !isConsentChecked
              ? "Please agree to the Privacy Policy and Terms & Conditions to submit"
              : undefined
          }
        >
          Proceed to Payment &amp; Review <ArrowRight size={17} strokeWidth={2.4} />
        </button>
      </div>
    </form>
  );
}
