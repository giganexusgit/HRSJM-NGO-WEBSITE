import { NextResponse } from "next/server";
import {
  saveMembershipRecord,
  type MembershipRecord,
} from "@/lib/membershipStorage";
import { sendMembershipApplicationEmail } from "@/lib/emailService";
import {
  createBackendMembership,
  resolveBackendCategoryId,
  createCashfreeOrder,
  verifyCashfreeOrder,
  extractErrorMessage,
} from "@/lib/backendApi";

export async function POST(request: Request) {
  try {
    const data = await request.json();

    const {
      fullName,
      dob,
      gender,
      phone,
      email,
      priorConviction,
      priorConvictionDetails,
      address1,
      address2,
      city,
      district,
      districtUnit,
      state,
      pincode,
      country,
      policeStation,
      jurisdictionLevel,
      designation,
      idProofName,
      idProofSize,
      idProofUri,
      addressProofName,
      addressProofSize,
      addressProofUri,
      qualificationName,
      qualificationSize,
      qualificationUri,
      photoName,
      photoUri,
      photographName,
      photographSize,
      photographUri,
      signatureName,
      signatureSize,
      signatureUri,
      paymentScreenshotName,
      paymentScreenshotSize,
      paymentScreenshotUri,
      avatarUrl,
      agreePrivacy,
      agreeTerms,
      packageName,
      packageFee,
      packageValidity,
      termsAgreed,
      pledgeAgreed,
      declarationAgreed,
      paymentMode,
      paymentReference,
      orderId,
      password,
    } = data;

    // 1. Personal Information Validation
    if (!fullName || !phone || !email || !dob || !gender) {
      return NextResponse.json(
        {
          success: false,
          error: "Please complete all required Personal Information fields.",
        },
        { status: 400 }
      );
    }

    // Minimum age 18 years check and future date prevention
    const dobDate = new Date(dob);
    const today = new Date();
    if (isNaN(dobDate.getTime()) || dobDate > today) {
      return NextResponse.json(
        {
          success: false,
          error: "Future date of birth is not allowed. Please select a valid date of birth.",
        },
        { status: 400 }
      );
    }

    let age = today.getFullYear() - dobDate.getFullYear();
    const monthDiff = today.getMonth() - dobDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dobDate.getDate())) {
      age--;
    }
    if (age < 18) {
      return NextResponse.json(
        {
          success: false,
          error: "Applicant must be at least 18 years old to apply for membership.",
        },
        { status: 400 }
      );
    }

    if (!address1 || !city || !state || !pincode || !country || !policeStation) {
      return NextResponse.json(
        {
          success: false,
          error: "Please complete all required Address Details fields.",
        },
        { status: 400 }
      );
    }

    // 1a. District-Level Only Jurisdiction & Designation Validation
    const ALLOWED_DISTRICT_DESIGNATIONS = [
      "District President",
      "District Vice President",
      "District General Secretary",
      "District Secretary",
      "District Joint Secretary",
      "District Treasurer",
      "District Executive Member",
      "District Coordinator",
    ];

    if (
      jurisdictionLevel &&
      String(jurisdictionLevel).trim().toLowerCase() !== "district level council"
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Only District Level Council appointments are permitted in this application.",
        },
        { status: 400 }
      );
    }

    if (packageName && /\b(national|state)\b/i.test(String(packageName))) {
      return NextResponse.json(
        {
          success: false,
          error: "National and State-level posts are not permitted in this district-level application.",
        },
        { status: 400 }
      );
    }

    if (
      designation &&
      !ALLOWED_DISTRICT_DESIGNATIONS.some(
        (d) => d.toLowerCase() === String(designation).trim().toLowerCase()
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid designation. Please select an approved district-level post.",
        },
        { status: 400 }
      );
    }

    const resolvedDistrict = String(district || city).trim();
    if (!resolvedDistrict) {
      return NextResponse.json(
        {
          success: false,
          error: "District is required for district-level membership applications.",
        },
        { status: 400 }
      );
    }

    // 1b. Mandatory 4-Document Validation (Presence, Extension, MIME Type, and Size)
    const missingDocuments: string[] = [];
    if (!photographUri || !photographName) {
      missingDocuments.push("Passport Size Photograph");
    }
    if (!signatureUri || !signatureName) {
      missingDocuments.push("Applicant Signature");
    }
    if (!idProofUri || !idProofName) {
      missingDocuments.push("Full Aadhaar Card");
    }
    if (!qualificationUri || !qualificationName) {
      missingDocuments.push("Education Proof");
    }

    if (missingDocuments.length > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `Missing mandatory documents: ${missingDocuments.join(", ")}.`,
        },
        { status: 400 }
      );
    }

    const validateDocPayload = (
      label: string,
      fileName: string,
      uri: string,
      imageOnly: boolean,
      maxBytes: number,
      maxLabel: string
    ): string | null => {
      const extValid = imageOnly
        ? /\.(jpg|jpeg|png)$/i.test(fileName)
        : /\.(jpg|jpeg|png|pdf)$/i.test(fileName);
      if (!extValid) {
        return `${label}: Invalid file extension. Allowed: ${imageOnly ? "JPG, JPEG, PNG" : "JPG, JPEG, PNG, PDF"}.`;
      }

      if (uri.startsWith("data:")) {
        const match = uri.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,(.+)$/);
        if (!match) {
          return `${label}: Invalid encoded document data.`;
        }
        const mime = match[1].toLowerCase();
        const allowedMimes = imageOnly
          ? ["image/jpeg", "image/jpg", "image/png"]
          : ["image/jpeg", "image/jpg", "image/png", "application/pdf"];
        if (!allowedMimes.includes(mime)) {
          return `${label}: Invalid file MIME type (${mime}).`;
        }
        const decodedBytes = Math.floor((match[2].length * 3) / 4);
        if (decodedBytes > maxBytes) {
          return `${label}: File size exceeds maximum limit of ${maxLabel}.`;
        }
      }
      return null;
    };

    const docValidationError =
      validateDocPayload("Passport Size Photograph", photographName, photographUri, true, 2 * 1024 * 1024, "2 MB") ||
      validateDocPayload("Applicant Signature", signatureName, signatureUri, false, 2 * 1024 * 1024, "2 MB") ||
      validateDocPayload("Full Aadhaar Card", idProofName, idProofUri, false, 5 * 1024 * 1024, "5 MB") ||
      validateDocPayload("Education Proof", qualificationName, qualificationUri, false, 5 * 1024 * 1024, "5 MB");

    if (docValidationError) {
      return NextResponse.json(
        {
          success: false,
          error: docValidationError,
        },
        { status: 400 }
      );
    }

    if (!agreePrivacy || !agreeTerms) {
      return NextResponse.json(
        {
          success: false,
          error:
            "You must accept the Privacy Policy and Terms & Conditions before submitting.",
        },
        { status: 400 }
      );
    }

    if (pledgeAgreed !== undefined && !pledgeAgreed) {
      return NextResponse.json(
        {
          success: false,
          error:
            "You must solemnly accept the HRSJM Membership Pledge to proceed.",
        },
        { status: 400 }
      );
    }

    if (declarationAgreed !== undefined && !declarationAgreed) {
      return NextResponse.json(
        {
          success: false,
          error:
            "You must accept the Self-Declaration confirming accuracy of information.",
        },
        { status: 400 }
      );
    }

    // 2. Resolve matching category UUID from live backend
    const categoryId = await resolveBackendCategoryId(
      packageName || "District Unit"
    );

    // 3. Prepare structured documents array compatible with backend & admin portal
    const estimateBytes = (uri?: string, explicitSize?: number): number => {
      if (typeof explicitSize === "number" && explicitSize > 0) return explicitSize;
      if (uri && uri.startsWith("data:") && uri.includes(";base64,")) {
        const base64 = uri.split(";base64,")[1] || "";
        return Math.floor((base64.length * 3) / 4);
      }
      return 0;
    };

    const docSubmittedAt = new Date().toISOString();
    const documents = [
      {
        id: "photograph",
        title: "Passport Size Photograph",
        fileName: photographName,
        fileSize: estimateBytes(photographUri, photographSize),
        type: "PHOTOGRAPH",
        uri: photographUri,
        submittedAt: docSubmittedAt,
      },
      {
        id: "signature",
        title: "Applicant Signature",
        fileName: signatureName,
        fileSize: estimateBytes(signatureUri, signatureSize),
        type: "SIGNATURE",
        uri: signatureUri,
        submittedAt: docSubmittedAt,
      },
      {
        id: "aadhaar-card",
        title: "Full Aadhaar Card",
        fileName: idProofName,
        fileSize: estimateBytes(idProofUri, idProofSize),
        type: "AADHAAR_CARD",
        uri: idProofUri,
        submittedAt: docSubmittedAt,
      },
      {
        id: "qualification",
        title: "Education Proof",
        fileName: qualificationName,
        fileSize: estimateBytes(qualificationUri, qualificationSize),
        type: "QUALIFICATION",
        uri: qualificationUri,
        submittedAt: docSubmittedAt,
      },
    ];

    const personalDetails = {
      full_name: String(fullName).trim(),
      mobile_number: String(phone).trim(),
      email: String(email).trim().toLowerCase(),
      dob,
      gender,
      prior_conviction: priorConviction,
      prior_conviction_details: priorConvictionDetails?.trim() || undefined,
      police_station: String(policeStation).trim(),
      nearby_police_station: String(policeStation).trim(),
      address_line1: String(address1).trim(),
      address_line2: address2 ? String(address2).trim() : undefined,
      city: String(city).trim(),
      district: resolvedDistrict,
      district_unit: districtUnit ? String(districtUnit).trim() : undefined,
      state: String(state).trim(),
      pincode: String(pincode).trim(),
      country: String(country || "India").trim(),
      jurisdiction_level: "District Level Council",
      designation: designation ? String(designation).trim() : "District Executive Member",
      avatar: avatarUrl || photoUri || undefined,
      avatar_url: avatarUrl || photoUri || undefined,
    };

    const isOnlinePayment = paymentMode !== "UPI / Bank Transfer" && paymentMode !== "upi_bank";
    let verifiedPaymentInfo: any = null;

    if (isOnlinePayment) {
      if (!orderId) {
        return NextResponse.json(
          {
            success: false,
            error: "Payment order ID is required to verify transaction before submission.",
          },
          { status: 400 }
        );
      }

      // 4. Verify payment with Cashfree via Central Backend
      let verifyRes: any = null;
      try {
        verifyRes = await verifyCashfreeOrder(orderId);
      } catch (err: any) {
        const errMsg = extractErrorMessage(err, "Failed to communicate with payment gateway verification.");
        return NextResponse.json(
          {
            success: false,
            error: errMsg,
          },
          { status: 400 }
        );
      }

      if (verifyRes?.status !== "SUCCESS") {
        const failureReason =
          (typeof verifyRes?.latest_message === "string" && verifyRes.latest_message) ||
          (typeof verifyRes?.message === "string" && verifyRes.message) ||
          (verifyRes?.latest_status ? `Gateway reported status: ${verifyRes.latest_status}` : "Payment not confirmed or pending");
        return NextResponse.json(
          {
            success: false,
            error: `Payment is not confirmed: ${failureReason}. The application has not been submitted.`,
            paymentStatus: verifyRes?.latest_status || verifyRes?.status || "PENDING",
          },
          { status: 400 }
        );
      }

      verifiedPaymentInfo = verifyRes;
    }

    const applicationData = {
      personal_details: personalDetails,
      full_name: String(fullName).trim(),
      mobile_number: String(phone).trim(),
      email: String(email).trim().toLowerCase(),
      police_station: String(policeStation).trim(),
      address_line1: String(address1).trim(),
      address_line2: address2 ? String(address2).trim() : undefined,
      city: String(city).trim(),
      district: resolvedDistrict,
      district_unit: districtUnit ? String(districtUnit).trim() : undefined,
      state: String(state).trim(),
      pincode: String(pincode).trim(),
      country: String(country || "India").trim(),
      jurisdiction_level: "District Level Council",
      designation: designation ? String(designation).trim() : "District Executive Member",
      application_flow: "district_only",
      avatar: avatarUrl || photoUri || undefined,
      avatar_url: avatarUrl || photoUri || undefined,
      avatarUrl: avatarUrl || photoUri || undefined,
      documents,
      package_name: packageName || "District Unit",
      package_fee: packageFee || "₹3,000",
      package_validity: packageValidity || "1 Year",
      terms_agreed: Boolean(termsAgreed || agreeTerms),
      pledge_agreed: Boolean(pledgeAgreed),
      declaration_agreed: Boolean(declarationAgreed),
      payment_mode: isOnlinePayment ? "Online Gateway (Cashfree Confirmed)" : "UPI / Bank Transfer",
      payment_reference: isOnlinePayment ? orderId : paymentReference?.trim() || undefined,
      payment_order_id: orderId || undefined,
      gateway_payment_id: verifiedPaymentInfo?.payment?.gateway_payment_id || undefined,
      payment_verified: isOnlinePayment ? true : false,
      submitted_via: "HRSJM-NGO-WEBSITE",
    };

    // 5. Submit to live NestJS Central API (Status will be PENDING / Applied)
    let backendMembership: any = null;
    let applicationRef = `HRSJM-${new Date().getFullYear()}-${Math.floor(
      100000 + Math.random() * 900000
    )}`;

    try {
      backendMembership = await createBackendMembership({
        categoryId,
        fullName: String(fullName).trim(),
        mobile: String(phone).trim(),
        email: String(email).trim().toLowerCase(),
        password: password ? String(password).trim() : undefined,
        policeStation: String(policeStation).trim(),
        personalDetails,
        applicationData,
      });

      if (backendMembership?.membership_number) {
        applicationRef = backendMembership.membership_number;
      } else if (backendMembership?.id) {
        applicationRef = `HRSJM-APP-${backendMembership.id.slice(0, 8).toUpperCase()}`;
      }
    } catch (apiErr: any) {
      console.warn("Backend API returned error during application:", apiErr.message);
      // If error is duplicate email or specific validation, pass it to user
      if (
        apiErr.message.includes("already registered") ||
        apiErr.message.includes("already has an active") ||
        apiErr.message.includes("EMAIL_TAKEN")
      ) {
        return NextResponse.json(
          {
            success: false,
            error: apiErr.message,
          },
          { status: 409 }
        );
      }
      // If this was an offline/manual payment attempt that failed backend submission, return error
      if (!isOnlinePayment) {
        return NextResponse.json(
          {
            success: false,
            error: apiErr.message || "Unable to save application to database. Please contact support.",
          },
          { status: 500 }
        );
      }
      console.warn(
        "Central backend API sync error for verified paid application. Continuing with local backup storage and receipt generation:",
        apiErr.message
      );
    }

    const submittedAt = new Date().toISOString();

    const record: MembershipRecord = {
      applicationRef,
      submittedAt,
      fullName: String(fullName).trim(),
      dob,
      gender,
      phone: String(phone).trim(),
      email: String(email).trim().toLowerCase(),
      priorConviction,
      priorConvictionDetails: priorConvictionDetails?.trim() || undefined,
      address1: String(address1).trim(),
      address2: address2 ? String(address2).trim() : undefined,
      city: String(city).trim(),
      state,
      pincode: String(pincode).trim(),
      country: String(country || "India").trim(),
      idProofName,
      addressProofName,
      photoName,
      packageName: packageName || "District Unit",
      packageFee: packageFee || "₹3,000",
      packageValidity: packageValidity || "1 Year",
      termsAgreed: Boolean(termsAgreed || agreeTerms),
      pledgeAgreed: Boolean(pledgeAgreed),
      declarationAgreed: Boolean(declarationAgreed),
      paymentMode: isOnlinePayment ? "Online Gateway (Cashfree Confirmed)" : (paymentMode || "Pending / Offline Verification"),
      paymentReference: isOnlinePayment ? orderId : (paymentReference?.trim() || undefined),
      status: "pending_review",
    };

    // 6. Save backup local copy for redundancy
    await saveMembershipRecord(record).catch(() => {});

    // 7. Send confirmation email
    const emailResult = await sendMembershipApplicationEmail(record).catch(() => ({
      status: "fallback",
    }));

    return NextResponse.json({
      success: true,
      applicationRef,
      message: "Membership application registered successfully with HRSJM backend.",
      submittedAt,
      applicantName: record.fullName,
      packageName: record.packageName,
      packageFee: record.packageFee,
      emailStatus: emailResult.status,
      orderId: orderId || undefined,
      backendId: backendMembership?.id,
    });
  } catch (error: any) {
    console.error("Membership application error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error?.message || "Unable to process application at this time. Please retry.",
      },
      { status: 500 }
    );
  }
}
