const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const bcrypt = require("bcryptjs");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

function escapePdfText(text) {
  return String(text).replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

/**
 * Generates a valid, self-contained single-page PDF 1.4 buffer with clinical demo content.
 */
function buildSamplePdfBuffer({ title, category, dateLabel, patientName, lines }) {
  const contentLines = [
    "BT",
    "/F1 18 Tf",
    "50 745 Td",
    `(${escapePdfText("MediVault - Fictional Patient Record")}) Tj`,
    "/F1 14 Tf",
    "0 -30 Td",
    `(${escapePdfText(title)}) Tj`,
    "/F1 10 Tf",
    "0 -22 Td",
    `(${escapePdfText(`Patient: ${patientName}   |   Category: ${category}   |   Date: ${dateLabel}`)}) Tj`,
    "0 -22 Td",
    "(${escapePdfText('--------------------------------------------------------------------------')}) Tj",
  ];

  // Replace literal template above cleanly:
  contentLines[contentLines.length - 1] = `(${escapePdfText("--------------------------------------------------------------------------")}) Tj`;

  for (const line of lines) {
    contentLines.push("0 -18 Td");
    contentLines.push(`(${escapePdfText(line)}) Tj`);
  }

  contentLines.push("0 -32 Td");
  contentLines.push(
    `(${escapePdfText("Notice: Fictional demonstration data generated for MediVault local MVP.")}) Tj`
  );
  contentLines.push("ET");

  const streamBody = contentLines.join("\n");
  const objects = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
    "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n",
    `4 0 obj\n<< /Length ${Buffer.byteLength(streamBody, "ascii")} >>\nstream\n${streamBody}\nendstream\nendobj\n`,
    "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
  ];

  let pdf = "%PDF-1.4\n";
  const offsets = [0];

  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, "ascii"));
    pdf += obj;
  }

  const xrefStart = Buffer.byteLength(pdf, "ascii");
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;

  return Buffer.from(pdf, "ascii");
}

async function main() {
  const demoEmail = "claire.bennett@medivault.demo";
  const demoPassword = "MediVaultDemo1!";
  const demoName = "Claire Bennett";

  let patient = await prisma.patient.findUnique({
    where: { email: demoEmail },
  });

  if (!patient) {
    const passwordHash = await bcrypt.hash(demoPassword, 12);
    patient = await prisma.patient.create({
      data: {
        fullName: demoName,
        email: demoEmail,
        passwordHash,
        dateOfBirth: "1993-04-18",
        phone: "(555) 014-8920",
      },
    });
    console.log("Created demo patient:", demoEmail);
  }

  const existingDocsCount = await prisma.medicalDocument.count({
    where: { patientId: patient.id },
  });

  if (existingDocsCount > 0) {
    console.log("Demo records already exist, skipping sample document creation.");
    return;
  }

  const storageBase = path.resolve(
    process.cwd(),
    process.env.STORAGE_LOCAL_DIR || "./storage/uploads"
  );
  const patientDir = path.join(storageBase, "patients", patient.id);
  await fs.mkdir(patientDir, { recursive: true });

  const sampleRecords = [
    {
      title: "Comprehensive Metabolic & Lipid Panel",
      category: "Lab Report",
      documentDate: new Date("2026-11-12T00:00:00.000Z"),
      originalName: "metabolic-lipid-panel-nov2026.pdf",
      notes: "Fasting morning blood draw at Harborview Diagnostics. All markers within reference range.",
      lines: [
        "Facility: Harborview Clinical Diagnostics (Fictional)",
        "Ordering Physician: Dr. Hannah Morales, MD",
        "Total Cholesterol: 176 mg/dL (Normal < 200)",
        "HDL Cholesterol: 62 mg/dL | LDL Cholesterol: 98 mg/dL",
        "Fasting Glucose: 89 mg/dL | HbA1c: 5.1%",
        "Summary: Routine annual metabolic screening is unremarkable.",
      ],
    },
    {
      title: "Annual Preventive Care Consultation",
      category: "Clinical Visit",
      documentDate: new Date("2026-10-04T00:00:00.000Z"),
      originalName: "annual-checkup-summary-oct2026.pdf",
      notes: "Yearly wellness examination and blood pressure review.",
      lines: [
        "Clinic: Northside Primary Care Associates (Fictional)",
        "Clinician: Dr. Hannah Morales, MD",
        "Vitals: BP 114/74 mmHg | HR 68 bpm | Temp 98.4 F",
        "Assessment: Healthy adult preventive checkup.",
        "Plan: Continue routine exercise, repeat lipid panel in 12 months.",
      ],
    },
    {
      title: "Seasonal Influenza Immunization Record",
      category: "Vaccination",
      documentDate: new Date("2026-09-19T00:00:00.000Z"),
      originalName: "influenza-vaccine-sep2026.pdf",
      notes: "Quadrivalent seasonal flu shot administered at community clinic.",
      lines: [
        "Provider: Lakeside Community Pharmacy (Fictional)",
        "Vaccine: Influenza Quadrivalent (2026-2027 Formula)",
        "Lot Number: MV-44918B | Site: Left Deltoid",
        "Reaction: None observed during 15-minute observation.",
      ],
    },
    {
      title: "Vitamin D3 Supplement Prescription",
      category: "Prescription",
      documentDate: new Date("2026-06-22T00:00:00.000Z"),
      originalName: "vitamin-d3-rx-jun2026.pdf",
      notes: "90-day supply prescribed following mild seasonal deficiency.",
      lines: [
        "Prescriber: Dr. Hannah Morales, MD",
        "Medication: Cholecalciferol (Vitamin D3) 2000 IU Capsule",
        "Directions: Take one capsule orally once daily with food.",
        "Quantity: 90 capsules | Refills: 2",
      ],
    },
    {
      title: "Chest X-Ray Screening Report",
      category: "Imaging & Radiology",
      documentDate: new Date("2026-02-08T00:00:00.000Z"),
      originalName: "chest-xray-report-feb2026.pdf",
      notes: "Pre-travel clearance imaging. Clear lungs, normal cardiomediastinal silhouette.",
      lines: [
        "Imaging Center: Cedar Ridge Radiology (Fictional)",
        "Study: Chest PA and Lateral (2 Views)",
        "Findings: Lungs are clear without focal consolidation or effusion.",
        "Impression: Normal chest radiograph.",
      ],
    },
  ];

  for (const item of sampleRecords) {
    const fileId = crypto.randomUUID();
    const storageKey = path.posix.join("patients", patient.id, `${fileId}.pdf`);
    const absPath = path.join(storageBase, storageKey);
    const buffer = buildSamplePdfBuffer({
      title: item.title,
      category: item.category,
      dateLabel: item.documentDate.toISOString().slice(0, 10),
      patientName: demoName,
      lines: item.lines,
    });

    await fs.writeFile(absPath, buffer);
    await prisma.medicalDocument.create({
      data: {
        patientId: patient.id,
        title: item.title,
        category: item.category,
        documentDate: item.documentDate,
        notes: item.notes,
        originalName: item.originalName,
        storageKey,
        mimeType: "application/pdf",
        fileSizeBytes: buffer.length,
      },
    });
  }

  console.log(`Seeded ${sampleRecords.length} fictional PDF medical records for ${demoEmail}.`);
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
