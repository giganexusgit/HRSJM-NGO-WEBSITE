"use client";

import { useState } from "react";
import Image from "next/image";
import { Printer, User } from "lucide-react";
import styles from "./OfficialMembershipForm.module.css";

interface OfficialMembershipFormProps {
  initialData?: {
    fullName?: string;
    dob?: string;
    gender?: string;
    phone?: string;
    email?: string;
    address1?: string;
    address2?: string;
    city?: string;
    state?: string;
    pincode?: string;
    policeStation?: string;
    photoPreview?: string | null;
    postName?: string;
    paymentMode?: string;
  };
}

const UNDERTAKING_CLAUSES = [
  "I shall not violate any rules, regulations or disciplinary guidelines of our esteemed organisation.",
  "I assure you that I shall not misuse my identity card or the position entrusted to me by HRSJM.",
  "I affirm that if I violate or misuse any organisational rules or norms, I shall be solely responsible for any legal proceedings initiated against me. My identity card and the position entrusted to me may be terminated by the organisation, and the decision of the organisation shall be final and binding on me.",
  "I undertake to surrender my identity card to the National Administration Office upon its expiry, as renewal is mandatory for the continuation of my membership.",
  "All disputes shall be referred to the National Administration Office and shall be resolved in accordance with its rules, regulations and jurisdiction.",
  "In the event of any change in my residential address, I shall inform the National Administration Office promptly.",
  "In the event of loss or theft of my identity card, I shall immediately inform the National Administration Office.",
  "I understand that I am not authorised to change, modify or print the official format of the organisation's logo and letterhead under any circumstances without prior permission from the National Administration Office.",
  "Members must directly inform the National Administration Office if they come across any incident or complaint involving violence or violations of human rights and social justice, whether reported through print media, television news or received as a direct complaint.",
  "Members should actively promote their respective positions and the organisation's activities on all social media platforms to reach and support people in need.",
  "Members should remain aware of human rights violations and social issues in their respective locations, including child labour, domestic violence, sexual harassment at the workplace, fraud, human trafficking, custodial deaths, unlawful arrests, slavery, senior citizen issues, labour-related issues, violence against minorities and Dalits, and other civil rights violations. Members should make efforts to address these issues at the local level and inform the National Administration Office immediately if further assistance or intervention is required.",
];

const PLEASE_NOTE_ITEMS = [
  "Attach 2 Passport Size Photos.",
  "Attach a photocopy of your Aadhaar card.",
  "Pay the joining fee and inform us on WhatsApp.",
  "After completion of all details, we will send your appointment letter and certificate via WhatsApp or email on the same day or the next day.",
  "Your ID card, ID cover, lanyard, sticker, and T-shirt will be sent to you via Government Speed Post within 4 - 5 days.",
];

function parseDobParts(dob?: string): { dd: string; mm: string; yyyy: string } {
  if (!dob) return { dd: "", mm: "", yyyy: "" };
  const parts = dob.split("-");
  if (parts.length === 3) {
    return { yyyy: parts[0], mm: parts[1], dd: parts[2] };
  }
  return { dd: "", mm: "", yyyy: "" };
}

export default function OfficialMembershipForm({ initialData }: OfficialMembershipFormProps) {
  const dobParts = parseDobParts(initialData?.dob);

  const [enrolAs, setEnrolAs] = useState(initialData?.postName || "");
  const [name, setName] = useState(initialData?.fullName || "");
  const [fatherOrHusbandName, setFatherOrHusbandName] = useState("");
  const [surname, setSurname] = useState("");
  const [dobDay, setDobDay] = useState(dobParts.dd);
  const [dobMonth, setDobMonth] = useState(dobParts.mm);
  const [dobYear, setDobYear] = useState(dobParts.yyyy);
  const [gender, setGender] = useState(initialData?.gender || "");
  const [profession, setProfession] = useState("");
  const [education, setEducation] = useState("");
  const [addressHNo, setAddressHNo] = useState(initialData?.address1 || "");
  const [village, setVillage] = useState(initialData?.address2 || "");
  const [postOffice, setPostOffice] = useState("");
  const [taluka, setTaluka] = useState("");
  const [district, setDistrict] = useState(initialData?.city || "");
  const [stateName, setStateName] = useState(initialData?.state || "");
  const [pinCode, setPinCode] = useState(initialData?.pincode || "");
  const [policeStation, setPoliceStation] = useState(initialData?.policeStation || "");
  const [mobileNo, setMobileNo] = useState(initialData?.phone || "");
  const [whatsappNo, setWhatsappNo] = useState(initialData?.phone || "");
  const [email, setEmail] = useState(initialData?.email || "");
  const [modeOfPayment, setModeOfPayment] = useState(
    initialData?.paymentMode === "online_gateway" ? "ONLINE" : initialData?.paymentMode || ""
  );
  const [formDate, setFormDate] = useState("");

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.toolbar}>
        <span className={styles.toolbarInfo}>
          Official HRSJM Membership Application Form — fill directly or print for offline submission.
        </span>
        <div className={styles.toolbarActions}>
          <button type="button" className={styles.printBtn} onClick={handlePrint}>
            <Printer size={15} />
            <span>Print / Save PDF</span>
          </button>
        </div>
      </div>

      <div className={styles.sheet}>
        <div className={styles.sheetInner}>
          {/* Organization Header */}
          <div className={styles.orgHeader}>
            <Image
              src="/logo.png"
              alt="HRSJM official crest"
              width={110}
              height={90}
              className={styles.orgLogo}
              unoptimized
            />
            <div className={styles.orgHeaderRight}>
              <h2 className={styles.orgTitleEn}>HUMAN RIGHTS &amp; SOCIAL JUSTICE MISSION</h2>
              <p className={styles.orgTitleHi} lang="hi">
                मानव अधिकार एवं सामाजिक न्याय मिशन
              </p>
              <div className={styles.regdPill}>
                (GOVT. REGD. HRO18201200116) &nbsp; PAN: AAAAH9154M
              </div>
              <p className={styles.officeLine}>
                <strong>Head Office:</strong> Press Enclave Road, Connaught Place, New Delhi - 110001
              </p>
              <p className={styles.officeLine}>
                <strong>Correspondence Address :</strong> Human Rights Office, Chimat Pada, Marol Naka,
                Andheri (East), Mumbai - 400 059.
              </p>
            </div>
          </div>

          {/* Contact Strip */}
          <div className={styles.contactStrip}>
            WEBSITE : https://hrsjm.org/ &nbsp;|&nbsp; E-MAIL ID: enquiry@hrsjm.org &nbsp;|&nbsp; CONTACT NO : 70210 57853
          </div>

          {/* Form Banner */}
          <div className={styles.formBanner}>
            APPLICATION FORM FOR MEMBERSHIP OF{" "}
            <span className={styles.formBannerHighlight}>&ldquo;HRSJM&rdquo;</span>
          </div>

          {/* Main Two-Column Body */}
          <div className={styles.bodyGrid}>
            {/* Left Column: Recipient + Particulars */}
            <div className={styles.leftCol}>
              <div className={styles.toAndPhotoRow}>
                <div className={styles.toAddress}>
                  <strong>To,</strong>
                  <br />
                  <strong>The President,</strong>
                  <br />
                  Human Rights &amp; Social Justice Mission
                  <br />
                  A/5, First Floor, Shankar Naitidu Chawl,
                  <br />
                  Chintal Pada, Marol Naka,
                  <br />
                  Andheri (East), Mumbai - 400 059.
                  <br />
                  Maharashtra - India
                </div>

                <div className={styles.photoBox}>
                  {initialData?.photoPreview ? (
                    <Image
                      src={initialData.photoPreview}
                      alt="Applicant photo"
                      width={100}
                      height={118}
                      className={styles.photoImg}
                      unoptimized
                    />
                  ) : (
                    <>
                      <User size={42} color="#93c5fd" />
                      <span className={styles.photoLabel}>Photo</span>
                    </>
                  )}
                </div>
              </div>

              <div className={styles.enrolRow}>
                <span>
                  <strong>Dear Sir,</strong>
                  <br />
                  Please Enrol me as
                </span>
                <input
                  type="text"
                  className={styles.enrolLine}
                  value={enrolAs}
                  onChange={(e) => setEnrolAs(e.target.value)}
                  aria-label="Please enrol me as"
                />
              </div>

              <div className={styles.particularsHeader}>
                <span className={styles.particularsTitle}>My Particular are as given below :</span>
                <span className={styles.capitalPill}>USE CAPITAL LETTERS</span>
              </div>

              <div className={styles.fieldRow}>
                <label className={styles.fieldLabel} htmlFor="omf-name">Name</label>
                <input
                  id="omf-name"
                  className={styles.fieldInput}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className={styles.fieldRow}>
                <label className={styles.fieldLabel} htmlFor="omf-father">
                  Father&apos;s/Husband&apos;s Name
                </label>
                <input
                  id="omf-father"
                  className={styles.fieldInput}
                  value={fatherOrHusbandName}
                  onChange={(e) => setFatherOrHusbandName(e.target.value)}
                />
              </div>

              <div className={styles.fieldRow}>
                <label className={styles.fieldLabel} htmlFor="omf-surname">Surname</label>
                <input
                  id="omf-surname"
                  className={styles.fieldInput}
                  value={surname}
                  onChange={(e) => setSurname(e.target.value)}
                />
              </div>

              <div className={styles.dobRow}>
                <span className={styles.fieldLabel}>Date of Birth</span>
                <input
                  className={styles.dobBox}
                  placeholder="DD"
                  maxLength={2}
                  value={dobDay}
                  onChange={(e) => setDobDay(e.target.value)}
                  aria-label="Birth day"
                />
                <input
                  className={styles.dobBox}
                  placeholder="MM"
                  maxLength={2}
                  value={dobMonth}
                  onChange={(e) => setDobMonth(e.target.value)}
                  aria-label="Birth month"
                />
                <input
                  className={`${styles.dobBox} ${styles.dobYearBox}`}
                  placeholder="YYYY"
                  maxLength={4}
                  value={dobYear}
                  onChange={(e) => setDobYear(e.target.value)}
                  aria-label="Birth year"
                />
                <label className={styles.fieldLabel} htmlFor="omf-gender">(M/F)</label>
                <input
                  id="omf-gender"
                  className={styles.fieldInput}
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                />
              </div>

              <div className={styles.fieldRow}>
                <label className={styles.fieldLabel} htmlFor="omf-profession">Profession</label>
                <input
                  id="omf-profession"
                  className={styles.fieldInput}
                  value={profession}
                  onChange={(e) => setProfession(e.target.value)}
                />
              </div>

              <div className={styles.fieldRow}>
                <label className={styles.fieldLabel} htmlFor="omf-education">Education</label>
                <input
                  id="omf-education"
                  className={styles.fieldInput}
                  value={education}
                  onChange={(e) => setEducation(e.target.value)}
                />
              </div>

              <div className={styles.fieldRow}>
                <label className={styles.fieldLabel} htmlFor="omf-address">Address H.No.</label>
                <input
                  id="omf-address"
                  className={styles.fieldInput}
                  value={addressHNo}
                  onChange={(e) => setAddressHNo(e.target.value)}
                />
              </div>

              <div className={styles.splitRow}>
                <div className={styles.splitCell}>
                  <label className={styles.fieldLabel} htmlFor="omf-village">Village</label>
                  <input
                    id="omf-village"
                    className={styles.fieldInput}
                    value={village}
                    onChange={(e) => setVillage(e.target.value)}
                  />
                </div>
                <div className={styles.splitCell}>
                  <label className={styles.fieldLabel} htmlFor="omf-po">Post Office</label>
                  <input
                    id="omf-po"
                    className={styles.fieldInput}
                    value={postOffice}
                    onChange={(e) => setPostOffice(e.target.value)}
                  />
                </div>
              </div>

              <div className={styles.splitRow}>
                <div className={styles.splitCell}>
                  <label className={styles.fieldLabel} htmlFor="omf-taluka">Taluka</label>
                  <input
                    id="omf-taluka"
                    className={styles.fieldInput}
                    value={taluka}
                    onChange={(e) => setTaluka(e.target.value)}
                  />
                </div>
                <div className={styles.splitCell}>
                  <label className={styles.fieldLabel} htmlFor="omf-district">District</label>
                  <input
                    id="omf-district"
                    className={styles.fieldInput}
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                  />
                </div>
              </div>

              <div className={styles.splitRow}>
                <div className={styles.splitCell}>
                  <label className={styles.fieldLabel} htmlFor="omf-state">State</label>
                  <input
                    id="omf-state"
                    className={styles.fieldInput}
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                  />
                </div>
                <div className={styles.splitCell}>
                  <label className={styles.fieldLabel} htmlFor="omf-pin">Pin Code</label>
                  <input
                    id="omf-pin"
                    className={styles.fieldInput}
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value)}
                  />
                </div>
              </div>

              <div className={styles.fieldRow}>
                <label className={styles.fieldLabel} htmlFor="omf-police">Nearest Police Station</label>
                <input
                  id="omf-police"
                  className={styles.fieldInput}
                  value={policeStation}
                  onChange={(e) => setPoliceStation(e.target.value)}
                />
              </div>

              <div className={styles.fieldRow}>
                <label className={styles.fieldLabel} htmlFor="omf-mobile">Mobile No.</label>
                <input
                  id="omf-mobile"
                  className={styles.fieldInput}
                  value={mobileNo}
                  onChange={(e) => setMobileNo(e.target.value)}
                />
              </div>

              <div className={styles.fieldRow}>
                <label className={styles.fieldLabel} htmlFor="omf-whatsapp">WhatsApp No.</label>
                <input
                  id="omf-whatsapp"
                  className={styles.fieldInput}
                  value={whatsappNo}
                  onChange={(e) => setWhatsappNo(e.target.value)}
                />
              </div>

              <div className={styles.fieldRow}>
                <label className={styles.fieldLabel} htmlFor="omf-email">E-mail</label>
                <input
                  id="omf-email"
                  className={styles.fieldInput}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className={styles.fieldRow}>
                <label className={styles.fieldLabel} htmlFor="omf-payment">Mode of Payment</label>
                <input
                  id="omf-payment"
                  className={styles.fieldInput}
                  value={modeOfPayment}
                  onChange={(e) => setModeOfPayment(e.target.value)}
                />
              </div>
            </div>

            {/* Right Column: Undertaking */}
            <div className={styles.rightCol}>
              <div className={styles.dateLineRow}>
                <label htmlFor="omf-date">Date:</label>
                <input
                  id="omf-date"
                  type="text"
                  className={styles.dateInput}
                  value={formDate}
                  onChange={(e) => setFormDate(e.target.value)}
                  placeholder="DD / MM / YYYY"
                />
              </div>

              <div className={styles.undertakingPill}>UNDERTAKING TO BE SIGNED BY THE MEMBER</div>

              <div className={styles.undertakingIntro}>
                <strong>Respected Sir,</strong>
                I, the undersigned member, hereby pledge to abide by the rules and regulations of
                HRSJM and declare as follows:
              </div>

              <ol className={styles.undertakingList}>
                {UNDERTAKING_CLAUSES.map((clause, index) => (
                  <li key={index} className={styles.undertakingItem}>
                    <span className={styles.undertakingNum}>
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div className={styles.undertakingText}>{clause}</div>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Pledge Section */}
          <div className={styles.pledgeSection}>
            <div className={styles.pledgePill}>I PLEDGE &amp; AGREE.</div>
            <p className={styles.pledgeText}>
              I hereby solemnly pledge to uphold the Constitution of India and sincerely follow and
              abide by the objectives and ideals of HRSJM, an organisation committed to the
              protection of human rights and the promotion of social justice.
              <br />
              I further declare that I am not associated with any organisation that may jeopardise
              the reputation, credibility or impartial image of Human Rights &amp; Social Justice
              Mission.
            </p>
          </div>

          {/* Bottom Row */}
          <div className={styles.bottomRow}>
            <div className={styles.passportBox}>
              {initialData?.photoPreview ? (
                <Image
                  src={initialData.photoPreview}
                  alt="Passport photo"
                  width={100}
                  height={112}
                  className={styles.photoImg}
                  unoptimized
                />
              ) : (
                <>
                  <User size={40} color="#93c5fd" />
                  <span className={styles.photoLabel}>Passport Photo</span>
                </>
              )}
            </div>

            <div className={styles.noteBox}>
              <div className={styles.noteHeader}>PLEASE NOTE THAT</div>
              <ul className={styles.noteList}>
                {PLEASE_NOTE_ITEMS.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className={styles.signatureBox}>
              <span className={styles.signatureTitle}>APPLICANT SIGNATURE</span>
              <div className={styles.signatureLine} />
            </div>
          </div>
        </div>
        <div className={styles.bottomWave} />
      </div>
    </div>
  );
}
