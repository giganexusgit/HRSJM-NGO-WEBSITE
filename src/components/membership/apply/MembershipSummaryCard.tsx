"use client";

import { useState } from "react";
import { Award, ChevronDown, Check, X, ShieldCheck } from "lucide-react";
import {
  DISTRICT_JURISDICTION_LEVEL,
  DISTRICT_LEVEL_DESIGNATIONS,
  getDistrictMembershipPackages,
  type UnifiedMembershipPackage,
} from "../categories/categoriesData";
import styles from "./apply.module.css";

interface MembershipSummaryCardProps {
  selectedPackage: UnifiedMembershipPackage;
  onSelectPackage: (pkg: UnifiedMembershipPackage) => void;
  selectedDesignation: string;
  onSelectDesignation: (designation: string) => void;
  designationError?: string;
}

export default function MembershipSummaryCard({
  selectedPackage,
  onSelectPackage,
  selectedDesignation,
  onSelectDesignation,
  designationError,
}: MembershipSummaryCardProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const districtPackages = getDistrictMembershipPackages();

  const handleChoose = (pkg: UnifiedMembershipPackage) => {
    onSelectPackage(pkg);
    setModalOpen(false);
  };

  return (
    <>
      <div className={styles.summaryCard} aria-label="Selected membership package summary">
        <div className={styles.summaryLeft}>
          <div className={styles.summaryBadgeIcon} aria-hidden="true">
            <Award size={22} strokeWidth={2.2} />
          </div>
          <div className={styles.summaryDetails}>
            <span className={styles.summaryLabel}>
              {DISTRICT_JURISDICTION_LEVEL.toUpperCase()} • DISTRICT-LEVEL APPOINTMENT
            </span>
            <div className={styles.summaryTitleRow}>
              <h3 className={styles.summaryTitle}>{selectedPackage.item.post}</h3>
              {districtPackages.length > 1 && (
                <button
                  type="button"
                  className={styles.switchPackageBtn}
                  onClick={() => setModalOpen(true)}
                  title="Change district membership package"
                >
                  Change <ChevronDown size={11} style={{ display: "inline" }} />
                </button>
              )}
            </div>
            <span className={styles.summaryMeta}>
              Prescribed Qualification: {selectedPackage.item.qualification} • Tenure:{" "}
              {selectedPackage.item.validity} Official Term
            </span>
          </div>
        </div>

        <div className={styles.summaryRight}>
          <div className={styles.feeBadge}>
            <span className={styles.feeAmount}>{selectedPackage.item.fees}</span>
            <span className={styles.feeLabel}>Statutory Fee</span>
          </div>
        </div>
      </div>

      {/* Membership Designation & Council Post Section (District-Level Only) */}
      <div
        style={{
          background: "#f8fafc",
          border: "1px solid #cbd5e1",
          borderRadius: 10,
          padding: "16px 20px",
          marginBottom: 22,
        }}
        aria-label="Membership Designation & Council Post"
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 8,
            marginBottom: 12,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <ShieldCheck size={17} style={{ color: "#062a4f" }} />
            <strong style={{ fontSize: 14, color: "#062a4f" }}>
              Membership Designation &amp; Council Post
            </strong>
          </div>
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              background: "#062a4f",
              color: "#ffd54f",
              padding: "3px 10px",
              borderRadius: 999,
            }}
          >
            {DISTRICT_JURISDICTION_LEVEL}
          </span>
        </div>

        <div className={styles.formGrid}>
          <div className={styles.formField}>
            <label htmlFor="jurisdiction-level" className={styles.fieldLabel}>
              Jurisdiction Level
            </label>
            <div className={styles.inputWrapper}>
              <input
                id="jurisdiction-level"
                type="text"
                value={DISTRICT_JURISDICTION_LEVEL}
                readOnly
                className={styles.inputField}
                style={{ fontWeight: 600, color: "#062a4f", background: "#eef2f6" }}
              />
            </div>
            <span className={styles.fieldHelper}>
              Exclusively for district-level appointments
            </span>
          </div>

          <div className={styles.formField}>
            <label htmlFor="district-designation" className={styles.fieldLabel}>
              District Designation <span className={styles.fieldRequired}>*</span>
            </label>
            <div
              className={`${styles.inputWrapper} ${
                designationError ? styles.inputWrapperError : ""
              }`}
            >
              <select
                id="district-designation"
                value={selectedDesignation}
                onChange={(e) => onSelectDesignation(e.target.value)}
                className={styles.selectField}
              >
                {DISTRICT_LEVEL_DESIGNATIONS.map((post) => (
                  <option key={post} value={post}>
                    {post}
                  </option>
                ))}
              </select>
              <ChevronDown size={16} className={styles.selectArrow} />
            </div>
            {designationError && (
              <p className={styles.fieldError} role="alert">
                {designationError}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Package Switcher Modal (District-Level Packages Only) */}
      {modalOpen && (
        <div
          className={styles.successOverlay}
          role="dialog"
          aria-modal="true"
          aria-labelledby="switch-package-title"
          onClick={() => setModalOpen(false)}
        >
          <div
            className={styles.packageModal}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <h4 id="switch-package-title" className={styles.packageModalTitle}>
                  Select District Membership Package
                </h4>
                <p className={styles.packageModalSub}>
                  {DISTRICT_JURISDICTION_LEVEL} — Choose your district-level tier
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                style={{ background: "none", border: "none", cursor: "pointer", color: "#64748b" }}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <div className={styles.packageOptionsList}>
              {districtPackages.map((pkg) => {
                const isSelected = pkg.item.post === selectedPackage.item.post;
                return (
                  <div
                    key={pkg.item.post}
                    className={`${styles.packageOptionItem} ${
                      isSelected ? styles.packageOptionSelected : ""
                    }`}
                    onClick={() => handleChoose(pkg)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") handleChoose(pkg);
                    }}
                  >
                    <div className={styles.packageOptionInfo}>
                      <div className={styles.packageOptionName}>
                        {pkg.item.post}{" "}
                        {isSelected && (
                          <Check
                            size={14}
                            style={{ display: "inline", color: "#16a34a", verticalAlign: "middle" }}
                          />
                        )}
                      </div>
                      <div className={styles.packageOptionMeta}>
                        <span>
                          {DISTRICT_JURISDICTION_LEVEL} • {pkg.item.qualification} • {pkg.item.validity} Official Term
                        </span>
                      </div>
                    </div>
                    <div className={styles.packageOptionFee}>{pkg.item.fees}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
