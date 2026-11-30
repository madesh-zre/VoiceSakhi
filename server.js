
const express = require("express");
const path = require("path");
const { spawn } = require("child_process");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

const LAST_VERIFIED = "2026-11-29";

// ==========================================
// 1. GOVERNMENT SCHEMES - ALL 7 PRESERVED
// ==========================================

const schemes = [
  {
    id: 1,
    name: "PM Kisan Samman Nidhi",
    nameTa: "à®ªà®¿à®°à®¤à®® à®®à®¨à¯à®¤à®¿à®°à®¿ à®•à®¿à®šà®¾à®©à¯ à®šà®®à¯à®®à®¾à®©à¯ à®¨à®¿à®¤à®¿",
    category: "Agriculture",
    description: "Income support of INR 6,000 per year in three equal installments for eligible landholding farmer families.",
    descriptionTa: "à®¤à®•à¯à®¤à®¿à®¯à¯à®³à¯à®³ à®¨à®¿à®²à®®à¯ à®µà¯ˆà®¤à¯à®¤à®¿à®°à¯à®•à¯à®•à¯à®®à¯ à®µà®¿à®µà®šà®¾à®¯à®•à¯ à®•à¯à®Ÿà¯à®®à¯à®ªà®™à¯à®•à®³à¯à®•à¯à®•à¯ à®†à®£à¯à®Ÿà¯à®•à¯à®•à¯ à®°à¯‚.6,000 à®®à¯‚à®©à¯à®±à¯ à®¤à®µà®£à¯ˆà®•à®³à®¾à®• à®µà®´à®™à¯à®•à®ªà¯à®ªà®Ÿà¯à®•à®¿à®±à®¤à¯.",
    benefits: "INR 6,000 per year in three installments, subject to eligibility.",
    benefitsTa: "à®¤à®•à¯à®¤à®¿à®¯à®¿à®©à¯ à®…à®Ÿà®¿à®ªà¯à®ªà®Ÿà¯ˆà®¯à®¿à®²à¯ à®†à®£à¯à®Ÿà¯à®•à¯à®•à¯ à®°à¯‚.6,000 à®®à¯‚à®©à¯à®±à¯ à®¤à®µà®£à¯ˆà®•à®³à®¾à®• à®µà®´à®™à¯à®•à®ªà¯à®ªà®Ÿà¯à®•à®¿à®±à®¤à¯.",
    officialUrl: "https://pmkisan.gov.in/",
    lastVerified: LAST_VERIFIED
  },
  {
    id: 2,
    name: "Ayushman Bharat PM-JAY",
    nameTa: "à®†à®¯à¯à®·à¯à®®à®¾à®©à¯ à®ªà®¾à®°à®¤à¯ à®ªà®¿à®°à®¤à®¾à®©à¯ à®®à®¨à¯à®¤à®¿à®°à®¿ à®œà®©à¯ à®†à®°à¯‹à®•à¯à®•à®¿à®¯ à®¯à¯‹à®œà®©à®¾",
    category: "Healthcare",
    description: "Hospitalization health coverage for eligible families. Eligible senior citizens aged 70 and above are also covered under the expanded scheme, subject to applicable rules.",
    descriptionTa: "à®¤à®•à¯à®¤à®¿à®¯à¯à®³à¯à®³ à®•à¯à®Ÿà¯à®®à¯à®ªà®™à¯à®•à®³à¯à®•à¯à®•à¯ à®®à®°à¯à®¤à¯à®¤à¯à®µà®®à®©à¯ˆ à®šà®¿à®•à®¿à®šà¯à®šà¯ˆà®•à¯à®•à®¾à®© à®®à®°à¯à®¤à¯à®¤à¯à®µà®•à¯ à®•à®¾à®ªà¯à®ªà¯€à®Ÿà¯ à®µà®´à®™à¯à®•à®ªà¯à®ªà®Ÿà¯à®•à®¿à®±à®¤à¯. 70 à®µà®¯à®¤à¯ à®®à®±à¯à®±à¯à®®à¯ à®…à®¤à®±à¯à®•à¯ à®®à¯‡à®±à¯à®ªà®Ÿà¯à®Ÿ à®®à¯‚à®¤à¯à®¤ à®•à¯à®Ÿà®¿à®®à®•à¯à®•à®³à¯à®•à¯à®•à¯à®®à¯ à®µà®¿à®°à®¿à®µà®¾à®•à¯à®•à®ªà¯à®ªà®Ÿà¯à®Ÿ à®¤à®¿à®Ÿà¯à®Ÿà®¤à¯à®¤à®¿à®©à¯ à®•à¯€à®´à¯ à®‰à®¤à®µà®¿ à®•à®¿à®Ÿà¯ˆà®•à¯à®•à®²à®¾à®®à¯.",
    benefits: "Up to INR 5 lakh health cover per eligible family per year.",
    benefitsTa: "à®¤à®•à¯à®¤à®¿à®¯à¯à®³à¯à®³ à®•à¯à®Ÿà¯à®®à¯à®ªà®¤à¯à®¤à®¿à®±à¯à®•à¯ à®†à®£à¯à®Ÿà¯à®•à¯à®•à¯ à®°à¯‚.5 à®²à®Ÿà¯à®šà®®à¯ à®µà®°à¯ˆ à®®à®°à¯à®¤à¯à®¤à¯à®µà®•à¯ à®•à®¾à®ªà¯à®ªà¯€à®Ÿà¯.",
    officialUrl: "https://beneficiary.nha.gov.in/",
    lastVerified: LAST_VERIFIED
  },
  {
    id: 3,
    name: "Pradhan Mantri Ujjwala Yojana",
    nameTa: "à®ªà®¿à®°à®¤à®¾à®©à¯ à®®à®¨à¯à®¤à®¿à®°à®¿ à®‰à®œà¯à®µà®¾à®²à®¾ à®¯à¯‹à®œà®©à®¾",
    category: "Women and Family",
    description: "LPG connection assistance for eligible women from poor households.",
    descriptionTa: "à®à®´à¯ˆà®•à¯ à®•à¯à®Ÿà¯à®®à¯à®ªà®™à¯à®•à®³à¯ˆà®šà¯ à®šà¯‡à®°à¯à®¨à¯à®¤ à®¤à®•à¯à®¤à®¿à®¯à¯à®³à¯à®³ à®ªà¯†à®£à¯à®•à®³à¯à®•à¯à®•à¯ LPG à®Žà®°à®¿à®µà®¾à®¯à¯ à®‡à®£à¯ˆà®ªà¯à®ªà¯ à®‰à®¤à®µà®¿ à®µà®´à®™à¯à®•à®ªà¯à®ªà®Ÿà¯à®•à®¿à®±à®¤à¯.",
    benefits: "LPG connection assistance under applicable scheme guidelines.",
    benefitsTa: "à®¤à®¿à®Ÿà¯à®Ÿ à®µà®¿à®¤à®¿à®®à¯à®±à¯ˆà®•à®³à®¿à®©à¯à®ªà®Ÿà®¿ LPG à®Žà®°à®¿à®µà®¾à®¯à¯ à®‡à®£à¯ˆà®ªà¯à®ªà¯ à®‰à®¤à®µà®¿.",
    officialUrl: "https://www.pmuy.gov.in/",
    lastVerified: LAST_VERIFIED
  },
  {
    id: 4,
    name: "Pradhan Mantri Fasal Bima Yojana",
    nameTa: "à®ªà®¿à®°à®¤à®¾à®©à¯ à®®à®¨à¯à®¤à®¿à®°à®¿ à®ƒà®ªà®šà®²à¯ à®ªà¯€à®®à®¾ à®¯à¯‹à®œà®©à®¾",
    category: "Agriculture",
    description: "Crop insurance for eligible farmers against specified crop losses and risks under notified crops and seasons.",
    descriptionTa: "à®…à®±à®¿à®µà®¿à®•à¯à®•à®ªà¯à®ªà®Ÿà¯à®Ÿ à®ªà®¯à®¿à®°à¯à®•à®³à¯ à®®à®±à¯à®±à¯à®®à¯ à®ªà®°à¯à®µà®™à¯à®•à®³à¯à®•à¯à®•à¯ à®‰à®Ÿà¯à®ªà®Ÿà¯à®Ÿà¯, à®•à¯à®±à®¿à®ªà¯à®ªà®¿à®Ÿà¯à®Ÿ à®ªà®¯à®¿à®°à¯ à®‡à®´à®ªà¯à®ªà¯à®•à®³à¯à®•à¯à®•à¯ à®¤à®•à¯à®¤à®¿à®¯à¯à®³à¯à®³ à®µà®¿à®µà®šà®¾à®¯à®¿à®•à®³à¯à®•à¯à®•à¯ à®ªà®¯à®¿à®°à¯à®•à¯ à®•à®¾à®ªà¯à®ªà¯€à®Ÿà¯ à®µà®´à®™à¯à®•à®ªà¯à®ªà®Ÿà¯à®•à®¿à®±à®¤à¯.",
    benefits: "Crop insurance subject to notified crops, season, premium and scheme guidelines.",
    benefitsTa: "à®…à®±à®¿à®µà®¿à®•à¯à®•à®ªà¯à®ªà®Ÿà¯à®Ÿ à®ªà®¯à®¿à®°à¯à®•à®³à¯, à®ªà®°à¯à®µà®®à¯, à®•à®¾à®ªà¯à®ªà¯€à®Ÿà¯à®Ÿà¯à®¤à¯ à®¤à¯Šà®•à¯ˆ à®®à®±à¯à®±à¯à®®à¯ à®¤à®¿à®Ÿà¯à®Ÿ à®µà®¿à®¤à®¿à®•à®³à®¿à®©à¯ à®…à®Ÿà®¿à®ªà¯à®ªà®Ÿà¯ˆà®¯à®¿à®²à¯ à®ªà®¯à®¿à®°à¯à®•à¯ à®•à®¾à®ªà¯à®ªà¯€à®Ÿà¯.",
    officialUrl: "https://pmfby.gov.in/",
    lastVerified: LAST_VERIFIED
  },
  {
    id: 5,
    name: "National Scholarship Portal",
    nameTa: "à®¤à¯‡à®šà®¿à®¯ à®•à®²à¯à®µà®¿ à®‰à®¤à®µà®¿à®¤à¯à®¤à¯Šà®•à¯ˆ à®‡à®£à¯ˆà®¯à®¤à®³à®®à¯",
    category: "Education",
    description: "A government portal where students can discover and apply for eligible central and state scholarship schemes.",
    descriptionTa: "à®®à®¤à¯à®¤à®¿à®¯ à®®à®±à¯à®±à¯à®®à¯ à®®à®¾à®¨à®¿à®² à®…à®°à®šà¯à®•à®³à®¿à®©à¯ à®¤à®•à¯à®¤à®¿à®¯à®¾à®© à®•à®²à¯à®µà®¿ à®‰à®¤à®µà®¿à®¤à¯à®¤à¯Šà®•à¯ˆ à®¤à®¿à®Ÿà¯à®Ÿà®™à¯à®•à®³à¯ˆ à®®à®¾à®£à®µà®°à¯à®•à®³à¯ à®…à®±à®¿à®¨à¯à®¤à¯ à®µà®¿à®£à¯à®£à®ªà¯à®ªà®¿à®•à¯à®• à®‰à®¤à®µà¯à®®à¯ à®…à®°à®šà¯ à®‡à®£à¯ˆà®¯à®¤à®³à®®à¯.",
    benefits: "Scholarship amounts and eligibility vary by individual scheme, course and student category.",
    benefitsTa: "à®•à®²à¯à®µà®¿ à®‰à®¤à®µà®¿à®¤à¯à®¤à¯Šà®•à¯ˆà®¤à¯ à®¤à¯Šà®•à¯ˆà®¯à¯à®®à¯ à®¤à®•à¯à®¤à®¿à®¯à¯à®®à¯ à®¤à®¿à®Ÿà¯à®Ÿà®®à¯, à®ªà®Ÿà®¿à®ªà¯à®ªà¯ à®®à®±à¯à®±à¯à®®à¯ à®®à®¾à®£à®µà®°à¯ à®ªà®¿à®°à®¿à®µà¯ˆà®ªà¯ à®ªà¯Šà®±à¯à®¤à¯à®¤à¯ à®®à®¾à®±à¯à®ªà®Ÿà¯à®®à¯.",
    officialUrl: "https://scholarships.gov.in/",
    lastVerified: LAST_VERIFIED
  },
  {
    id: 6,
    name: "PM Vishwakarma",
    nameTa: "à®ªà®¿à®°à®¤à®¾à®©à¯ à®®à®¨à¯à®¤à®¿à®°à®¿ à®µà®¿à®¸à¯à®µà®•à®°à¯à®®à®¾ à®¤à®¿à®Ÿà¯à®Ÿà®®à¯",
    category: "Employment and Skills",
    description: "Support for eligible traditional artisans and craftspeople through recognition, skill training, toolkit incentives and affordable credit.",
    descriptionTa: "à®ªà®¾à®°à®®à¯à®ªà®°à®¿à®¯ à®•à¯ˆà®µà®¿à®©à¯ˆà®žà®°à¯à®•à®³à¯à®•à¯à®•à¯ à®…à®™à¯à®•à¯€à®•à®¾à®°à®®à¯, à®¤à®¿à®±à®©à¯ à®ªà®¯à®¿à®±à¯à®šà®¿, à®•à®°à¯à®µà®¿à®•à®³à¯ à®µà®¾à®™à¯à®•à¯à®µà®¤à®±à¯à®•à®¾à®© à®Šà®•à¯à®•à®¤à¯à®¤à¯Šà®•à¯ˆ à®®à®±à¯à®±à¯à®®à¯ à®•à®Ÿà®©à¯ à®‰à®¤à®µà®¿ à®µà®´à®™à¯à®•à¯à®®à¯ à®¤à®¿à®Ÿà¯à®Ÿà®®à¯.",
    benefits: "Eligible benefits include toolkit incentive up to INR 15,000, training stipend of INR 500 per day and collateral-free loans in two tranches up to INR 3 lakh at a concessional interest rate.",
    benefitsTa: "à®¤à®•à¯à®¤à®¿à®¯à¯à®³à¯à®³ à®ªà®¯à®©à®¾à®³à®¿à®•à®³à¯à®•à¯à®•à¯ à®°à¯‚.15,000 à®µà®°à¯ˆ à®•à®°à¯à®µà®¿à®•à®³à¯ à®Šà®•à¯à®•à®¤à¯à®¤à¯Šà®•à¯ˆ, à®ªà®¯à®¿à®±à¯à®šà®¿à®¯à®¿à®©à¯à®ªà¯‹à®¤à¯ à®¤à®¿à®©à®®à¯à®®à¯ à®°à¯‚.500 à®®à®±à¯à®±à¯à®®à¯ à®šà®²à¯à®•à¯ˆ à®µà®Ÿà¯à®Ÿà®¿à®¯à®¿à®²à¯ à®‡à®°à®£à¯à®Ÿà¯ à®¤à®µà®£à¯ˆà®•à®³à®¾à®• à®°à¯‚.3 à®²à®Ÿà¯à®šà®®à¯ à®µà®°à¯ˆ à®ªà®¿à®£à¯ˆà®¯à®¿à®²à¯à®²à®¾ à®•à®Ÿà®©à¯ à®•à®¿à®Ÿà¯ˆà®•à¯à®•à®²à®¾à®®à¯.",
    officialUrl: "https://pmvishwakarma.gov.in/",
    lastVerified: LAST_VERIFIED
  },
  {
    id: 7,
    name: "PM SVANidhi",
    nameTa: "à®ªà®¿à®°à®¤à®¾à®©à¯ à®®à®¨à¯à®¤à®¿à®°à®¿ à®¸à¯à®µà®¨à®¿à®¤à®¿ à®¤à®¿à®Ÿà¯à®Ÿà®®à¯",
    category: "Small Business",
    description: "Collateral-free working capital loan support for eligible street vendors to support their businesses.",
    descriptionTa: "à®¤à¯†à®°à¯à®µà¯‹à®° à®µà®¿à®¯à®¾à®ªà®¾à®°à®¿à®•à®³à¯ à®¤à®™à¯à®•à®³à¯ à®¤à¯Šà®´à®¿à®²à¯ˆ à®®à¯‡à®®à¯à®ªà®Ÿà¯à®¤à¯à®¤à¯à®µà®¤à®±à¯à®•à®¾à®• à®¤à®•à¯à®¤à®¿à®¯à®¿à®©à¯ à®…à®Ÿà®¿à®ªà¯à®ªà®Ÿà¯ˆà®¯à®¿à®²à¯ à®ªà®¿à®£à¯ˆà®¯à®¿à®²à¯à®²à®¾ à®¨à®Ÿà¯ˆà®®à¯à®±à¯ˆ à®®à¯‚à®²à®¤à®©à®•à¯ à®•à®Ÿà®©à¯ à®‰à®¤à®µà®¿ à®ªà¯†à®±à®²à®¾à®®à¯.",
    benefits: "Progressive loan tranches of up to INR 15,000, INR 25,000 and INR 50,000, subject to scheme conditions. Other incentives may apply.",
    benefitsTa: "à®¤à®¿à®Ÿà¯à®Ÿ à®µà®¿à®¤à®¿à®•à®³à¯à®•à¯à®•à¯ à®‰à®Ÿà¯à®ªà®Ÿà¯à®Ÿà¯ à®°à¯‚.15,000, à®°à¯‚.25,000 à®®à®±à¯à®±à¯à®®à¯ à®°à¯‚.50,000 à®µà®°à¯ˆ à®ªà®Ÿà®¿à®ªà¯à®ªà®Ÿà®¿à®¯à®¾à®•à®•à¯ à®•à®Ÿà®©à¯ à®‰à®¤à®µà®¿ à®•à®¿à®Ÿà¯ˆà®•à¯à®•à®²à®¾à®®à¯. à®ªà®¿à®± à®šà®²à¯à®•à¯ˆà®•à®³à¯à®®à¯ à®ªà¯Šà®°à¯à®¨à¯à®¤à®²à®¾à®®à¯.",
    officialUrl: "https://pmsvanidhi.mohua.gov.in/",
    lastVerified: LAST_VERIFIED
  }
];

// ==========================================
// 2. TEXT NORMALIZATION
// ==========================================

function normalizeText(text) {
  return String(text || "")
    .toLowerCase()
    .normalize("NFKC")
    .replace(/[^\p{L}\p{M}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function getWords(text) {
  return normalizeText(text).split(" ").filter(Boolean);
}

function containsPhrase(question, phrase) {
  const normalizedQuestion = ` ${normalizeText(question)} `;
  const normalizedPhrase = ` ${normalizeText(phrase)} `;

  return normalizedQuestion.includes(normalizedPhrase);
}

// ==========================================
// 3. SCHEME MATCHING DATA
// ==========================================

const intents = [
  {
    schemeId: 1,
    phrases: [
      "pm kisan",
      "pmkisan",
      "kisan samman nidhi",
      "farmer",
      "farmers",
      "farmer assistance",
      "farmer financial assistance",
      "financial help for farmers",
      "money for farmers",
      "income support for farmers",
      "agriculture financial support",
      "government help for farmers",
      "farmer income support",
      "farmer payment",
      "farmer installment",
      "farming assistance",
      "help with farming",
      "agriculture scheme",
      "agricultural scheme",
      "vivasayigalukku udhavi",
      "vivasayathukku udhavi",
      "vivasayi panam",
      "vivasayi thittam",
      "vivasayigalukku panam",
      "uzhavar udhavi",
      "à®µà®¿à®µà®šà®¾à®¯à®¿à®•à®³à¯à®•à¯à®•à¯ à®‰à®¤à®µà®¿",
      "à®µà®¿à®µà®šà®¾à®¯à®¤à¯à®¤à®¿à®±à¯à®•à¯ à®‰à®¤à®µà®¿",
      "à®µà®¿à®µà®šà®¾à®¯à®¿à®•à®³à¯à®•à¯à®•à¯ à®ªà®£à®®à¯",
      "à®µà®¿à®µà®šà®¾à®¯à®¿ à®¤à®¿à®Ÿà¯à®Ÿà®®à¯",
      "à®µà®¿à®µà®šà®¾à®¯ à®¨à®¿à®¤à®¿à®¯à¯à®¤à®µà®¿",
      "à®‰à®´à®µà®°à¯ à®‰à®¤à®µà®¿"
    ],
    keywords: [
      "kisan",
      "farmer",
      "farmers",
      "farming",
      "agriculture",
      "agricultural",
      "cultivator",
      "cultivators",
      "vivasayi",
      "vivasayigal",
      "vivasayam",
      "uzhavar",
      "à®•à®¿à®šà®¾à®©à¯",
      "à®µà®¿à®µà®šà®¾à®¯à®¿",
      "à®µà®¿à®µà®šà®¾à®¯à®¿à®•à®³à¯",
      "à®µà®¿à®µà®šà®¾à®¯à®®à¯",
      "à®‰à®´à®µà®°à¯"
    ]
  },
  {
    schemeId: 2,
    phrases: [
      "ayushman bharat",
      "ayushman card",
      "pm jay",
      "pmjay",
      "health insurance",
      "medical insurance",
      "government health insurance",
      "hospital treatment assistance",
      "medical expenses help",
      "financial help for treatment",
      "free hospital treatment",
      "healthcare support",
      "medical coverage",
      "health card",
      "maruthuva udhavi",
      "maruthuva kaapidu",
      "maruthuva selavu",
      "maruthuva card",
      "à®®à®°à¯à®¤à¯à®¤à¯à®µ à®‰à®¤à®µà®¿",
      "à®®à®°à¯à®¤à¯à®¤à¯à®µ à®•à®¾à®ªà¯à®ªà¯€à®Ÿà¯",
      "à®®à®°à¯à®¤à¯à®¤à¯à®µà®•à¯ à®•à®¾à®ªà¯à®ªà¯€à®Ÿà¯",
      "à®®à®°à¯à®¤à¯à®¤à¯à®µ à®šà¯†à®²à®µà¯",
      "à®®à®°à¯à®¤à¯à®¤à¯à®µà®®à®©à¯ˆ à®šà¯†à®²à®µà¯",
      "à®®à®°à¯à®¤à¯à®¤à¯à®µ à®šà®¿à®•à®¿à®šà¯à®šà¯ˆ",
      "à®®à®°à¯à®¤à¯à®¤à¯à®µ à®…à®Ÿà¯à®Ÿà¯ˆ",
      "à®‰à®Ÿà®²à¯à®¨à®² à®‰à®¤à®µà®¿"
    ],
    keywords: [
      "ayushman",
      "healthcare",
      "health",
      "hospital",
      "medical",
      "treatment",
      "maruthuva",
      "maruthuvam",
      "sigichai",
      "à®®à®°à¯à®¤à¯à®¤à¯à®µà®®à¯",
      "à®®à®°à¯à®¤à¯à®¤à¯à®µà®®à®©à¯ˆ",
      "à®šà®¿à®•à®¿à®šà¯à®šà¯ˆ",
      "à®•à®¾à®ªà¯à®ªà¯€à®Ÿà¯",
      "à®‰à®Ÿà®²à¯à®¨à®²à®®à¯"
    ]
  },
  {
    schemeId: 3,
    phrases: [
      "ujjwala yojana",
      "pm ujjwala",
      "ujjwala scheme",
      "lpg connection",
      "gas connection",
      "cooking gas connection",
      "gas connection assistance",
      "government gas scheme",
      "free gas connection",
      "gas for poor families",
      "cooking gas assistance",
      "samayal erivayu",
      "samayal gas",
      "pengalukku udhavi",
      "pengal thittam",
      "gas inaippu",
      "samayal gas inaippu",
      "pengalukku gas",
      "à®ªà¯†à®£à¯à®•à®³à¯à®•à¯à®•à¯ à®‰à®¤à®µà®¿",
      "à®ªà¯†à®£à¯à®•à®³à¯ à®¤à®¿à®Ÿà¯à®Ÿà®®à¯",
      "à®Žà®°à®¿à®µà®¾à®¯à¯ à®‡à®£à¯ˆà®ªà¯à®ªà¯",
      "à®šà®®à¯ˆà®¯à®²à¯ à®Žà®°à®¿à®µà®¾à®¯à¯",
      "à®šà®®à¯ˆà®¯à®²à¯ à®Žà®°à®¿à®µà®¾à®¯à¯ à®‡à®£à¯ˆà®ªà¯à®ªà¯",
      "à®‰à®œà¯à®µà®¾à®²à®¾ à®¤à®¿à®Ÿà¯à®Ÿà®®à¯",
      "à®ªà¯†à®£à¯à®•à®³à¯à®•à¯à®•à®¾à®© à®¤à®¿à®Ÿà¯à®Ÿà®®à¯",
      "à®•à¯‡à®¸à¯ à®‡à®£à¯ˆà®ªà¯à®ªà¯"
    ],
    keywords: [
      "ujjwala",
      "lpg",
      "samayal",
      "erivayu",
      "à®Žà®°à®¿à®µà®¾à®¯à¯",
      "à®‰à®œà¯à®µà®¾à®²à®¾"
    ]
  },
  {
    schemeId: 4,
    phrases: [
      "fasal bima",
      "pmfby",
      "crop insurance",
      "crop damage",
      "crop damage insurance",
      "crop loss",
      "crop loss insurance",
      "crop loss assistance",
      "insurance for farmers",
      "farmer crop protection",
      "natural disaster crop loss",
      "farmer",
      "farmers",
      "agriculture scheme",
      "agricultural scheme",
      "farming assistance",
      "payir kaapidu",
      "vivasaya kaapidu",
      "payir insurance",
      "payir damage",
      "payir izhappu",
      "à®ªà®¯à®¿à®°à¯ à®•à®¾à®ªà¯à®ªà¯€à®Ÿà¯",
      "à®ªà®¯à®¿à®°à¯ à®šà¯‡à®¤à®®à¯",
      "à®ªà®¯à®¿à®°à¯ à®‡à®´à®ªà¯à®ªà¯",
      "à®µà®¿à®µà®šà®¾à®¯ à®•à®¾à®ªà¯à®ªà¯€à®Ÿà¯",
      "à®ªà®¯à®¿à®°à¯ à®ªà®¾à®¤à¯à®•à®¾à®ªà¯à®ªà¯",
      "à®ªà®¯à®¿à®°à¯ à®‡à®´à®ªà¯à®ªà¯€à®Ÿà¯",
      "à®µà®¿à®µà®šà®¾à®¯à®¿",
      "à®µà®¿à®µà®šà®¾à®¯à®¿à®•à®³à¯"
    ],
    keywords: [
      "pmfby",
      "fasal",
      "crop",
      "farmer",
      "farmers",
      "farming",
      "agriculture",
      "agricultural",
      "payir",
      "à®ªà®¯à®¿à®°à¯",
      "à®µà®¿à®µà®šà®¾à®¯à®¿",
      "à®µà®¿à®µà®šà®¾à®¯à®¿à®•à®³à¯",
      "à®µà®¿à®µà®šà®¾à®¯à®®à¯"
    ]
  },
  {
    schemeId: 5,
    phrases: [
      "student scholarship",
      "scholarship",
      "scholarships",
      "scholarship for students",
      "college scholarship",
      "school scholarship",
      "education financial assistance",
      "education support",
      "scholarship portal",
      "national scholarship",
      "student financial help",
      "college fees assistance",
      "kalvi udhavi",
      "maanavar udhavi",
      "padippukku udhavi",
      "kalvi uthavithogai",
      "à®®à®¾à®£à®µà®°à¯ à®‰à®¤à®µà®¿",
      "à®®à®¾à®£à®µà®°à¯à®•à®³à¯à®•à¯à®•à¯ à®‰à®¤à®µà®¿",
      "à®•à®²à¯à®µà®¿ à®‰à®¤à®µà®¿",
      "à®•à®²à¯à®µà®¿ à®‰à®¤à®µà®¿à®¤à¯à®¤à¯Šà®•à¯ˆ",
      "à®•à®²à¯à®²à¯‚à®°à®¿ à®‰à®¤à®µà®¿à®¤à¯à®¤à¯Šà®•à¯ˆ",
      "à®ªà®Ÿà®¿à®ªà¯à®ªà¯à®•à¯à®•à¯ à®‰à®¤à®µà®¿",
      "à®ªà®³à¯à®³à®¿ à®‰à®¤à®µà®¿à®¤à¯à®¤à¯Šà®•à¯ˆ"
    ],
    keywords: [
      "scholarship",
      "scholarships",
      "student",
      "students",
      "education",
      "school",
      "college",
      "maanavar",
      "kalvi",
      "à®®à®¾à®£à®µà®°à¯",
      "à®®à®¾à®£à®µà®°à¯à®•à®³à¯",
      "à®•à®²à¯à®µà®¿"
    ]
  },
  {
    schemeId: 6,
    phrases: [
      "pm vishwakarma",
      "vishwakarma yojana",
      "artisan support",
      "craftsman assistance",
      "traditional artisan loan",
      "artisan training",
      "toolkit assistance",
      "skill training",
      "skill training and financial support",
      "skill training for artisans",
      "carpenter government scheme",
      "carpenter scheme",
      "carpenter support",
      "blacksmith assistance",
      "thatcher scheme",
      "tailor government scheme",
      "kai vinai udhavi",
      "thozhil payirchi",
      "à®•à¯ˆà®µà®¿à®©à¯ˆà®žà®°à¯ à®‰à®¤à®µà®¿",
      "à®•à¯ˆà®µà®¿à®©à¯ˆ à®¤à¯Šà®´à®¿à®²à¯",
      "à®¤à¯Šà®´à®¿à®²à¯ à®ªà®¯à®¿à®±à¯à®šà®¿",
      "à®•à®°à¯à®µà®¿à®•à®³à¯ à®‰à®¤à®µà®¿",
      "à®µà®¿à®¸à¯à®µà®•à®°à¯à®®à®¾ à®¤à®¿à®Ÿà¯à®Ÿà®®à¯",
      "à®¤à®šà¯à®šà®°à¯ à®‰à®¤à®µà®¿",
      "à®¤à¯ˆà®¯à®²à¯ à®¤à¯Šà®´à®¿à®²à¯ à®‰à®¤à®µà®¿"
    ],
    keywords: [
      "vishwakarma",
      "artisan",
      "craftsman",
      "carpenter",
      "blacksmith",
      "tailor",
      "à®•à¯ˆà®µà®¿à®©à¯ˆà®žà®°à¯",
      "à®µà®¿à®¸à¯à®µà®•à®°à¯à®®à®¾"
    ]
  },
  {
    schemeId: 7,
    phrases: [
      "pm svanidhi",
      "svanidhi scheme",
      "street vendor",
      "street vendors",
      "street vendor loan",
      "street vendor assistance",
      "small business loan",
      "small street business loan",
      "loan for my street business",
      "loan for street business",
      "street business loan",
      "loan for my small street business",
      "working capital loan for street vendors",
      "loan for roadside business",
      "enakku theruvora kadaikku kadan venum",
      "theruvora kadaikku kadan venum",
      "theruvora kadai loan",
      "theruvora viyabaram loan",
      "small business financial help",
      "financial help for my small business",
      "financial assistance for my small business",
      "small business needs a loan",
      "loan for my small business",
      "\u0b8e\u0ba9\u0b95\u0bcd\u0b95\u0bc1\u0020\u0ba4\u0bc6\u0bb0\u0bc1\u0bb5\u0bcb\u0bb0\u0020\u0b95\u0b9f\u0bc8\u0b95\u0bcd\u0b95\u0bc1\u0020\u0b95\u0b9f\u0ba9\u0bcd\u0020\u0bb5\u0bc7\u0ba3\u0bcd\u0b9f\u0bc1\u0bae\u0bcd",
      "\u0ba4\u0bc6\u0bb0\u0bc1\u0bb5\u0bcb\u0bb0\u0020\u0b95\u0b9f\u0bc8\u0b95\u0bcd\u0b95\u0bc1\u0020\u0b95\u0b9f\u0ba9\u0bcd",
      "\u0ba4\u0bc6\u0bb0\u0bc1\u0bb5\u0bcb\u0bb0\u0020\u0bb5\u0bbf\u0baf\u0bbe\u0baa\u0bbe\u0bb0\u0020\u0b95\u0b9f\u0ba9\u0bcd",
      "\u0b9a\u0bbf\u0bb1\u0bc1\u0020\u0bb5\u0bbf\u0baf\u0bbe\u0baa\u0bbe\u0bb0\u0ba4\u0bcd\u0ba4\u0bbf\u0bb1\u0bcd\u0b95\u0bc1\u0020\u0b95\u0b9f\u0ba9\u0bcd\u0020\u0bb5\u0bc7\u0ba3\u0bcd\u0b9f\u0bc1\u0bae\u0bcd",
      "hawker loan",
      "roadside shop loan",
      "small vendor loan",
      "street seller assistance",
      "vending business support",
      "theruvora viyabari",
      "siru viyabaram",
      "à®µà®¿à®¯à®¾à®ªà®¾à®°à®¿ à®•à®Ÿà®©à¯",
      "à®¤à¯†à®°à¯à®µà¯‹à®° à®µà®¿à®¯à®¾à®ªà®¾à®°à®¿",
      "à®šà®¿à®±à¯ à®µà®¿à®¯à®¾à®ªà®¾à®°à®®à¯",
      "à®¤à¯†à®°à¯à®µà¯‹à®° à®•à®Ÿà¯ˆ",
      "à®µà®¿à®¯à®¾à®ªà®¾à®°à®¤à¯à®¤à®¿à®±à¯à®•à¯ à®•à®Ÿà®©à¯",
      "à®šà®¿à®±à¯ à®¤à¯Šà®´à®¿à®²à¯ à®•à®Ÿà®©à¯"
    ],
    keywords: [
      "svanidhi",
      "vendor",
      "vendors",
      "hawker",
      "viyabari",
      "à®µà®¿à®¯à®¾à®ªà®¾à®°à®¿",
      "à®µà®¿à®¯à®¾à®ªà®¾à®°à®¿à®•à®³à¯"
    ]
  }
];

// ==========================================
// 4. LANGUAGE DETECTION
// ==========================================

function detectLanguage(message, requestedLanguage = "") {
  const containsTamil = /[\u0B80-\u0BFF]/.test(message);

  const tanglishWords = [
    "vivasayi",
    "vivasayigal",
    "vivasayathukku",
    "vivasayigalukku",
    "vivasayam",
    "pengal",
    "pengalukku",
    "penkal",
    "maruthuva",
    "maruthuvam",
    "udhavi",
    "venum",
    "irukku",
    "enakku",
    "thittam",
    "uzhavar",
    "kaapidu",
    "kidaikkuma",
    "kudumbam",
    "samayal",
    "erivayu",
    "panam",
    "epdi",
    "eppadi",
    "enna",
    "thevai",
    "vazhi",
    "kalvi",
    "maanavar",
    "padippu",
    "viyabari",
    "payir",
    "izhappu",
    "thozhil",
    "kadan",
    "vivasaayi"
  ];

  const words = getWords(message);
  const isTanglish = tanglishWords.some(word => words.includes(word));

  const requested = String(requestedLanguage).toLowerCase();

  if (containsTamil || isTanglish) {
    return "ta";
  }

  if (["ta", "tamil", "à®¤à®®à®¿à®´à¯"].includes(requested)) {
    return "ta";
  }

  return "en";
}

// ==========================================
// 5. IMPROVED SCHEME MATCHING - VERSION 3.3
// ==========================================

function matchSchemes(question) {
  const questionWords = getWords(question);
  const results = [];

  intents.forEach(intent => {
    let phraseScore = 0;
    const matchedKeywords = new Set();

    // Exact phrase matching
    intent.phrases.forEach(phrase => {
      if (containsPhrase(question, phrase)) {
        phraseScore += 5;
      }
    });

    // Individual keyword matching
    intent.keywords.forEach(keyword => {
      const normalizedKeyword = normalizeText(keyword);

      if (questionWords.includes(normalizedKeyword)) {
        matchedKeywords.add(normalizedKeyword);
      }
    });

    // Each meaningful keyword contributes 2 points.
    // One strong keyword is now sufficient.
    const keywordScore = matchedKeywords.size * 2;

    const totalScore = phraseScore + keywordScore;

    if (totalScore >= 2) {
      const scheme = schemes.find(
        item => item.id === intent.schemeId
      );

      if (scheme) {
        results.push({
          scheme,
          score: totalScore
        });
      }
    }
  });

  return results.sort((a, b) => b.score - a.score);
}

// ==========================================
// 6. ANSWER GENERATION
// ==========================================

function generateAnswer(matches, language) {
  if (matches.length === 0) {
    return language === "ta"
      ? "à®‰à®™à¯à®•à®³à¯ à®•à¯‡à®³à¯à®µà®¿à®•à¯à®•à¯ à®ªà¯Šà®°à¯à®¤à¯à®¤à®®à®¾à®© à®¤à®¿à®Ÿà¯à®Ÿà®¤à¯à®¤à¯ˆ à®‡à®ªà¯à®ªà¯‹à®¤à¯ à®•à®£à¯à®Ÿà®±à®¿à®¯ à®®à¯à®Ÿà®¿à®¯à®µà®¿à®²à¯à®²à¯ˆ. à®¤à®¯à®µà¯à®šà¯†à®¯à¯à®¤à¯ à®‰à®™à¯à®•à®³à¯ à®¤à¯‡à®µà¯ˆà®¯à¯ˆà®ªà¯ à®ªà®±à¯à®±à®¿ à®®à¯‡à®²à¯à®®à¯ à®µà®¿à®µà®°à®¿à®•à¯à®•à®µà¯à®®à¯. à®‰à®¤à®¾à®°à®£à®®à®¾à®•, à®µà®¿à®µà®šà®¾à®¯ à®‰à®¤à®µà®¿, à®ªà®¯à®¿à®°à¯ à®•à®¾à®ªà¯à®ªà¯€à®Ÿà¯, à®•à®²à¯à®µà®¿ à®‰à®¤à®µà®¿, à®®à®°à¯à®¤à¯à®¤à¯à®µ à®‰à®¤à®µà®¿ à®…à®²à¯à®²à®¤à¯ à®šà®¿à®±à¯ à®¤à¯Šà®´à®¿à®²à¯ à®•à®Ÿà®©à¯ à®ªà®±à¯à®±à®¿ à®•à¯‡à®Ÿà¯à®•à®²à®¾à®®à¯."
      : "I couldn't confidently identify a matching government scheme. Please explain your need in more detail. You can ask about farmer assistance, crop insurance, scholarships, healthcare, artisan support or small business loans.";
  }

  let answer = language === "ta"
    ? "à®‰à®™à¯à®•à®³à¯ à®•à¯‡à®³à¯à®µà®¿à®•à¯à®•à¯ à®ªà¯Šà®°à¯à®¤à¯à®¤à®®à®¾à®© à®…à®°à®šà¯ à®¤à®¿à®Ÿà¯à®Ÿà®™à¯à®•à®³à¯ˆà®•à¯ à®•à®£à¯à®Ÿà®±à®¿à®¨à¯à®¤à¯à®³à¯à®³à¯‡à®©à¯.\n\n"
    : "I found government schemes that may be relevant to your question.\n\n";

  matches.forEach(({ scheme }) => {
    if (language === "ta") {
      answer += `à®¤à®¿à®Ÿà¯à®Ÿà®®à¯: ${scheme.nameTa}\n`;
      answer += `à®µà®¿à®³à®•à¯à®•à®®à¯: ${scheme.descriptionTa}\n`;
      answer += `à®¨à®©à¯à®®à¯ˆà®•à®³à¯: ${scheme.benefitsTa}\n`;
      answer += `à®…à®¤à®¿à®•à®¾à®°à®ªà¯à®ªà¯‚à®°à¯à®µ à®‡à®£à¯ˆà®¯à®¤à®³à®®à¯: ${scheme.officialUrl}\n`;
      answer += `à®•à®Ÿà¯ˆà®šà®¿à®¯à®¾à®• à®šà®°à®¿à®ªà®¾à®°à¯à®¤à¯à®¤ à®¤à¯‡à®¤à®¿: ${scheme.lastVerified}\n\n`;
    } else {
      answer += `Scheme: ${scheme.name}\n`;
      answer += `Description: ${scheme.description}\n`;
      answer += `Benefits: ${scheme.benefits}\n`;
      answer += `Official website: ${scheme.officialUrl}\n`;
      answer += `Last checked: ${scheme.lastVerified}\n\n`;
    }
  });

  answer += language === "ta"
    ? "à®µà®¿à®£à¯à®£à®ªà¯à®ªà®¿à®ªà¯à®ªà®¤à®±à¯à®•à¯ à®®à¯à®©à¯ à®…à®¤à®¿à®•à®¾à®°à®ªà¯à®ªà¯‚à®°à¯à®µ à®‡à®£à¯ˆà®¯à®¤à®³à®¤à¯à®¤à®¿à®²à¯ à®‰à®™à¯à®•à®³à¯ à®¤à®•à¯à®¤à®¿à®¯à¯ˆà®¯à¯à®®à¯ à®¤à®±à¯à®ªà¯‹à®¤à¯ˆà®¯ à®¤à®¿à®Ÿà¯à®Ÿ à®µà®¿à®¤à®¿à®®à¯à®±à¯ˆà®•à®³à¯ˆà®¯à¯à®®à¯ à®šà®°à®¿à®ªà®¾à®°à¯à®•à¯à®•à®µà¯à®®à¯. à®¤à®¿à®Ÿà¯à®Ÿà®ªà¯ à®ªà¯Šà®°à¯à®¤à¯à®¤à®®à¯ à®Žà®©à¯à®ªà®¤à¯ à®¤à®•à¯à®¤à®¿ à®‰à®±à¯à®¤à®¿à®ªà¯à®ªà®Ÿà¯à®¤à¯à®¤à®²à¯ à®…à®²à¯à®²."
    : "Before applying, verify your eligibility and current scheme rules through the official government website. A scheme match does not confirm your eligibility.";

  return answer;
}

// ==========================================
// 7. HOME ROUTE
// ==========================================

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "frontend", "dist", "index.html"));
});

// ==========================================
// 8. HEALTH CHECK
// ==========================================

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    status: "healthy",
    service: "VoiceSakhi Backend",
    version: "3.4",
    totalSchemes: schemes.length
  });
});

// ==========================================
// 9. GET ALL SCHEMES
// ==========================================

app.get("/api/schemes", (req, res) => {
  let filteredSchemes = [...schemes];

  const category = String(req.query.category || "").trim();
  const query = normalizeText(req.query.q || "");

  if (category) {
    filteredSchemes = filteredSchemes.filter(
      scheme => scheme.category.toLowerCase() === category.toLowerCase()
    );
  }

  if (query) {
    filteredSchemes = filteredSchemes.filter(scheme => {
      const searchable = normalizeText([
        scheme.name,
        scheme.nameTa,
        scheme.category,
        scheme.description,
        scheme.descriptionTa,
        scheme.benefits,
        scheme.benefitsTa
      ].join(" "));

      return searchable.includes(query);
    });
  }

  res.json({
    success: true,
    count: filteredSchemes.length,
    schemes: filteredSchemes
  });
});

// ==========================================
// 10. GET SCHEME CATEGORIES
// ==========================================

app.get("/api/categories", (req, res) => {
  const categories = [...new Set(
    schemes.map(scheme => scheme.category)
  )];

  res.json({
    success: true,
    count: categories.length,
    categories
  });
});

// ==========================================
// 11. GET SCHEME BY ID
// ==========================================

app.get("/api/schemes/:id", (req, res) => {
  const scheme = schemes.find(
    item => item.id === Number(req.params.id)
  );

  if (!scheme) {
    return res.status(404).json({
      success: false,
      message: "Scheme not found"
    });
  }

  res.json({
    success: true,
    scheme
  });
});

// ==========================================
// 12. CHAT API
// ==========================================

app.post("/api/chat", (req, res) => {
  const message = req.body.message || req.body.question || "";

  if (typeof message !== "string" || !message.trim()) {
    return res.status(400).json({
      success: false,
      message: "Please enter a question."
    });
  }

  if (message.length > 2000) {
    return res.status(400).json({
      success: false,
      message: "Please keep your question under 2000 characters."
    });
  }

  const language = detectLanguage(
    message,
    req.body.language
  );

  const matches = matchSchemes(message);
  const answer = generateAnswer(matches, language);

  const matchedSchemes = matches.map(({ scheme, score }) => ({
    ...scheme,
    matchScore: score
  }));

  res.json({
    success: true,
    language,
    answer,
    schemes: matchedSchemes,
    matchCount: matchedSchemes.length,
    categories: [...new Set(
      matchedSchemes.map(item => item.category)
    )],
    understanding: {
      method: "weighted-phrase-and-keyword-matching-v3.3",
      matched: matchedSchemes.length > 0,
      confidence: matches.length === 0
        ? "low"
        : matches[0].score >= 5
          ? "high"
          : matches[0].score >= 2
            ? "medium"
            : "low"
    },
    verified: false,
    notice: language === "ta"
      ? "à®‡à®¤à¯ à®’à®°à¯ à®¤à®•à®µà®²à¯ à®µà®´à®™à¯à®•à¯à®®à¯ à®®à¯à®©à¯à®®à®¾à®¤à®¿à®°à®¿. à®¤à®±à¯à®ªà¯‹à®¤à¯ˆà®¯ à®¤à®•à¯à®¤à®¿, à®µà®¿à®£à¯à®£à®ªà¯à®ªà®¤à¯ à®¤à¯‡à®¤à®¿à®•à®³à¯ à®®à®±à¯à®±à¯à®®à¯ à®¤à®¿à®Ÿà¯à®Ÿ à®µà®¿à®¤à®¿à®•à®³à¯ˆ à®…à®¤à®¿à®•à®¾à®°à®ªà¯à®ªà¯‚à®°à¯à®µ à®‡à®£à¯ˆà®¯à®¤à®³à®¤à¯à®¤à®¿à®²à¯ à®šà®°à®¿à®ªà®¾à®°à¯à®•à¯à®•à®µà¯à®®à¯."
      : "This is an informational prototype. Verify current eligibility, application dates and scheme rules through the official government website."
  });
});


// ==========================================
// 13. TEXT-TO-SPEECH API (gTTS)
// ==========================================

app.post("/api/tts", (req, res) => {
  const text = req.body.text;
  const language = String(req.body.language || "ta").toLowerCase();

  if (typeof text !== "string" || !text.trim()) {
    return res.status(400).json({
      success: false,
      message: "Please provide text to convert into speech."
    });
  }

  if (text.length > 2000) {
    return res.status(400).json({
      success: false,
      message: "Speech text must be 2000 characters or fewer."
    });
  }

  if (!["ta", "en"].includes(language)) {
    return res.status(400).json({
      success: false,
      message: "Supported speech languages are Tamil (ta) and English (en)."
    });
  }

  const pythonScript = [
    "import sys, json",
    "from io import BytesIO",
    "from gtts import gTTS",
    "payload = json.load(sys.stdin)",
    "audio = BytesIO()",
    "gTTS(text=payload['text'], lang=payload['language'], slow=False).write_to_fp(audio)",
    "sys.stdout.buffer.write(audio.getvalue())"
  ].join("\n");

  const pythonCommand = process.env.PYTHON_COMMAND ||
    (process.platform === "win32" ? "py" : "python3");

  const pythonArgs = process.platform === "win32" && !process.env.PYTHON_COMMAND
    ? ["-3", "-c", pythonScript]
    : ["-c", pythonScript];

  let completed = false;
  const audioChunks = [];
  let audioSize = 0;

  const python = spawn(pythonCommand, pythonArgs, {
    windowsHide: true,
    stdio: ["pipe", "pipe", "pipe"]
  });

  let pythonError = "";

  const timeout = setTimeout(() => {
    if (!completed) {
      completed = true;
      python.kill();
      res.status(504).json({
        success: false,
        message: "Tamil speech generation took too long. Please try again."
      });
    }
  }, 30000);

  python.stdout.on("data", chunk => {
    audioSize += chunk.length;

    if (audioSize > 10 * 1024 * 1024) {
      python.kill();
      return;
    }

    audioChunks.push(chunk);
  });

  python.stderr.on("data", chunk => {
    pythonError += chunk.toString();
  });

  python.on("error", error => {
    if (completed) return;
    completed = true;
    clearTimeout(timeout);

    console.error("Python TTS process error:", error.message);

    res.status(500).json({
      success: false,
      message: "Could not start Python. Make sure Python and gTTS are installed."
    });
  });

  python.on("close", code => {
    if (completed) return;
    completed = true;
    clearTimeout(timeout);

    if (code !== 0 || audioChunks.length === 0 || audioSize > 10 * 1024 * 1024) {
      console.error("gTTS generation failed:", pythonError || `Exit code ${code}`);

      return res.status(500).json({
        success: false,
        message: "Tamil audio generation failed. Check that gTTS is installed for the Python used by the backend."
      });
    }

    const audioBuffer = Buffer.concat(audioChunks);

    res.set({
      "Content-Type": "audio/mpeg",
      "Content-Length": audioBuffer.length,
      "Cache-Control": "no-store"
    });

    res.send(audioBuffer);
  });

  python.stdin.on("error", error => {
    console.error("Could not send text to Python TTS:", error.message);
  });

  python.stdin.end(JSON.stringify({
    text: text.trim(),
    language
  }));
});

// ==========================================

// ==========================================
// PRODUCTION FRONTEND
// ==========================================
app.use(express.static(path.join(__dirname, "frontend", "dist")));

// Serve the React application for browser routes
app.use((req, res, next) => {
  if (req.method === "GET" && !req.path.startsWith("/api/")) {
    return res.sendFile(path.join(__dirname, "frontend", "dist", "index.html"));
  }
  next();
});
// 14. INVALID ROUTE
// ==========================================


app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found."
  });
});

// ==========================================
// 15. ERROR HANDLER
// ==========================================

app.use((err, req, res, next) => {
  console.error("Server error:", err.message);

  res.status(500).json({
    success: false,
    message: "Something went wrong on the server."
  });
});

// ==========================================
// 16. START SERVER
// ==========================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log("----------------------------------");
  console.log("VoiceSakhi Backend v3.4");
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`Total schemes: ${schemes.length}`);
  console.log("Weighted phrase matching enabled");
  console.log("Tamil/English gTTS endpoint enabled at /api/tts");
  console.log("English matching enabled");
  console.log("Tamil matching enabled");
  console.log("Tanglish matching enabled");
  console.log("Category filtering enabled");
  console.log("----------------------------------");
});
