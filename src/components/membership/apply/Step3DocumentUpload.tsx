"use client";

import Link from "next/link";
import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileText,
  FileUp,
  Trash2,
  AlertCircle,
  ShieldCheck,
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
  idProof: DocumentUploadItem;
  addressProof: DocumentUploadItem;
  qualification: DocumentUploadItem;
  photograph?: DocumentUploadItem;
  signature?: DocumentUploadItem;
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

export default function Step3DocumentUpload({
  data,
  onChange,
  onBack,
  onNext,
  errors,
}: Step3Props) {
  const browsePhotoRef = useRef<HTMLInputElement>(null);
  const browseIdRef = useRef<HTMLInputElement>(null);
  const browseSigRef = useRef<HTMLInputElement>(null);
  const browseAddrRef = useRef<HTMLInputElement>(null);
  const browsePayRef = useRef<HTMLInputElement>(null);
  const browseQualRef = useRef<HTMLInputElement>(null);

  type DocFieldKey =
    | "photograph"
    | "idProof"
    | "signature"
    | "addressProof"
    | "paymentScreenshot"
    | "qualification";

  const [localErrors, setLocalErrors] = useState<Partial<Record<DocFieldKey, string>>>({});

  const clearLocalError = (field: DocFieldKey) => {
    setLocalErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleFile = async (
    field: DocFieldKey,
    e: ChangeEvent<HTMLInputElement>,
    imageOnly = false
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const imageTypes = ["image/jpeg", "image/jpg", "image/png"];
    const pdfTypes = ["application/pdf"];
    const isImage =
      imageTypes.includes(file.type) || /\.(jpg|jpeg|png)$/i.test(file.name);
    const isPdf =
      pdfTypes.includes(file.type) || /\.pdf$/i.test(file.name);

    if (imageOnly && !isImage) {
      setLocalErrors((prev) => ({
        ...prev,
        [field]: "Invalid file format. Please upload a JPG or PNG image.",
      }));
      return;
    }

    if (!imageOnly && !isImage && !isPdf) {
      setLocalErrors((prev) => ({
        ...prev,
        [field]: "Invalid file format. Please upload a PDF, JPG, or PNG file.",
      }));
      return;
    }

    if (isPdf && file.size > 2 * 1024 * 1024) {
      setLocalErrors((prev) => ({
        ...prev,
        [field]: "PDF size must not exceed 2MB. Please upload a smaller PDF or a JPG/PNG image.",
      }));
      return;
    }

    if (!isPdf && file.size > 5 * 1024 * 1024) {
      setLocalErrors((prev) => ({
        ...prev,
        [field]: "Image size must not exceed 5MB. Please choose a smaller file.",
      }));
      return;
    }

    clearLocalError(field);

    try {
      const { dataUrl, size } = await compressImageToDataUrl(file, {
        maxDimension: 1200,
        quality: 0.75,
      });

      onChange(field, {
        file,
        name: file.name,
        size,
        dataUrl,
      });
    } catch {
      const reader = new FileReader();
      reader.onload = () => {
        onChange(field, {
          file,
          name: file.name,
          size: file.size,
          dataUrl: reader.result as string,
        });
      };
      reader.readAsDataURL(file);
    }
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
    if (bytes === 0) return "";
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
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
          Please upload all five mandatory documents to complete your membership application.
        </p>
      </div>

      <div className={styles.docCardsList}>
        {/* Document 1: Recent Passport Size Photograph */}
        <div className={`${styles.docCard} ${(localErrors.photograph || errors.photograph) ? styles.docCardError : ""}`}>
          <div className={styles.docCardMeta}>
            <span className={styles.docNumberBadge} aria-hidden="true">1</span>
            <div className={styles.docMetaText}>
              <h3 className={styles.docTitle}>
                Recent Passport Size Photograph <span className={styles.fieldRequired}>* Required</span>
              </h3>
              <p className={styles.docSubtitle}>JPG or PNG (Max 5MB)</p>
              {(localErrors.photograph || errors.photograph) && (
                <p className={styles.fieldError} role="alert">
                  <AlertCircle size={12} strokeWidth={2} />
                  {localErrors.photograph || errors.photograph}
                </p>
              )}
            </div>
          </div>
          <div className={styles.docUploadBox}>
            <input ref={browsePhotoRef} type="file" accept=".jpg,.jpeg,.png" style={{ display: "none" }} onChange={(e) => handleFile("photograph", e, true)} />
            {data.photograph?.file ? (
              <div className={styles.docUploadedState}>
                <div className={styles.docUploadedFile}>
                  <CheckCircle2 size={20} className={styles.docCheckIcon} />
                  <div>
                    <span className={styles.docUploadedFileName}>{data.photograph.name}</span>
                    <span className={styles.docUploadedFileSize}>({formatSize(data.photograph.size)})</span>
                  </div>
                </div>
                <button type="button" className={styles.photoRemoveBtn} onClick={() => handleRemove("photograph")} title="Remove document">
                  <Trash2 size={16} /> Remove
                </button>
              </div>
            ) : (
              <div className={styles.docActions}>
                <button type="button" className={styles.docActionBtn} onClick={() => browsePhotoRef.current?.click()}>
                  <FileText size={14} /> Browse Photo
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Document 2: Full Aadhaar Card (Front & Back) */}
        <div
          className={`${styles.docCard} ${(localErrors.idProof || errors.idProof) ? styles.docCardError : ""}`}
        >
          <div className={styles.docCardMeta}>
            <span className={styles.docNumberBadge} aria-hidden="true">
              2
            </span>
            <div className={styles.docMetaText}>
              <h3 className={styles.docTitle}>
                Full Aadhaar Card (Front &amp; Back) <span className={styles.fieldRequired}>* Required</span>
              </h3>
              <p className={styles.docSubtitle}>
                Aadhaar Card (Front &amp; Back) — PDF (Max 2MB), JPG or PNG (Max 5MB)
              </p>
              {(localErrors.idProof || errors.idProof) && (
                <p className={styles.fieldError} role="alert">
                  <AlertCircle size={12} strokeWidth={2} />
                  {localErrors.idProof || errors.idProof}
                </p>
              )}
            </div>
          </div>

          <div className={styles.docUploadBox}>
            <input
              ref={browseIdRef}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              style={{ display: "none" }}
              onChange={(e) => handleFile("idProof", e)}
            />

            {data.idProof.file ? (
              <div className={styles.docUploadedState}>
                <div className={styles.docUploadedFile}>
                  <CheckCircle2 size={20} className={styles.docCheckIcon} />
                  <div>
                    <span className={styles.docUploadedFileName}>
                      {data.idProof.name}
                    </span>
                    <span className={styles.docUploadedFileSize}>
                      ({formatSize(data.idProof.size)})
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  className={styles.photoRemoveBtn}
                  onClick={() => handleRemove("idProof")}
                  title="Remove document"
                >
                  <Trash2 size={16} /> Remove
                </button>
              </div>
            ) : (
              <>
                <div
                  className={styles.docUploadPrompt}
                  onClick={() => browseIdRef.current?.click()}
                  role="button"
                  tabIndex={0}
                  style={{ cursor: "pointer" }}
                >
                  <div className={styles.docUploadIcon} aria-hidden="true">
                    <FileUp size={18} strokeWidth={2.2} />
                  </div>
                  <div className={styles.docUploadInfo}>
                    <span className={styles.docUploadHeadline}>
                      Tap to choose document
                    </span>
                    <span className={styles.docUploadSub}>
                      PDF (Max 2MB), JPG or PNG (Max 5MB)
                    </span>
                  </div>
                </div>

                <div className={styles.docActions}>
                  <button
                    type="button"
                    className={styles.docActionBtn}
                    onClick={() => browseIdRef.current?.click()}
                  >
                    <FileText size={14} /> Browse Files
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Document 3: Applicant Signature (Photo) */}
        <div className={`${styles.docCard} ${(localErrors.signature || errors.signature) ? styles.docCardError : ""}`}>
          <div className={styles.docCardMeta}>
            <span className={styles.docNumberBadge} aria-hidden="true">3</span>
            <div className={styles.docMetaText}>
              <h3 className={styles.docTitle}>
                Applicant Signature (Image) <span className={styles.fieldRequired}>* Required</span>
              </h3>
              <p className={styles.docSubtitle}>JPG or PNG (Max 5MB)</p>
              {(localErrors.signature || errors.signature) && (
                <p className={styles.fieldError} role="alert">
                  <AlertCircle size={12} strokeWidth={2} />
                  {localErrors.signature || errors.signature}
                </p>
              )}
            </div>
          </div>
          <div className={styles.docUploadBox}>
            <input ref={browseSigRef} type="file" accept=".jpg,.jpeg,.png" style={{ display: "none" }} onChange={(e) => handleFile("signature", e, true)} />
            {data.signature?.file ? (
              <div className={styles.docUploadedState}>
                <div className={styles.docUploadedFile}>
                  <CheckCircle2 size={20} className={styles.docCheckIcon} />
                  <div>
                    <span className={styles.docUploadedFileName}>{data.signature.name}</span>
                    <span className={styles.docUploadedFileSize}>({formatSize(data.signature.size)})</span>
                  </div>
                </div>
                <button type="button" className={styles.photoRemoveBtn} onClick={() => handleRemove("signature")} title="Remove document">
                  <Trash2 size={16} /> Remove
                </button>
              </div>
            ) : (
              <div className={styles.docActions}>
                <button type="button" className={styles.docActionBtn} onClick={() => browseSigRef.current?.click()}>
                  <FileText size={14} /> Browse Signature
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Document 4: Current Electricity Bill (Address Proof) */}
        <div
          className={`${styles.docCard} ${(localErrors.addressProof || errors.addressProof) ? styles.docCardError : ""}`}
        >
          <div className={styles.docCardMeta}>
            <span className={styles.docNumberBadge} aria-hidden="true">
              4
            </span>
            <div className={styles.docMetaText}>
              <h3 className={styles.docTitle}>
                Current Electricity Bill <span className={styles.fieldRequired}>* Required</span>
              </h3>
              <p className={styles.docSubtitle}>
                Current Electricity Bill — PDF (Max 2MB), JPG or PNG (Max 5MB)
              </p>
              {(localErrors.addressProof || errors.addressProof) && (
                <p className={styles.fieldError} role="alert">
                  <AlertCircle size={12} strokeWidth={2} />
                  {localErrors.addressProof || errors.addressProof}
                </p>
              )}
            </div>
          </div>

          <div className={styles.docUploadBox}>
            <input
              ref={browseAddrRef}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              style={{ display: "none" }}
              onChange={(e) => handleFile("addressProof", e)}
            />

            {data.addressProof.file ? (
              <div className={styles.docUploadedState}>
                <div className={styles.docUploadedFile}>
                  <CheckCircle2 size={20} className={styles.docCheckIcon} />
                  <div>
                    <span className={styles.docUploadedFileName}>
                      {data.addressProof.name}
                    </span>
                    <span className={styles.docUploadedFileSize}>
                      ({formatSize(data.addressProof.size)})
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  className={styles.photoRemoveBtn}
                  onClick={() => handleRemove("addressProof")}
                  title="Remove document"
                >
                  <Trash2 size={16} /> Remove
                </button>
              </div>
            ) : (
              <>
                <div
                  className={styles.docUploadPrompt}
                  onClick={() => browseAddrRef.current?.click()}
                  role="button"
                  tabIndex={0}
                  style={{ cursor: "pointer" }}
                >
                  <div className={styles.docUploadIcon} aria-hidden="true">
                    <FileUp size={18} strokeWidth={2.2} />
                  </div>
                  <div className={styles.docUploadInfo}>
                    <span className={styles.docUploadHeadline}>
                      Tap to choose document
                    </span>
                    <span className={styles.docUploadSub}>
                      PDF (Max 2MB), JPG or PNG (Max 5MB)
                    </span>
                  </div>
                </div>

                <div className={styles.docActions}>
                  <button
                    type="button"
                    className={styles.docActionBtn}
                    onClick={() => browseAddrRef.current?.click()}
                  >
                    <FileText size={14} /> Browse Files
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Document 5: Membership Fee Payment Screenshot */}
        <div className={`${styles.docCard} ${(localErrors.paymentScreenshot || errors.paymentScreenshot) ? styles.docCardError : ""}`}>
          <div className={styles.docCardMeta}>
            <span className={styles.docNumberBadge} aria-hidden="true">5</span>
            <div className={styles.docMetaText}>
              <h3 className={styles.docTitle}>
                Membership Fee Payment Screenshot <span className={styles.fieldRequired}>* Required</span>
              </h3>
              <p className={styles.docSubtitle}>PDF (Max 2MB), JPG or PNG (Max 5MB)</p>
              {(localErrors.paymentScreenshot || errors.paymentScreenshot) && (
                <p className={styles.fieldError} role="alert">
                  <AlertCircle size={12} strokeWidth={2} />
                  {localErrors.paymentScreenshot || errors.paymentScreenshot}
                </p>
              )}
            </div>
          </div>
          <div className={styles.docUploadBox}>
            <input ref={browsePayRef} type="file" accept=".pdf,.jpg,.jpeg,.png" style={{ display: "none" }} onChange={(e) => handleFile("paymentScreenshot", e)} />
            {data.paymentScreenshot?.file ? (
              <div className={styles.docUploadedState}>
                <div className={styles.docUploadedFile}>
                  <CheckCircle2 size={20} className={styles.docCheckIcon} />
                  <div>
                    <span className={styles.docUploadedFileName}>{data.paymentScreenshot.name}</span>
                    <span className={styles.docUploadedFileSize}>({formatSize(data.paymentScreenshot.size)})</span>
                  </div>
                </div>
                <button type="button" className={styles.photoRemoveBtn} onClick={() => handleRemove("paymentScreenshot")} title="Remove document">
                  <Trash2 size={16} /> Remove
                </button>
              </div>
            ) : (
              <div className={styles.docActions}>
                <button type="button" className={styles.docActionBtn} onClick={() => browsePayRef.current?.click()}>
                  <FileText size={14} /> Browse Screenshot
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Additional Document: Qualification (Optional) */}
        <div
          className={`${styles.docCard} ${(localErrors.qualification || errors.qualification) ? styles.docCardError : ""}`}
        >
          <div className={styles.docCardMeta}>
            <span className={styles.docNumberBadge} aria-hidden="true">
              +
            </span>
            <div className={styles.docMetaText}>
              <h3 className={styles.docTitle}>
                Qualification (Optional)
              </h3>
              <p className={styles.docSubtitle}>
                Marksheet, Degree or Certificate — PDF (Max 2MB), JPG or PNG (Max 5MB)
              </p>
              {(localErrors.qualification || errors.qualification) && (
                <p className={styles.fieldError} role="alert">
                  <AlertCircle size={12} strokeWidth={2} />
                  {localErrors.qualification || errors.qualification}
                </p>
              )}
            </div>
          </div>

          <div className={styles.docUploadBox}>
            <input
              ref={browseQualRef}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              style={{ display: "none" }}
              onChange={(e) => handleFile("qualification", e)}
            />

            {data.qualification.file ? (
              <div className={styles.docUploadedState}>
                <div className={styles.docUploadedFile}>
                  <CheckCircle2 size={20} className={styles.docCheckIcon} />
                  <div>
                    <span className={styles.docUploadedFileName}>
                      {data.qualification.name}
                    </span>
                    <span className={styles.docUploadedFileSize}>
                      ({formatSize(data.qualification.size)})
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  className={styles.photoRemoveBtn}
                  onClick={() => handleRemove("qualification")}
                  title="Remove document"
                >
                  <Trash2 size={16} /> Remove
                </button>
              </div>
            ) : (
              <>
                <div
                  className={styles.docUploadPrompt}
                  onClick={() => browseQualRef.current?.click()}
                  role="button"
                  tabIndex={0}
                  style={{ cursor: "pointer" }}
                >
                  <div className={styles.docUploadIcon} aria-hidden="true">
                    <FileUp size={18} strokeWidth={2.2} />
                  </div>
                  <div className={styles.docUploadInfo}>
                    <span className={styles.docUploadHeadline}>
                      Tap to choose document
                    </span>
                    <span className={styles.docUploadSub}>
                      PDF, JPG or PNG (Max 5MB)
                    </span>
                  </div>
                </div>

                <div className={styles.docActions}>
                  <button
                    type="button"
                    className={styles.docActionBtn}
                    onClick={() => browseQualRef.current?.click()}
                  >
                    <FileText size={14} /> Browse Files
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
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
            className={`${styles.consentItem} ${data.agreePrivacy ? styles.consentItemChecked : ""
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
              information and uploaded documents by HRSJM. <span className={styles.fieldRequired}>*</span>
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
            className={`${styles.consentItem} ${data.agreeTerms ? styles.consentItemChecked : ""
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
            className={`${styles.consentItem} ${data.agreePledge ? styles.consentItemChecked : ""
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
              documents and information provided are genuine. <span className={styles.fieldRequired}>*</span>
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
            <span>Please check all three consent boxes (Privacy Policy, Terms &amp; Conditions, and Member Pledge) above to proceed.</span>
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
