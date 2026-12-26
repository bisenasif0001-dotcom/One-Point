"use strict";

const products = [];

const services = [
  {
    "slug": "new-pan",
    "name": "New PAN",
    "category": "Identity Cards",
    "price": 220,
    "taxRate": 0,
    "duration": "2-3 days",
    "requiredDocs": [
      "Aadhaar Card (Identity & Address proof)",
      "DOB Proof (Birth Cert / 10th Marksheet / Passport)",
      "Passport-size photo (2 copies)",
      "Signature / Thumb impression on white paper",
      "Aadhaar-linked Mobile number"
    ],
    "subCategory": "PAN Card",
    "active": true
  },
  {
    "slug": "pan-correction",
    "name": "PAN Correction",
    "category": "Identity Cards",
    "price": 250,
    "taxRate": 0,
    "duration": "2-3 days",
    "requiredDocs": [
      "Existing PAN Card copy / Allotment letter",
      "Aadhaar Card (Identity & Address proof)",
      "Proof of Correction (Gazette / Marriage cert / DOB cert)",
      "Updated Passport-size photo",
      "Signature on white paper"
    ],
    "subCategory": "PAN Card",
    "active": true
  },
  {
    "slug": "pan-aadhaar-link",
    "name": "PAN–Aadhaar Linking & Status Support",
    "category": "Identity Cards",
    "price": 100,
    "taxRate": 0,
    "duration": "1-2 days",
    "requiredDocs": [
      "PAN Card Number",
      "Aadhaar Card Number",
      "Aadhaar-linked Active Mobile Number (OTP)",
      "Penalty Fee Challan Receipt (if applicable)"
    ],
    "subCategory": "PAN Card",
    "active": true
  },
  {
    "slug": "duplicate-pan-surrender",
    "name": "Duplicate PAN Surrender Guidance",
    "category": "Identity Cards",
    "price": 250,
    "taxRate": 0,
    "duration": "3-5 days",
    "requiredDocs": [
      "Active PAN details (to retain)",
      "Duplicate PAN number(s) (to surrender)",
      "Aadhaar Card (Identity proof)",
      "Surrender Reason & Declaration Affidavit"
    ],
    "subCategory": "PAN Card",
    "active": true
  },
  {
    "slug": "e-pan-download",
    "name": "E-PAN Download",
    "category": "Identity Cards",
    "price": 150,
    "taxRate": 0,
    "duration": "Same day",
    "requiredDocs": [
      "Existing PAN Number / Ack receipt",
      "Aadhaar Card number",
      "Aadhaar-linked mobile number (Active for OTP)"
    ],
    "subCategory": "PAN Card",
    "active": true
  },
  {
    "slug": "card-reprint",
    "name": "Card Reprint",
    "category": "Identity Cards",
    "price": 100,
    "taxRate": 0,
    "duration": "5-7 days",
    "requiredDocs": [
      "Existing PAN Number / PAN Card copy",
      "Aadhaar Card",
      "Aadhaar-linked active mobile number",
      "Delivery address details"
    ],
    "subCategory": "Family & UDID",
    "active": true
  },
  {
    "slug": "pan-status-check",
    "name": "PAN Application Status Check",
    "category": "Identity Cards",
    "price": 0,
    "taxRate": 0,
    "duration": "Instant",
    "requiredDocs": [
      "15-Digit Acknowledgment Number / Coupon ID",
      "Applicant Date of Birth",
      "Applicant Full Name & Mobile Number"
    ],
    "subCategory": "PAN Card",
    "active": true
  },
  {
    "slug": "aadhaar-new-enrolment-appointment",
    "name": "New Aadhaar Enrolment Appointment",
    "category": "Identity Cards",
    "price": 149,
    "taxRate": 0,
    "duration": "Same day booking",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Aadhaar Services",
    "active": true
  },
  {
    "slug": "aadhaar-update-appointment",
    "name": "Aadhaar Update Appointment",
    "category": "Identity Cards",
    "price": 149,
    "taxRate": 0,
    "duration": "Same day booking",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Aadhaar Services",
    "active": true
  },
  {
    "slug": "aadhaar-child-baal-appointment",
    "name": "Child / Baal Aadhaar Appointment",
    "category": "Identity Cards",
    "price": 149,
    "taxRate": 0,
    "duration": "Same day booking",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Aadhaar Services",
    "active": true
  },
  {
    "slug": "tenant-police-verification",
    "name": "Tenant Police Verification Assistance",
    "category": "Police & Legal",
    "price": 199,
    "taxRate": 0,
    "duration": "Operator review required",
    "requiredDocs": [
      "Tenant / Worker Aadhaar Card",
      "Recent Passport Size Color Photo",
      "Native Permanent Address Proof",
      "Active Mobile Number for Verification",
      "Landlord / Property Owner Aadhaar Card",
      "Property address details"
    ],
    "subCategory": "Police Verification",
    "active": true
  },
  {
    "slug": "domestic-staff-police-verification",
    "name": "Domestic Staff Police Verification Support",
    "category": "Police & Legal",
    "price": 199,
    "taxRate": 0,
    "duration": "Operator review required",
    "requiredDocs": [
      "Tenant / Worker Aadhaar Card",
      "Recent Passport Size Color Photo",
      "Native Permanent Address Proof",
      "Active Mobile Number for Verification",
      "Property address details"
    ],
    "subCategory": "Police Verification",
    "active": true
  },
  {
    "slug": "cyber-fraud-complaint-filing",
    "name": "Cyber Fraud Complaint Filing Assistance",
    "category": "Police & Legal",
    "price": 199,
    "taxRate": 0,
    "duration": "Operator review required",
    "requiredDocs": [
      "Bank Statement / UPI Transaction Screenshot",
      "Scammer Mobile / WhatsApp Chat Screenshot",
      "Complainant Aadhaar Card / ID Proof"
    ],
    "subCategory": "FIR, Cyber & Grievance",
    "active": true
  },
  {
    "slug": "lost-document-report-ldr",
    "name": "Lost Document Report Ldr",
    "category": "Police & Legal",
    "price": 100,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "FIR, Cyber & Grievance",
    "active": true
  },
  {
    "slug": "online-fir-police-complaint",
    "name": "Online Fir Police Complaint",
    "category": "Police & Legal",
    "price": 150,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "FIR, Cyber & Grievance",
    "active": true
  },
  {
    "slug": "government-grievance-cpgrams",
    "name": "Government Grievance Cpgrams",
    "category": "Police & Legal",
    "price": 150,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "FIR, Cyber & Grievance",
    "active": true
  },
  {
    "slug": "passport-details-correction-updates",
    "name": "Passport Details Correction & Updates",
    "category": "Passport & PCC",
    "price": 350,
    "taxRate": 0,
    "duration": "15-30 days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Police Clearance (PCC)",
    "active": true
  },
  {
    "slug": "old-age-pension-application-assistance",
    "name": "Old Age Pension Application Assistance",
    "category": "Ration & Welfare",
    "price": 149,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Ration Card",
    "active": true
  },
  {
    "slug": "widow-pension-application-support",
    "name": "Widow Pension Application Support",
    "category": "Ration & Welfare",
    "price": 149,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Ration Card",
    "active": true
  },
  {
    "slug": "disability-pension-application-assistance",
    "name": "Disability Pension Application Assistance",
    "category": "Ration & Welfare",
    "price": 149,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Ration Card",
    "active": true
  },
  {
    "slug": "atal-pension-yojana-enrollment-support",
    "name": "Atal Pension Yojana Enrollment Support",
    "category": "Ration & Welfare",
    "price": 99,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Ration Card",
    "active": true
  },
  {
    "slug": "family-id-registration-update-assistance",
    "name": "Family Id Registration Update Assistance",
    "category": "Identity Cards",
    "price": 149,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Family & UDID",
    "active": true
  },
  {
    "slug": "digital-life-certificate-jeevan-pramaan-assistance",
    "name": "Digital Life Certificate Jeevan Pramaan Assistance",
    "category": "Ration & Welfare",
    "price": 99,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Ration Card",
    "active": true
  },
  {
    "slug": "e-shram-card-registration-assistance",
    "name": "E Shram Card Registration Assistance",
    "category": "Ration & Welfare",
    "price": 99,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Ration Card",
    "active": true
  },
  {
    "slug": "e-shram-card-update-download-support",
    "name": "E Shram Card Update Download Support",
    "category": "Ration & Welfare",
    "price": 49,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Ration Card",
    "active": true
  },
  {
    "slug": "pension-status-dbt-aadhaar-seeding-check",
    "name": "Pension Status Dbt Aadhaar Seeding Check",
    "category": "Ration & Welfare",
    "price": 49,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Pension, Farmer & CSC",
    "active": true
  },
  {
    "slug": "ration-card-member-addition-support",
    "name": "Ration Card Member Addition Support",
    "category": "Ration & Welfare",
    "price": 199,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Ration Card",
    "active": true
  },
  {
    "slug": "ration-card-member-deletion-support",
    "name": "Ration Card Member Deletion Support",
    "category": "Ration & Welfare",
    "price": 199,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Ration Card",
    "active": true
  },
  {
    "slug": "ration-card-name-details-correction",
    "name": "Ration Card Name Details Correction",
    "category": "Ration & Welfare",
    "price": 199,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Ration Card",
    "active": true
  },
  {
    "slug": "ration-card-address-ration-shop-transfer-assistance",
    "name": "Ration Card Address Ration Shop Transfer Assistance",
    "category": "Ration & Welfare",
    "price": 199,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Ration Card",
    "active": true
  },
  {
    "slug": "duplicate-ration-card-download-assistance",
    "name": "Duplicate Ration Card Download Assistance",
    "category": "Ration & Welfare",
    "price": 99,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Ration Card",
    "active": true
  },
  {
    "slug": "ration-card-application-status-check",
    "name": "Ration Card Application Status Check",
    "category": "Ration & Welfare",
    "price": 49,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Ration Card",
    "active": true
  },
  {
    "slug": "ration-card-eligibility-beneficiary-list-search",
    "name": "Ration Card Eligibility Beneficiary List Search",
    "category": "Ration & Welfare",
    "price": 49,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Ration Card",
    "active": true
  },
  {
    "slug": "aadhaar-seeding-in-ration-card-assistance",
    "name": "Aadhaar Seeding In Ration Card Assistance",
    "category": "Ration & Welfare",
    "price": 99,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Ration Card",
    "active": true
  },
  {
    "slug": "income-certificate",
    "name": "Income Certificate",
    "category": "Govt Certificates",
    "price": 149,
    "taxRate": 0,
    "duration": "7-10 days",
    "requiredDocs": [
      "Aadhaar card",
      "Income proof",
      "Address proof"
    ],
    "subCategory": "Revenue & Quota Certificates",
    "active": true
  },
  {
    "slug": "domicile-certificate",
    "name": "Domicile Certificate",
    "category": "Govt Certificates",
    "price": 149,
    "taxRate": 0,
    "duration": "7-10 days",
    "requiredDocs": [
      "Aadhaar card",
      "Address proof",
      "Photo"
    ],
    "subCategory": "Revenue & Quota Certificates",
    "active": true
  },
  {
    "slug": "caste-certificate",
    "name": "Caste Certificate",
    "category": "Govt Certificates",
    "price": 149,
    "taxRate": 0,
    "duration": "7-15 days",
    "requiredDocs": [
      "Aadhaar card",
      "Caste proof",
      "Address proof"
    ],
    "subCategory": "Revenue & Quota Certificates",
    "active": true
  },
  {
    "slug": "ncl-certificate",
    "name": "Ncl Certificate",
    "category": "Govt Certificates",
    "price": 149,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Revenue & Quota Certificates",
    "active": true
  },
  {
    "slug": "ews-certificate",
    "name": "Ews Certificate",
    "category": "Govt Certificates",
    "price": 149,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Revenue & Quota Certificates",
    "active": true
  },
  {
    "slug": "birth-certificate",
    "name": "Birth Certificate Registration",
    "category": "Govt Certificates",
    "price": 149,
    "taxRate": 0,
    "duration": "7-15 days",
    "requiredDocs": [
      "Hospital record",
      "Parent ID proof",
      "Address proof"
    ],
    "subCategory": "Birth, Death & Marriage",
    "popular": true,
    "active": true
  },
  {
    "slug": "delayed-birth-certificate",
    "name": "Delayed Birth Certificate",
    "category": "Govt Certificates",
    "price": 199,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Birth, Death & Marriage",
    "active": true
  },
  {
    "slug": "birth-certificate-correction",
    "name": "Birth Certificate Correction",
    "category": "Govt Certificates",
    "price": 149,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Identity proof",
      "Mobile number"
    ],
    "subCategory": "Birth, Death & Marriage",
    "active": true
  },
  {
    "slug": "death-certificate",
    "name": "Death Certificate",
    "category": "Govt Certificates",
    "price": 149,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Birth, Death & Marriage",
    "active": true
  },
  {
    "slug": "delayed-death-certificate",
    "name": "Delayed Death Certificate",
    "category": "Govt Certificates",
    "price": 199,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Birth, Death & Marriage",
    "active": true
  },
  {
    "slug": "death-certificate-correction",
    "name": "Death Certificate Correction",
    "category": "Govt Certificates",
    "price": 149,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Birth, Death & Marriage",
    "active": true
  },
  {
    "slug": "marriage-registration",
    "name": "Marriage Registration",
    "category": "Govt Certificates",
    "price": 249,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Birth, Death & Marriage",
    "active": true
  },
  {
    "slug": "character-certificate",
    "name": "Character Certificate",
    "category": "Govt Certificates",
    "price": 149,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Revenue & Quota Certificates",
    "active": true
  },
  {
    "slug": "unemployment-certificate",
    "name": "Unemployment Certificate",
    "category": "Govt Certificates",
    "price": 149,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Revenue & Quota Certificates",
    "active": true
  },
  {
    "slug": "udid-card",
    "name": "Udid Card",
    "category": "Identity Cards",
    "price": 149,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Family & UDID",
    "active": true
  },
  {
    "slug": "surviving-member-certificate",
    "name": "Surviving Member Certificate",
    "category": "Govt Certificates",
    "price": 199,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Birth, Death & Marriage",
    "active": true
  },
  {
    "slug": "legal-heir-certificate",
    "name": "Legal Heir Certificate",
    "category": "Govt Certificates",
    "price": 249,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Birth, Death & Marriage",
    "active": true
  },
  {
    "slug": "certificate-correction-resubmission",
    "name": "Certificate Correction Resubmission",
    "category": "Govt Certificates",
    "price": 149,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Revenue & Quota Certificates",
    "active": true
  },
  {
    "slug": "learners-licence-online-application-support",
    "name": "Learners Licence Online Application Support",
    "category": "Driving & RTO",
    "price": 499,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Driving Licence",
    "active": true
  },
  {
    "slug": "driving-licence-application-slot-assistance",
    "name": "Driving Licence Application Slot Assistance",
    "category": "Driving & RTO",
    "price": 549,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Driving Licence",
    "active": true
  },
  {
    "slug": "driving-licence-renewal-support",
    "name": "Driving Licence Renewal Support",
    "category": "Driving & RTO",
    "price": 499,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Driving Licence",
    "active": true
  },
  {
    "slug": "duplicate-driving-licence-application-assistance",
    "name": "Duplicate Driving Licence Application Assistance",
    "category": "Driving & RTO",
    "price": 499,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Driving Licence",
    "active": true
  },
  {
    "slug": "driving-licence-address-update-facilitation",
    "name": "Driving Licence Address Update Facilitation",
    "category": "Driving & RTO",
    "price": 449,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Driving Licence",
    "active": true
  },
  {
    "slug": "driving-licence-name-dob-correction",
    "name": "Driving Licence Name Dob Correction",
    "category": "Driving & RTO",
    "price": 449,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Driving Licence",
    "active": true
  },
  {
    "slug": "addition-of-vehicle-class-in-driving-licence",
    "name": "Addition Of Vehicle Class In Driving Licence",
    "category": "Driving & RTO",
    "price": 549,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Driving Licence",
    "active": true
  },
  {
    "slug": "international-driving-permit-assistance",
    "name": "International Driving Permit Assistance",
    "category": "Driving & RTO",
    "price": 1249,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Driving Licence",
    "active": true
  },
  {
    "slug": "driving-licence-extract-assistance",
    "name": "Driving Licence Extract Assistance",
    "category": "Driving & RTO",
    "price": 349,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Driving Licence",
    "active": true
  },
  {
    "slug": "rc-download-vehicle-details-assistance",
    "name": "Rc Download Vehicle Details Assistance",
    "category": "Driving & RTO",
    "price": 199,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Driving Licence",
    "active": true
  },
  {
    "slug": "rc-transfer-assistance",
    "name": "Rc Transfer Assistance",
    "category": "Driving & RTO",
    "price": 549,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Driving Licence",
    "active": true
  },
  {
    "slug": "rc-address-update-facilitation",
    "name": "Rc Address Update Facilitation",
    "category": "Driving & RTO",
    "price": 449,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Driving Licence",
    "active": true
  },
  {
    "slug": "duplicate-rc-application-assistance",
    "name": "Duplicate Rc Application Assistance",
    "category": "Driving & RTO",
    "price": 499,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Driving Licence",
    "active": true
  },
  {
    "slug": "vehicle-hypothecation-termination-support",
    "name": "Vehicle Hypothecation Termination Support",
    "category": "Driving & RTO",
    "price": 449,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Driving Licence",
    "active": true
  },
  {
    "slug": "inter-state-vehicle-noc-assistance",
    "name": "Inter State Vehicle Noc Assistance",
    "category": "Driving & RTO",
    "price": 549,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Driving Licence",
    "active": true
  },
  {
    "slug": "vehicle-fitness-certificate-permit-assistance",
    "name": "Vehicle Fitness Certificate Permit Assistance",
    "category": "Driving & RTO",
    "price": 699,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Driving Licence",
    "active": true
  },
  {
    "slug": "hsrp-number-plate-booking-assistance",
    "name": "Hsrp Number Plate Booking Assistance",
    "category": "Driving & RTO",
    "price": 549,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Driving Licence",
    "active": true
  },
  {
    "slug": "traffic-e-challan-payment-assistance",
    "name": "Traffic E Challan Payment Assistance",
    "category": "Driving & RTO",
    "price": 199,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Driving Licence",
    "active": true
  },
  {
    "slug": "aadhaar-voter-id-linking-form-6b",
    "name": "Aadhaar Voter Id Linking Form 6b",
    "category": "Identity Cards",
    "price": 80,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Aadhaar Services",
    "active": true
  },
  {
    "slug": "banking",
    "name": "Banking",
    "category": "Ration & Welfare",
    "price": 30,
    "taxRate": 0,
    "duration": "Same day",
    "requiredDocs": [
      "Aadhaar",
      "Bank details",
      "Mobile number"
    ],
    "subCategory": "Ration Card",
    "active": true
  },
  {
    "slug": "insurance",
    "name": "Insurance",
    "category": "Ration & Welfare",
    "price": 50,
    "taxRate": 0,
    "duration": "1-3 days",
    "requiredDocs": [
      "Aadhaar",
      "Nominee details",
      "Mobile number"
    ],
    "subCategory": "Ration Card",
    "active": true
  },
  {
    "slug": "jan-seva",
    "name": "Jan Seva",
    "category": "Ration & Welfare",
    "price": 30,
    "taxRate": 0,
    "duration": "Same day",
    "requiredDocs": [
      "Identity proof",
      "Service details"
    ],
    "subCategory": "Ration Card",
    "active": true
  },
  {
    "slug": "pension",
    "name": "State Pension & Welfare Scheme",
    "category": "Ration & Welfare",
    "price": 100,
    "taxRate": 0,
    "duration": "7-15 days",
    "requiredDocs": [
      "Aadhaar",
      "Bank details",
      "Age/income proof"
    ],
    "subCategory": "Pension, Farmer & CSC",
    "active": true
  },
  {
    "slug": "pm-kisan",
    "name": "PM Kisan",
    "category": "Ration & Welfare",
    "price": 50,
    "taxRate": 0,
    "duration": "Same day",
    "requiredDocs": [
      "Aadhaar",
      "Land details",
      "Bank details"
    ],
    "subCategory": "Ration Card",
    "active": true
  },
  {
    "slug": "ayushman-card",
    "name": "Ayushman Card",
    "category": "Ration & Welfare",
    "price": 50,
    "taxRate": 0,
    "duration": "Same day",
    "requiredDocs": [
      "Aadhaar card",
      "Ration card or family ID",
      "Mobile number"
    ],
    "subCategory": "Ration Card",
    "popular": true,
    "active": true
  },
  {
    "slug": "passport-assistance",
    "name": "Fresh Passport Application",
    "category": "Passport & PCC",
    "price": 350,
    "taxRate": 0,
    "duration": "2-4 weeks",
    "requiredDocs": [
      "Proof of Present Address (Aadhaar / Utility Bill / Bank Passbook)",
      "Proof of Date of Birth (Birth Cert / 10th Marksheet / PAN Card)",
      "Non-ECR Category Proof (Class 10th Certificate)",
      "Identity Proof (Aadhaar / Voter ID / Driving License)"
    ],
    "subCategory": "Passport Services",
    "popular": true,
    "featured": true,
    "active": true
  },
  {
    "slug": "police-verification",
    "name": "Police Verification Assistance",
    "category": "Police & Legal",
    "price": 199,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Identity proof",
      "Mobile number"
    ],
    "subCategory": "Police Verification",
    "popular": true,
    "active": true
  },
  {
    "slug": "voter-id",
    "name": "New Voter ID Card (Form 6)",
    "category": "Identity Cards",
    "price": 200,
    "taxRate": 0,
    "duration": "15-30 days",
    "requiredDocs": [
      "Aadhaar Card (Identity & Age proof)",
      "DOB Proof (Birth Cert / 10th Marksheet)",
      "Address Proof (Aadhaar / Utility Bill)",
      "Passport Size Photo"
    ],
    "subCategory": "Voter ID & Election",
    "popular": true,
    "active": true
  },
  {
    "slug": "company-registration",
    "name": "Private Limited Company Registration",
    "category": "Business, Tax & GST",
    "price": 1999,
    "taxRate": 0,
    "duration": "10-15 days",
    "requiredDocs": [
      "Director KYC",
      "Address proof",
      "Business details"
    ],
    "subCategory": "Company & MSME Setup",
    "popular": true,
    "active": true
  },
  {
    "slug": "digital-signature",
    "name": "Digital Signature (DSC Class 3)",
    "category": "Business, Tax & GST",
    "price": 999,
    "taxRate": 0,
    "duration": "2-3 days",
    "requiredDocs": [
      "PAN",
      "Aadhaar",
      "Photo",
      "Email and mobile"
    ],
    "subCategory": "Trademark & DSC",
    "active": true
  },
  {
    "slug": "fssai",
    "name": "FSSAI Basic Food License",
    "category": "Business, Tax & GST",
    "price": 499,
    "taxRate": 0,
    "duration": "7-15 days",
    "requiredDocs": [
      "Owner KYC",
      "Business address",
      "Food business details"
    ],
    "subCategory": "FSSAI, Shop & IEC Licenses",
    "popular": true,
    "active": true
  },
  {
    "slug": "gst-registration",
    "name": "GST Registration",
    "category": "Business, Tax & GST",
    "price": 499,
    "taxRate": 0,
    "duration": "3-7 days",
    "requiredDocs": [
      "PAN",
      "Aadhaar",
      "Business address proof",
      "Bank details"
    ],
    "subCategory": "GST & Income Tax",
    "popular": true,
    "featured": true,
    "active": true
  },
  {
    "slug": "iec-code",
    "name": "Import Export Code (IEC)",
    "category": "Business, Tax & GST",
    "price": 499,
    "taxRate": 0,
    "duration": "5-7 days",
    "requiredDocs": [
      "PAN",
      "Aadhaar",
      "Bank details",
      "Business proof"
    ],
    "subCategory": "FSSAI, Shop & IEC Licenses",
    "active": true
  },
  {
    "slug": "msme-registration",
    "name": "MSME Registration",
    "category": "Business, Tax & GST",
    "price": 299,
    "taxRate": 0,
    "duration": "Same day",
    "requiredDocs": [
      "Aadhaar",
      "PAN",
      "Business details",
      "Bank details"
    ],
    "subCategory": "GST & Income Tax",
    "active": true
  },
  {
    "slug": "shop-license",
    "name": "Shop & Establishment License",
    "category": "Business, Tax & GST",
    "price": 499,
    "taxRate": 0,
    "duration": "3-5 days",
    "requiredDocs": [
      "Owner KYC",
      "Shop address proof",
      "Photo"
    ],
    "subCategory": "FSSAI, Shop & IEC Licenses",
    "active": true
  },
  {
    "slug": "trademark",
    "name": "Trademark Registration",
    "category": "Business, Tax & GST",
    "price": 999,
    "taxRate": 0,
    "duration": "30-90 days",
    "requiredDocs": [
      "Logo/brand name",
      "Applicant KYC",
      "Business proof"
    ],
    "subCategory": "Trademark & DSC",
    "popular": true,
    "active": true
  },
  {
    "slug": "ration-card",
    "name": "New Ration Card Application",
    "category": "Ration & Welfare",
    "price": 200,
    "taxRate": 0,
    "duration": "Same day",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Ration Card",
    "popular": true,
    "active": true
  },
  {
    "slug": "transport-rto-facilitation",
    "name": "Transport Rto Facilitation",
    "category": "Driving & RTO",
    "price": 499,
    "taxRate": 0,
    "duration": "Same day",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Driving Licence",
    "active": true
  },
  {
    "slug": "driving-license",
    "name": "Driving License",
    "category": "Driving & RTO",
    "price": 1100,
    "taxRate": 0,
    "duration": "Same day",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Driving Licence",
    "active": true
  },
  {
    "slug": "income-tax",
    "name": "Income Tax Notice & Consultancy",
    "category": "Business, Tax & GST",
    "price": 699,
    "taxRate": 0,
    "duration": "Same day",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "GST & Income Tax",
    "active": true
  },
  {
    "slug": "state-certificates",
    "name": "State Certificates",
    "category": "Govt Certificates",
    "price": 200,
    "taxRate": 0,
    "duration": "Same day",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Birth, Death & Marriage",
    "active": true
  },
  {
    "slug": "aadhaar-appointment-assistance",
    "name": "Aadhaar Appointment Assistance",
    "category": "Identity Cards",
    "price": 149,
    "taxRate": 0,
    "duration": "Same day booking",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Aadhaar Services",
    "active": true
  },
  {
    "slug": "citizen-security-cybercrime-police-help",
    "name": "Citizen Security, Cybercrime & Police Help",
    "category": "Police & Legal",
    "price": 199,
    "taxRate": 0,
    "duration": "Same day",
    "requiredDocs": [
      "Aadhaar card",
      "Address proof",
      "Photo"
    ],
    "subCategory": "FIR, Cyber & Grievance",
    "active": true
  },
  {
    "slug": "business-registration",
    "name": "Proprietorship & Firm Registration",
    "category": "Business, Tax & GST",
    "price": 1400,
    "taxRate": 0,
    "duration": "Same day",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Company & MSME Setup",
    "active": true
  },
  {
    "slug": "legal-drafting",
    "name": "Legal Drafting",
    "category": "Police & Legal",
    "price": 499,
    "taxRate": 0,
    "duration": "Same day",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Legal & Court Drafting",
    "active": true
  },
  {
    "slug": "ayushman-card-check",
    "name": "Ayushman Card Check",
    "category": "Ration & Welfare",
    "price": 49,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Identity proof",
      "Mobile number"
    ],
    "subCategory": "Ration Card",
    "active": true
  },
  {
    "slug": "ayushman-reprint",
    "name": "Ayushman Reprint",
    "category": "Ration & Welfare",
    "price": 29,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Identity proof",
      "Mobile number"
    ],
    "subCategory": "Ration Card",
    "active": true
  },
  {
    "slug": "birth-certificate-duplicate",
    "name": "Duplicate Birth Certificate",
    "category": "Govt Certificates",
    "price": 79,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Identity proof",
      "Mobile number"
    ],
    "subCategory": "Birth, Death & Marriage",
    "active": true
  },
  {
    "slug": "caste-renewal",
    "name": "Caste Renewal",
    "category": "Govt Certificates",
    "price": 49,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Identity proof",
      "Mobile number"
    ],
    "subCategory": "Revenue & Quota Certificates",
    "active": true
  },
  {
    "slug": "llp-registration",
    "name": "LLP Registration",
    "category": "Business, Tax & GST",
    "price": 1499,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Identity proof",
      "Mobile number"
    ],
    "subCategory": "GST & Income Tax",
    "active": true
  },
  {
    "slug": "opc-registration",
    "name": "OPC Registration",
    "category": "Business, Tax & GST",
    "price": 1999,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Identity proof",
      "Mobile number"
    ],
    "subCategory": "GST & Income Tax",
    "active": true
  },
  {
    "slug": "dsc-class-3",
    "name": "DSC Class 3",
    "category": "Business, Tax & GST",
    "price": 1499,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Identity proof",
      "Mobile number"
    ],
    "subCategory": "GST & Income Tax",
    "active": true
  },
  {
    "slug": "dsc-renewal",
    "name": "DSC Renewal",
    "category": "Business, Tax & GST",
    "price": 799,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Identity proof",
      "Mobile number"
    ],
    "subCategory": "GST & Income Tax",
    "active": true
  },
  {
    "slug": "domicile-renewal",
    "name": "Domicile Renewal",
    "category": "Govt Certificates",
    "price": 49,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Identity proof",
      "Mobile number"
    ],
    "subCategory": "Revenue & Quota Certificates",
    "active": true
  },
  {
    "slug": "fssai-central",
    "name": "FSSAI Central",
    "category": "Business, Tax & GST",
    "price": 1499,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Identity proof",
      "Mobile number"
    ],
    "subCategory": "GST & Income Tax",
    "active": true
  },
  {
    "slug": "fssai-state",
    "name": "FSSAI State",
    "category": "Business, Tax & GST",
    "price": 999,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Identity proof",
      "Mobile number"
    ],
    "subCategory": "GST & Income Tax",
    "active": true
  },
  {
    "slug": "gst-amendment",
    "name": "GST Amendment",
    "category": "Business, Tax & GST",
    "price": 299,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Identity proof",
      "Mobile number"
    ],
    "subCategory": "GST & Income Tax",
    "active": true
  },
  {
    "slug": "gst-return-filing",
    "name": "GST Return Filing",
    "category": "Business, Tax & GST",
    "price": 399,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Identity proof",
      "Mobile number"
    ],
    "subCategory": "GST & Income Tax",
    "active": true
  },
  {
    "slug": "iec-modification",
    "name": "IEC Modification",
    "category": "Business, Tax & GST",
    "price": 299,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Identity proof",
      "Mobile number"
    ],
    "subCategory": "GST & Income Tax",
    "active": true
  },
  {
    "slug": "income-certificate-urgent",
    "name": "Income Certificate Urgent",
    "category": "Govt Certificates",
    "price": 149,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Identity proof",
      "Mobile number"
    ],
    "subCategory": "Revenue & Quota Certificates",
    "active": true
  },
  {
    "slug": "msme-update",
    "name": "MSME Update",
    "category": "Business, Tax & GST",
    "price": 199,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Identity proof",
      "Mobile number"
    ],
    "subCategory": "GST & Income Tax",
    "active": true
  },
  {
    "slug": "passport-renewal",
    "name": "Passport Renewal & Re-Issue",
    "category": "Passport & PCC",
    "price": 249,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Identity proof",
      "Mobile number"
    ],
    "subCategory": "Passport Services",
    "popular": true,
    "active": true
  },
  {
    "slug": "tatkal-passport",
    "name": "Tatkaal Passport Assistance",
    "category": "Passport & PCC",
    "price": 499,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Identity proof",
      "Mobile number"
    ],
    "subCategory": "Passport Services",
    "popular": true,
    "active": true
  },
  {
    "slug": "police-renewal",
    "name": "Police Renewal",
    "category": "Police & Legal",
    "price": 99,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Identity proof",
      "Mobile number"
    ],
    "subCategory": "Police Verification",
    "active": true
  },
  {
    "slug": "shop-license-renewal",
    "name": "Shop License Renewal",
    "category": "Business, Tax & GST",
    "price": 299,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Identity proof",
      "Mobile number"
    ],
    "subCategory": "GST & Income Tax",
    "active": true
  },
  {
    "slug": "trademark-renewal",
    "name": "Trademark Renewal",
    "category": "Business, Tax & GST",
    "price": 599,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Identity proof",
      "Mobile number"
    ],
    "subCategory": "GST & Income Tax",
    "active": true
  },
  {
    "slug": "trademark-reply",
    "name": "Trademark Reply",
    "category": "Business, Tax & GST",
    "price": 799,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Identity proof",
      "Mobile number"
    ],
    "subCategory": "GST & Income Tax",
    "active": true
  },
  {
    "slug": "e-epic-download",
    "name": "e-EPIC Download",
    "category": "Identity Cards",
    "price": 49,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Identity proof",
      "Mobile number"
    ],
    "subCategory": "Voter ID & Election",
    "popular": true,
    "active": true
  },
  {
    "slug": "voter-id-correction",
    "name": "Voter ID Correction",
    "category": "Identity Cards",
    "price": 79,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Identity proof",
      "Mobile number"
    ],
    "subCategory": "Voter ID & Election",
    "active": true
  },
  {
    "slug": "overseas-voter-registration",
    "name": "Overseas / NRI Voter Registration Assistance",
    "category": "Identity Cards",
    "price": 199,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Voter ID & Election",
    "active": true
  },
  {
    "slug": "voter-id-transfer",
    "name": "Voter ID Address / Constituency Transfer Assistance",
    "category": "Identity Cards",
    "price": 149,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Voter ID & Election",
    "active": true
  },
  {
    "slug": "replacement-voter-id",
    "name": "Replacement Voter ID Application Support",
    "category": "Identity Cards",
    "price": 149,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Voter ID & Election",
    "active": true
  },
  {
    "slug": "voter-id-photo-update",
    "name": "Voter ID Photo Update Assistance",
    "category": "Identity Cards",
    "price": 149,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Voter ID & Election",
    "active": true
  },
  {
    "slug": "pwd-electoral-marking",
    "name": "PwD Marking in Electoral Roll Assistance",
    "category": "Identity Cards",
    "price": 99,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Voter ID & Election",
    "active": true
  },
  {
    "slug": "voter-name-deletion",
    "name": "Name Deletion from Electoral Roll Assistance",
    "category": "Identity Cards",
    "price": 149,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Voter ID & Election",
    "active": true
  },
  {
    "slug": "voter-enrollment-objection",
    "name": "Objection to Incorrect Voter Enrollment Assistance",
    "category": "Identity Cards",
    "price": 149,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Voter ID & Election",
    "active": true
  },
  {
    "slug": "voter-name-search",
    "name": "Name Search in Electoral Roll",
    "category": "Identity Cards",
    "price": 0,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Voter ID & Election",
    "active": true
  },
  {
    "slug": "electoral-roll-pdf",
    "name": "Electoral Roll PDF Download Assistance",
    "category": "Identity Cards",
    "price": 29,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Voter ID & Election",
    "active": true
  },
  {
    "slug": "voter-status-tracking",
    "name": "Voter Application Status Tracking Assistance",
    "category": "Identity Cards",
    "price": 0,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Voter ID & Election",
    "active": true
  },
  {
    "slug": "voter-complaint-registration",
    "name": "Voter Complaint Registration Assistance",
    "category": "Identity Cards",
    "price": 49,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Voter ID & Election",
    "active": true
  },
  {
    "slug": "minor-passport-support",
    "name": "Minor / Child Passport Application",
    "category": "Passport & PCC",
    "price": 299,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Passport Services",
    "active": true
  },
  {
    "slug": "pcc-guidance",
    "name": "Police Clearance Certificate (PCC)",
    "category": "Passport & PCC",
    "price": 199,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "Police Clearance (PCC)",
    "popular": true,
    "active": true
  },
  {
    "slug": "itr-filing-consultancy",
    "name": "Income Tax Return (ITR) Filing",
    "category": "Business, Tax & GST",
    "price": 299,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "GST & Income Tax",
    "popular": true,
    "active": true
  },
  {
    "slug": "income-tax-portal-registration",
    "name": "Income Tax Portal Registration Assistance",
    "category": "Business, Tax & GST",
    "price": 99,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "GST & Income Tax",
    "active": true
  },
  {
    "slug": "form-26as-download",
    "name": "Form 26AS Download Assistance",
    "category": "Business, Tax & GST",
    "price": 49,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "GST & Income Tax",
    "active": true
  },
  {
    "slug": "ais-tis-download",
    "name": "AIS / TIS Download Assistance",
    "category": "Business, Tax & GST",
    "price": 49,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "GST & Income Tax",
    "active": true
  },
  {
    "slug": "income-tax-refund-status",
    "name": "Income Tax Refund Status Check",
    "category": "Business, Tax & GST",
    "price": 49,
    "taxRate": 0,
    "duration": "1-3 Days",
    "requiredDocs": [
      "Aadhaar Card",
      "Mobile Number"
    ],
    "subCategory": "GST & Income Tax",
    "active": true
  },
  {
    "slug": "aadhaar-pvc-card",
    "name": "Aadhaar PVC Card Order Assistance",
    "category": "Identity Cards",
    "subCategory": "Aadhaar Services",
    "price": 79,
    "taxRate": 0,
    "duration": "5-7 Days",
    "popular": true,
    "active": true,
    "requiredDocs": [
      "Aadhaar Number / EID",
      "Mobile Number"
    ]
  },
  {
    "slug": "voter-complaint-status",
    "name": "Voter Complaint Status Tracking Assistance",
    "category": "Identity Cards",
    "subCategory": "Voter ID & Election",
    "price": 0,
    "taxRate": 0,
    "duration": "Same Day",
    "popular": false,
    "active": true,
    "requiredDocs": [
      "Complaint Reference Number",
      "Mobile Number"
    ]
  },
  {
    "slug": "passport-photo",
    "name": "Passport Photo",
    "category": "Print & Custom Studio",
    "subCategory": "Photo Printing Services",
    "variant": "Standard Passport Size",
    "price": 50,
    "pricingModel": "starting_from",
    "customerPriceNote": "Starting studio rate — final price depends on quantity, paper/frame finish & custom size confirmed before printing.",
    "taxRate": 0,
    "duration": "Same day",
    "popular": true,
    "featured": true,
    "homepageVisibility": true,
    "active": true,
    "description": "Lab-grade glossy or matte passport-size photo prints with clean background crop, compliant for exams, visas & ID forms.",
    "requiredDocs": [
      "High-Resolution Photo / File",
      "Mobile Number"
    ]
  },
  {
    "slug": "mini-photo-print",
    "name": "Mini Photo Print",
    "category": "Print & Custom Studio",
    "subCategory": "Photo Printing Services",
    "variant": "2×2, 3×4 Inch",
    "price": 40,
    "pricingModel": "starting_from",
    "customerPriceNote": "Starting studio rate — final price depends on quantity, paper/frame finish & custom size confirmed before printing.",
    "taxRate": 0,
    "duration": "Same day",
    "popular": false,
    "featured": false,
    "homepageVisibility": false,
    "active": true,
    "description": "Compact wallet, school diary & collage photo prints in 2×2 inch and 3×4 inch crisp lab sizes.",
    "requiredDocs": [
      "High-Resolution Photo / File",
      "Mobile Number"
    ]
  },
  {
    "slug": "postcard-photo-print",
    "name": "Postcard Photo Print",
    "category": "Print & Custom Studio",
    "subCategory": "Photo Printing Services",
    "variant": "4×6 Inch",
    "price": 30,
    "pricingModel": "starting_from",
    "customerPriceNote": "Starting studio rate — final price depends on quantity, paper/frame finish & custom size confirmed before printing.",
    "taxRate": 0,
    "duration": "Same day",
    "popular": true,
    "featured": true,
    "homepageVisibility": true,
    "active": true,
    "description": "Classic 4×6 inch album-standard photo printing on vibrant glossy or smudge-resistant matte photo paper.",
    "requiredDocs": [
      "High-Resolution Photo / File",
      "Mobile Number"
    ]
  },
  {
    "slug": "medium-photo-print",
    "name": "Medium Photo Print",
    "category": "Print & Custom Studio",
    "subCategory": "Photo Printing Services",
    "variant": "5×7, 6×8 Inch",
    "price": 60,
    "pricingModel": "starting_from",
    "customerPriceNote": "Starting studio rate — final price depends on quantity, paper/frame finish & custom size confirmed before printing.",
    "taxRate": 0,
    "duration": "Same day",
    "popular": false,
    "featured": false,
    "homepageVisibility": false,
    "active": true,
    "description": "Sharp 5×7 inch and 6×8 inch portrait and family event photo prints ready for tabletop albums or small frames.",
    "requiredDocs": [
      "High-Resolution Photo / File",
      "Mobile Number"
    ]
  },
  {
    "slug": "premium-photo-print",
    "name": "Premium Photo Print",
    "category": "Print & Custom Studio",
    "subCategory": "Photo Printing Services",
    "variant": "8×10 Inch",
    "price": 100,
    "pricingModel": "starting_from",
    "customerPriceNote": "Starting studio rate — final price depends on quantity, paper/frame finish & custom size confirmed before printing.",
    "taxRate": 0,
    "duration": "Same day",
    "popular": false,
    "featured": false,
    "homepageVisibility": false,
    "active": true,
    "description": "Rich color-calibrated 8×10 inch studio photo prints ideal for portraits, ceremonies, and gifting.",
    "requiredDocs": [
      "High-Resolution Photo / File",
      "Mobile Number"
    ]
  },
  {
    "slug": "a5-photo-print",
    "name": "A5 Photo Print",
    "category": "Print & Custom Studio",
    "subCategory": "Photo Printing Services",
    "variant": "A5",
    "price": 80,
    "pricingModel": "starting_from",
    "customerPriceNote": "Starting studio rate — final price depends on quantity, paper/frame finish & custom size confirmed before printing.",
    "taxRate": 0,
    "duration": "Same day",
    "popular": false,
    "featured": false,
    "homepageVisibility": false,
    "active": true,
    "description": "High-resolution A5 borderless or bordered photo printing for flyers, compact wall art, and keepsakes.",
    "requiredDocs": [
      "High-Resolution Photo / File",
      "Mobile Number"
    ]
  },
  {
    "slug": "a4-photo-print",
    "name": "A4 Photo Print",
    "category": "Print & Custom Studio",
    "subCategory": "Photo Printing Services",
    "variant": "A4",
    "price": 120,
    "pricingModel": "starting_from",
    "customerPriceNote": "Starting studio rate — final price depends on quantity, paper/frame finish & custom size confirmed before printing.",
    "taxRate": 0,
    "duration": "Same day",
    "popular": true,
    "featured": true,
    "homepageVisibility": true,
    "active": true,
    "description": "Crisp full-page A4 high-DPI photo printing on heavyweight studio photo sheet for certificates, portraits & wall prints.",
    "requiredDocs": [
      "High-Resolution Photo / File",
      "Mobile Number"
    ]
  },
  {
    "slug": "a3-photo-print",
    "name": "A3 Photo Print",
    "category": "Print & Custom Studio",
    "subCategory": "Photo Printing Services",
    "variant": "A3",
    "price": 220,
    "pricingModel": "starting_from",
    "customerPriceNote": "Starting studio rate — final price depends on quantity, paper/frame finish & custom size confirmed before printing.",
    "taxRate": 0,
    "duration": "Same day",
    "popular": false,
    "featured": false,
    "homepageVisibility": false,
    "active": true,
    "description": "Wide-format A3 studio photo printing delivering fine shadow detail for posters, family portraits, and shop displays.",
    "requiredDocs": [
      "High-Resolution Photo / File",
      "Mobile Number"
    ]
  },
  {
    "slug": "large-photo-print",
    "name": "Large Photo Print",
    "category": "Print & Custom Studio",
    "subCategory": "Photo Printing Services",
    "variant": "10×12, 12×18 Inch",
    "price": 250,
    "pricingModel": "starting_from",
    "customerPriceNote": "Starting studio rate — final price depends on quantity, paper/frame finish & custom size confirmed before printing.",
    "taxRate": 0,
    "duration": "Same day – 1 day",
    "popular": false,
    "featured": false,
    "homepageVisibility": false,
    "active": true,
    "description": "Large 10×12 inch and 12×18 inch gallery-style photo prints with rich color depth for wall framing.",
    "requiredDocs": [
      "High-Resolution Photo / File",
      "Mobile Number"
    ]
  },
  {
    "slug": "extra-large-photo-print",
    "name": "Extra Large Photo Print",
    "category": "Print & Custom Studio",
    "subCategory": "Photo Printing Services",
    "variant": "13×19 Inch",
    "price": 350,
    "pricingModel": "starting_from",
    "customerPriceNote": "Starting studio rate — final price depends on quantity, paper/frame finish & custom size confirmed before printing.",
    "taxRate": 0,
    "duration": "Same day – 1 day",
    "popular": false,
    "featured": false,
    "homepageVisibility": false,
    "active": true,
    "description": "Oversized 13×19 inch Super-A3+ statement photo printing for studio portraits, collages, and large frames.",
    "requiredDocs": [
      "High-Resolution Photo / File",
      "Mobile Number"
    ]
  },
  {
    "slug": "photo-frame",
    "name": "Photo Frame",
    "category": "Print & Custom Studio",
    "subCategory": "Photo Printing with Frames",
    "variant": "A5 Up to 13×19 Inch",
    "price": 199,
    "pricingModel": "starting_from",
    "customerPriceNote": "Starting studio rate — final price depends on quantity, paper/frame finish & custom size confirmed before printing.",
    "taxRate": 0,
    "duration": "Same day – 1 day",
    "popular": true,
    "featured": true,
    "homepageVisibility": true,
    "active": true,
    "description": "Ready-to-hang wooden or synthetic moulding photo frames available from A5 up to 13×19 inch with protective glazing.",
    "requiredDocs": [
      "Photo / Certificate File",
      "Preferred Size & Frame Style",
      "Mobile Number"
    ]
  },
  {
    "slug": "print-frame-combo",
    "name": "Print & Frame Combo",
    "category": "Print & Custom Studio",
    "subCategory": "Photo Printing with Frames",
    "variant": "A4, A3, 12×18, 13×19 & Custom Size",
    "price": 299,
    "pricingModel": "starting_from",
    "customerPriceNote": "Starting studio rate — final price depends on quantity, paper/frame finish & custom size confirmed before printing.",
    "taxRate": 0,
    "duration": "Same day – 1 day",
    "popular": true,
    "featured": true,
    "homepageVisibility": true,
    "active": true,
    "description": "Complete photo print + matched frame assembly in A4, A3, 12×18, 13×19 inch and custom dimensions ready for gifting.",
    "requiredDocs": [
      "Photo / Certificate File",
      "Preferred Size & Frame Style",
      "Mobile Number"
    ]
  },
  {
    "slug": "certificate-printing-framing",
    "name": "Certificate Printing and Framing",
    "category": "Print & Custom Studio",
    "subCategory": "Photo Printing with Frames",
    "variant": "A4, A3 & Custom Framing Sizes",
    "price": 249,
    "pricingModel": "starting_from",
    "customerPriceNote": "Starting studio rate — final price depends on quantity, paper/frame finish & custom size confirmed before printing.",
    "taxRate": 0,
    "duration": "Same day – 1 day",
    "popular": false,
    "featured": false,
    "homepageVisibility": false,
    "active": true,
    "description": "Heavyweight crisp printing and protective framing for degrees, awards, shop licences, and appreciation certificates.",
    "requiredDocs": [
      "Photo / Certificate File",
      "Preferred Size & Frame Style",
      "Mobile Number"
    ]
  },
  {
    "slug": "pvc-id-card",
    "name": "PVC ID Card",
    "category": "Print & Custom Studio",
    "subCategory": "PVC Cards Printing",
    "variant": "Personal & Employee ID",
    "price": 60,
    "pricingModel": "starting_from",
    "customerPriceNote": "Starting studio rate — final price depends on quantity, paper/frame finish & custom size confirmed before printing.",
    "taxRate": 0,
    "duration": "Same day",
    "popular": true,
    "featured": true,
    "homepageVisibility": true,
    "active": true,
    "description": "Durable waterproof CR80 smart-card-thickness PVC ID cards printed edge-to-edge for offices, staff, and personal use.",
    "requiredDocs": [
      "Card PDF / Print-Ready Design",
      "Mobile Number"
    ]
  },
  {
    "slug": "pvc-student-card",
    "name": "PVC Student Card",
    "category": "Print & Custom Studio",
    "subCategory": "PVC Cards Printing",
    "variant": "School & College ID",
    "price": 50,
    "pricingModel": "starting_from",
    "customerPriceNote": "Starting studio rate — final price depends on quantity, paper/frame finish & custom size confirmed before printing.",
    "taxRate": 0,
    "duration": "Same day",
    "popular": false,
    "featured": false,
    "homepageVisibility": false,
    "active": true,
    "description": "Sharp dual-side laminated PVC student ID cards for schools, colleges, coaching institutes, and libraries.",
    "requiredDocs": [
      "Card PDF / Print-Ready Design",
      "Mobile Number"
    ]
  },
  {
    "slug": "pvc-aadhaar-card",
    "name": "PVC Aadhaar Card",
    "category": "Print & Custom Studio",
    "subCategory": "PVC Cards Printing",
    "variant": "Aadhaar PVC Card Printing",
    "price": 70,
    "pricingModel": "starting_from",
    "customerPriceNote": "Starting studio rate — final price depends on quantity, paper/frame finish & custom size confirmed before printing.",
    "taxRate": 0,
    "duration": "Same day",
    "popular": true,
    "featured": true,
    "homepageVisibility": true,
    "active": true,
    "description": "High-clarity Aadhaar PVC card printing from your downloaded e-Aadhaar PDF onto rigid waterproof PVC stock.",
    "requiredDocs": [
      "Card PDF / Print-Ready Design",
      "Mobile Number"
    ]
  },
  {
    "slug": "pvc-pan-card",
    "name": "PVC PAN Card",
    "category": "Print & Custom Studio",
    "subCategory": "PVC Cards Printing",
    "variant": "PAN Card PVC Printing",
    "price": 70,
    "pricingModel": "starting_from",
    "customerPriceNote": "Starting studio rate — final price depends on quantity, paper/frame finish & custom size confirmed before printing.",
    "taxRate": 0,
    "duration": "Same day",
    "popular": true,
    "featured": true,
    "homepageVisibility": true,
    "active": true,
    "description": "Crisp double-sided PVC PAN card reprint from your official e-PAN PDF for sturdy everyday wallet carry.",
    "requiredDocs": [
      "Card PDF / Print-Ready Design",
      "Mobile Number"
    ]
  },
  {
    "slug": "pvc-voter-id",
    "name": "PVC Voter ID",
    "category": "Print & Custom Studio",
    "subCategory": "PVC Cards Printing",
    "variant": "Voter ID PVC Card",
    "price": 70,
    "pricingModel": "starting_from",
    "customerPriceNote": "Starting studio rate — final price depends on quantity, paper/frame finish & custom size confirmed before printing.",
    "taxRate": 0,
    "duration": "Same day",
    "popular": false,
    "featured": false,
    "homepageVisibility": false,
    "active": true,
    "description": "Clear QR-readable e-EPIC Voter ID card printed onto durable waterproof CR80 PVC card.",
    "requiredDocs": [
      "Card PDF / Print-Ready Design",
      "Mobile Number"
    ]
  },
  {
    "slug": "pvc-driving-licence",
    "name": "PVC Driving Licence",
    "category": "Print & Custom Studio",
    "subCategory": "PVC Cards Printing",
    "variant": "Driving Licence PVC Card",
    "price": 70,
    "pricingModel": "starting_from",
    "customerPriceNote": "Starting studio rate — final price depends on quantity, paper/frame finish & custom size confirmed before printing.",
    "taxRate": 0,
    "duration": "Same day",
    "popular": false,
    "featured": false,
    "homepageVisibility": false,
    "active": true,
    "description": "Wallet-tough PVC Driving Licence print from your DigiLocker or Parivahan PDF with crisp micro-text clarity.",
    "requiredDocs": [
      "Card PDF / Print-Ready Design",
      "Mobile Number"
    ]
  },
  {
    "slug": "pvc-business-card",
    "name": "PVC Business Card",
    "category": "Print & Custom Studio",
    "subCategory": "PVC Cards Printing",
    "variant": "Premium PVC Business Cards",
    "price": 150,
    "pricingModel": "starting_from",
    "customerPriceNote": "Starting studio rate — final price depends on quantity, paper/frame finish & custom size confirmed before printing.",
    "taxRate": 0,
    "duration": "Same day – 1 day",
    "popular": false,
    "featured": false,
    "homepageVisibility": false,
    "active": true,
    "description": "Waterproof, tear-proof plastic PVC visiting and NFC/QR business cards engineered to leave a lasting impression.",
    "requiredDocs": [
      "Card PDF / Print-Ready Design",
      "Mobile Number"
    ]
  },
  {
    "slug": "pvc-membership-card",
    "name": "PVC Membership Card",
    "category": "Print & Custom Studio",
    "subCategory": "PVC Cards Printing",
    "variant": "Club & Membership Cards",
    "price": 80,
    "pricingModel": "starting_from",
    "customerPriceNote": "Starting studio rate — final price depends on quantity, paper/frame finish & custom size confirmed before printing.",
    "taxRate": 0,
    "duration": "Same day – 1 day",
    "popular": false,
    "featured": false,
    "homepageVisibility": false,
    "active": true,
    "description": "Custom numbered or barcode/QR PVC membership, gym, loyalty, and club privilege cards with clean finish.",
    "requiredDocs": [
      "Card PDF / Print-Ready Design",
      "Mobile Number"
    ]
  },
  {
    "slug": "custom-pvc-card",
    "name": "Custom PVC Card",
    "category": "Print & Custom Studio",
    "subCategory": "PVC Cards Printing",
    "variant": "Personalized PVC Cards",
    "price": 100,
    "pricingModel": "starting_from",
    "customerPriceNote": "Starting studio rate — final price depends on quantity, paper/frame finish & custom size confirmed before printing.",
    "taxRate": 0,
    "duration": "Same day – 1 day",
    "popular": false,
    "featured": false,
    "homepageVisibility": false,
    "active": true,
    "description": "Fully custom dual-sided CR80 PVC card printing for event passes, parking permits, emergency cards, or gifting.",
    "requiredDocs": [
      "Card PDF / Print-Ready Design",
      "Mobile Number"
    ]
  },
  {
    "slug": "online-exam-forms",
    "name": "Online Exam Forms",
    "category": "Education & Career",
    "subCategory": "Online Exam Forms",
    "variant": "Board, University & Competitive",
    "price": 150,
    "pricingModel": "service_charge_plus_actual",
    "customerPriceNote": "Official board/university portal fee is separate where applicable. Desk assistance rate is shown or confirmed before submission.",
    "taxRate": 0,
    "duration": "Same day",
    "popular": true,
    "featured": true,
    "homepageVisibility": true,
    "active": true,
    "description": "UP Board, CBSE, University Semester Exams, Back Paper, Improvement, SSC, Railway, Police, Banking, CTET, TET and other competitive exams.",
    "requiredDocs": [
      "Aadhaar / Student ID",
      "Latest Photo & Signature",
      "Marksheet / Roll Number",
      "Active Mobile Number"
    ]
  },
  {
    "slug": "examination-fee-payment-assistance",
    "name": "Examination Fee Payment Assistance",
    "category": "Education & Career",
    "subCategory": "Online Exam Forms",
    "variant": "Portal Fee & Receipt",
    "price": 100,
    "pricingModel": "service_charge_plus_actual",
    "customerPriceNote": "Official board/university portal fee is separate where applicable. Desk assistance rate is shown or confirmed before submission.",
    "taxRate": 0,
    "duration": "Same day",
    "popular": false,
    "featured": false,
    "homepageVisibility": false,
    "active": true,
    "description": "Guided online exam fee submission, bank/UPI portal payment confirmation, and official fee receipt printout.",
    "requiredDocs": [
      "Application / Registration Number",
      "DOB / Login Password",
      "Mobile Number"
    ]
  },
  {
    "slug": "application-form-correction",
    "name": "Application Form Correction",
    "category": "Education & Career",
    "subCategory": "Online Exam Forms",
    "variant": "Correction Window Help",
    "price": 120,
    "pricingModel": "starting_from",
    "customerPriceNote": "Official board/university portal fee is separate where applicable. Desk assistance rate is shown or confirmed before submission.",
    "taxRate": 0,
    "duration": "Same day",
    "popular": false,
    "featured": false,
    "homepageVisibility": false,
    "active": true,
    "description": "Accurate editing during official correction windows for name, photo, category, subject, or exam centre updates.",
    "requiredDocs": [
      "Application Number & Login Details",
      "Proof for Correction",
      "Updated Photo / Document"
    ]
  },
  {
    "slug": "school-college-admission",
    "name": "School & College Admission",
    "category": "Education & Career",
    "subCategory": "Admission Forms",
    "variant": "UG, PG, ITI & Polytechnic",
    "price": 150,
    "pricingModel": "service_charge_plus_actual",
    "customerPriceNote": "Official board/university portal fee is separate where applicable. Desk assistance rate is shown or confirmed before submission.",
    "taxRate": 0,
    "duration": "Same day",
    "popular": true,
    "featured": true,
    "homepageVisibility": true,
    "active": true,
    "description": "UG, PG, BA, BSc, BCom, LLB, B.Ed, ITI, Polytechnic, Diploma and private university admission forms.",
    "requiredDocs": [
      "10th & 12th / UG Marksheet",
      "Aadhaar Card & Photo",
      "TC / Category Certificate (if any)"
    ]
  },
  {
    "slug": "university-registration-enrollment",
    "name": "University Registration & Enrollment",
    "category": "Education & Career",
    "subCategory": "Admission Forms",
    "variant": "Fresh Reg & Enrollment",
    "price": 150,
    "pricingModel": "service_charge_plus_actual",
    "customerPriceNote": "Official board/university portal fee is separate where applicable. Desk assistance rate is shown or confirmed before submission.",
    "taxRate": 0,
    "duration": "Same day",
    "popular": false,
    "featured": false,
    "homepageVisibility": false,
    "active": true,
    "description": "Fresh university portal registration, enrollment number application, and semester/subject registration filing.",
    "requiredDocs": [
      "Admission Receipt / Roll Number",
      "Previous Marksheet",
      "Aadhaar & Photo"
    ]
  },
  {
    "slug": "online-counselling-choice-filling",
    "name": "Online Counselling & Choice Filling Assistance",
    "category": "Education & Career",
    "subCategory": "Admission Forms",
    "variant": "Counselling & Seat Lock",
    "price": 200,
    "pricingModel": "starting_from",
    "customerPriceNote": "Official board/university portal fee is separate where applicable. Desk assistance rate is shown or confirmed before submission.",
    "taxRate": 0,
    "duration": "Same day",
    "popular": false,
    "featured": false,
    "homepageVisibility": false,
    "active": true,
    "description": "Structured college preference entry, choice locking, document upload, and seat allotment letter download support.",
    "requiredDocs": [
      "Entrance Scorecard / Rank Letter",
      "10th & 12th Marksheet",
      "Category / Domicile Certificate"
    ]
  },
  {
    "slug": "nios-open-school-admission",
    "name": "NIOS / Open School Admission",
    "category": "Education & Career",
    "subCategory": "Admission Forms",
    "variant": "Class 10th & 12th Open",
    "price": 250,
    "pricingModel": "service_charge_plus_actual",
    "customerPriceNote": "Official board/university portal fee is separate where applicable. Desk assistance rate is shown or confirmed before submission.",
    "taxRate": 0,
    "duration": "Same day – 1 day",
    "popular": false,
    "featured": false,
    "homepageVisibility": false,
    "active": true,
    "description": "NIOS and Open School Class 10th & 12th online admission, subject selection, TMA upload, and exam form assistance.",
    "requiredDocs": [
      "Aadhaar Card & Photo",
      "Previous Class Marksheet / Birth Proof",
      "Address Proof"
    ]
  },
  {
    "slug": "scholarship-services",
    "name": "Scholarship Services",
    "category": "Education & Career",
    "subCategory": "Scholarship Forms",
    "variant": "UP & NSP Scholarship",
    "price": 150,
    "pricingModel": "service_charge_plus_actual",
    "customerPriceNote": "Official board/university portal fee is separate where applicable. Desk assistance rate is shown or confirmed before submission.",
    "taxRate": 0,
    "duration": "Same day",
    "popular": true,
    "featured": true,
    "homepageVisibility": true,
    "active": true,
    "description": "UP Scholarship, Post Matric, Pre Matric, NSP Scholarship, Scholarship Renewal, Correction and Status Check.",
    "requiredDocs": [
      "Aadhaar Card & NPCI Bank Passbook",
      "Income, Caste & Domicile Certificate",
      "Previous Marksheet & Fee Receipt"
    ]
  },
  {
    "slug": "education-loan-application-assistance",
    "name": "Education Loan Application Assistance",
    "category": "Education & Career",
    "subCategory": "Scholarship Forms",
    "variant": "Vidya Lakshmi / JanSamarth",
    "price": 250,
    "pricingModel": "starting_from",
    "customerPriceNote": "Official board/university portal fee is separate where applicable. Desk assistance rate is shown or confirmed before submission.",
    "taxRate": 0,
    "duration": "1–2 days",
    "popular": false,
    "featured": false,
    "homepageVisibility": false,
    "active": true,
    "description": "Vidya Lakshmi & JanSamarth education loan portal registration, document checklist prep, and application filing help.",
    "requiredDocs": [
      "Admission Offer Letter & Fee Structure",
      "Student & Co-Applicant KYC (PAN/Aadhaar)",
      "Income & Marksheet Records"
    ]
  },
  {
    "slug": "admit-card-result",
    "name": "Admit Card & Result",
    "category": "Education & Career",
    "subCategory": "Admit Card & Results",
    "variant": "Download & Printout",
    "price": 50,
    "pricingModel": "all_inclusive",
    "customerPriceNote": "All inclusive student desk service charge. No hidden fee.",
    "taxRate": 0,
    "duration": "15 min",
    "popular": true,
    "featured": true,
    "homepageVisibility": true,
    "active": true,
    "description": "Board Results, University Results, Entrance Exam Results, Admit Card Download, Scorecard and Result Printout.",
    "requiredDocs": [
      "Registration / Roll Number",
      "DOB or Exam Login Password"
    ]
  },
  {
    "slug": "migration-certificate-application",
    "name": "Migration Certificate Application",
    "category": "Education & Career",
    "subCategory": "Student Certificates",
    "variant": "Board / University",
    "price": 150,
    "pricingModel": "service_charge_plus_actual",
    "customerPriceNote": "Official board/university portal fee is separate where applicable. Desk assistance rate is shown or confirmed before submission.",
    "taxRate": 0,
    "duration": "Same day",
    "popular": false,
    "featured": false,
    "homepageVisibility": false,
    "active": true,
    "description": "Online university and board migration certificate application, fee confirmation, and status tracking.",
    "requiredDocs": [
      "Enrollment / Roll Number",
      "Final Year Marksheet / Passing Proof",
      "Aadhaar Card"
    ]
  },
  {
    "slug": "transfer-certificate-assistance",
    "name": "Transfer Certificate (TC) Assistance",
    "category": "Education & Career",
    "subCategory": "Student Certificates",
    "variant": "School / College TC",
    "price": 100,
    "pricingModel": "starting_from",
    "customerPriceNote": "Official board/university portal fee is separate where applicable. Desk assistance rate is shown or confirmed before submission.",
    "taxRate": 0,
    "duration": "Same day",
    "popular": false,
    "featured": false,
    "homepageVisibility": false,
    "active": true,
    "description": "School and college Transfer Certificate (TC) online request drafting, portal filing, and document preparation.",
    "requiredDocs": [
      "Student ID / Roll Number",
      "Previous Fee Clearance / Marksheet",
      "Aadhaar Card"
    ]
  },
  {
    "slug": "character-certificate-application",
    "name": "Character Certificate Application",
    "category": "Education & Career",
    "subCategory": "Student Certificates",
    "variant": "Academic / Portal",
    "price": 150,
    "pricingModel": "service_charge_plus_actual",
    "customerPriceNote": "Official board/university portal fee is separate where applicable. Desk assistance rate is shown or confirmed before submission.",
    "taxRate": 0,
    "duration": "Same day – 1 day",
    "popular": false,
    "featured": false,
    "homepageVisibility": false,
    "active": true,
    "description": "Student character certificate application preparation, supporting document check, and acknowledgement printout.",
    "requiredDocs": [
      "Aadhaar Card & Photo",
      "Address Proof",
      "Institution / Student ID Details"
    ]
  },
  {
    "slug": "provisional-certificate",
    "name": "Provisional Certificate",
    "category": "Education & Career",
    "subCategory": "Student Certificates",
    "variant": "University Provisional",
    "price": 150,
    "pricingModel": "service_charge_plus_actual",
    "customerPriceNote": "Official board/university portal fee is separate where applicable. Desk assistance rate is shown or confirmed before submission.",
    "taxRate": 0,
    "duration": "Same day",
    "popular": false,
    "featured": false,
    "homepageVisibility": false,
    "active": true,
    "description": "University provisional degree and passing certificate online application with acknowledgement tracking.",
    "requiredDocs": [
      "Final Semester Marksheet",
      "University Enrollment Number",
      "Aadhaar Card"
    ]
  },
  {
    "slug": "degree-certificate-application",
    "name": "Degree Certificate Application",
    "category": "Education & Career",
    "subCategory": "Student Certificates",
    "variant": "Convocation / Final Degree",
    "price": 200,
    "pricingModel": "service_charge_plus_actual",
    "customerPriceNote": "Official board/university portal fee is separate where applicable. Desk assistance rate is shown or confirmed before submission.",
    "taxRate": 0,
    "duration": "Same day – 1 day",
    "popular": false,
    "featured": false,
    "homepageVisibility": false,
    "active": true,
    "description": "Final university degree and convocation certificate online filing, fee slip submission, and dispatch tracking.",
    "requiredDocs": [
      "Final Consolidated Marksheet",
      "Provisional Certificate (if issued)",
      "Enrollment & Address Details"
    ]
  },
  {
    "slug": "duplicate-marksheet-application",
    "name": "Duplicate Marksheet Application",
    "category": "Education & Career",
    "subCategory": "Student Certificates",
    "variant": "Lost / Damaged Re-issue",
    "price": 250,
    "pricingModel": "service_charge_plus_actual",
    "customerPriceNote": "Official board/university portal fee is separate where applicable. Desk assistance rate is shown or confirmed before submission.",
    "taxRate": 0,
    "duration": "1–2 days",
    "popular": false,
    "featured": false,
    "homepageVisibility": false,
    "active": true,
    "description": "Board or university duplicate marksheet re-issue form filing, affidavit checklist guidance, and portal submission.",
    "requiredDocs": [
      "Roll Number & Passing Year",
      "Lost Report / Affidavit Copy",
      "Aadhaar Card & Photo"
    ]
  },
  {
    "slug": "digilocker-abc-id-assistance",
    "name": "DigiLocker & ABC ID Assistance",
    "category": "Education & Career",
    "subCategory": "Student Certificates",
    "variant": "ABC ID & DigiLocker",
    "price": 80,
    "pricingModel": "all_inclusive",
    "customerPriceNote": "All inclusive student desk service charge. No hidden fee.",
    "taxRate": 0,
    "duration": "15 min",
    "popular": true,
    "featured": true,
    "homepageVisibility": true,
    "active": true,
    "description": "Academic Bank of Credits (ABC ID) and DigiLocker student account setup, Aadhaar verification & marksheet fetch.",
    "requiredDocs": [
      "Aadhaar Card",
      "Aadhaar-Linked Mobile Number (for OTP)",
      "University / College Name"
    ]
  },
  {
    "slug": "apaar-id-assistance",
    "name": "APAAR ID Assistance",
    "category": "Education & Career",
    "subCategory": "Student Certificates",
    "variant": "One Nation One Student ID",
    "price": 80,
    "pricingModel": "all_inclusive",
    "customerPriceNote": "All inclusive student desk service charge. No hidden fee.",
    "taxRate": 0,
    "duration": "15 min",
    "popular": true,
    "featured": true,
    "homepageVisibility": true,
    "active": true,
    "description": "APAAR ID (Automated Permanent Academic Account Registry) creation, student consent verification & card download.",
    "requiredDocs": [
      "Aadhaar Card & Linked Mobile",
      "School / College Roll or UDISE Details"
    ]
  },
  {
    "slug": "photo-signature-document-resizing",
    "name": "Photo, Signature & Document Resizing",
    "category": "Education & Career",
    "subCategory": "Photo & Signature Resize",
    "variant": "Upload-Ready Prep",
    "price": 50,
    "pricingModel": "starting_from",
    "customerPriceNote": "Official board/university portal fee is separate where applicable. Desk assistance rate is shown or confirmed before submission.",
    "taxRate": 0,
    "duration": "15 min",
    "popular": true,
    "featured": true,
    "homepageVisibility": true,
    "active": true,
    "description": "Passport Photo, Signature Resize, Photo Background, JPG to PDF, PDF Compress and document upload preparation.",
    "requiredDocs": [
      "Raw Photo / Signature Scan",
      "Target Exam KB / Pixel Specs"
    ]
  },
  {
    "slug": "student-printing-project-work",
    "name": "Student Printing & Project Work",
    "category": "Education & Career",
    "subCategory": "Photo & Signature Resize",
    "variant": "Print, Binding & Lamination",
    "price": 50,
    "pricingModel": "starting_from",
    "customerPriceNote": "Official board/university portal fee is separate where applicable. Desk assistance rate is shown or confirmed before submission.",
    "taxRate": 0,
    "duration": "Same day",
    "popular": true,
    "featured": true,
    "homepageVisibility": true,
    "active": true,
    "description": "Assignment Print, Project Report, Practical File, Notes Printing, Color Print, B&W Print, Spiral Binding and Lamination.",
    "requiredDocs": [
      "PDF / Word / Image Files",
      "Print Color & Binding Preference"
    ]
  },
  {
    "slug": "student-resume-biodata",
    "name": "Student Resume & Biodata",
    "category": "Education & Career",
    "subCategory": "Photo & Signature Resize",
    "variant": "ATS PDF & Printout",
    "price": 149,
    "pricingModel": "starting_from",
    "customerPriceNote": "Official board/university portal fee is separate where applicable. Desk assistance rate is shown or confirmed before submission.",
    "taxRate": 0,
    "duration": "30 min",
    "popular": false,
    "featured": false,
    "homepageVisibility": false,
    "active": true,
    "description": "Clean fresher, internship, campus placement resume and biodata formatting with editable & print-ready PDF.",
    "requiredDocs": [
      "Education & Marks Summary",
      "Skills / Internship Details",
      "Passport Photo (Optional)"
    ]
  }
];

module.exports = { products, services };
