import { jsPDF } from 'jspdf';
import { BRAND_ASSETS, LAB_CONTACT, type PatientReport } from '../data/labData';

export function sanitizePdfText(input: string): string {
  return input
    .replace(/\u2013|\u2014/g, '-')
    .replace(/\u00B7/g, '|')
    .replace(/\u2018|\u2019/g, "'")
    .replace(/\u201C|\u201D/g, '"')
    .replace(/\u00B5|\u03BC/g, 'u')
    .replace(/[^\x20-\x7E\n]/g, '');
}

export function buildReportPdfFilename(patientId: string): string {
  const clean = patientId
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '');
  return `${clean || 'BDL-REPORT'}-clinical-report.pdf`;
}

async function fetchImageAsDataUrl(url: string): Promise<string | null> {
  if (typeof window === 'undefined' || typeof fetch === 'undefined') {
    return null;
  }
  try {
    const response = await fetch(url);
    if (!response.ok) return null;
    const blob = await response.blob();
    return await new Promise<string | null>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        resolve(typeof reader.result === 'string' ? reader.result : null);
      };
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export async function generateClinicalReportPdf(report: PatientReport): Promise<jsPDF> {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pageWidth = doc.internal.pageSize.getWidth(); // 210mm
  const pageHeight = doc.internal.pageSize.getHeight(); // 297mm
  const margin = 15;
  const contentWidth = pageWidth - margin * 2; // 180mm

  const [logoDataUrl, accreditationsDataUrl] = await Promise.all([
    fetchImageAsDataUrl(BRAND_ASSETS.logo),
    fetchImageAsDataUrl(BRAND_ASSETS.accreditations),
  ]);

  const drawHeader = () => {
    // Top clinical dual-accent bar
    doc.setFillColor(14, 29, 92); // #0E1D5C
    doc.rect(0, 0, pageWidth, 4.5, 'F');
    doc.setFillColor(230, 57, 32); // #E63920
    doc.rect(0, 4.5, pageWidth, 1.5, 'F');

    // Left: Official BIO DIAGNOSTICS logo (433 x 160 => 50mm x 18.5mm)
    if (logoDataUrl) {
      doc.addImage(logoDataUrl, 'PNG', margin, 11, 50, 18.5);
    } else {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(16);
      doc.setTextColor(14, 29, 92);
      doc.text('BIO DIAGNOSTICS', margin, 18);
      doc.setFontSize(8.5);
      doc.setTextColor(214, 48, 24);
      doc.text('A REFERENCE LABORATORY', margin, 23);
    }

    // Right: Laboratory center details
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(14, 29, 92);
    doc.text(sanitizePdfText(LAB_CONTACT.brandName), pageWidth - margin, 14.5, {
      align: 'right',
    });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(71, 85, 105);
    doc.text(
      'Nepal Government Approved | ISO 15189:2022 Certified Reference Lab',
      pageWidth - margin,
      19,
      { align: 'right' }
    );
    doc.text(
      'Sukedhara, Kathmandu (01-4536400) | Gwarko, Lalitpur (01-5200364)',
      pageWidth - margin,
      23.2,
      { align: 'right' }
    );
    doc.text(
      `${LAB_CONTACT.website} | ${LAB_CONTACT.email}`,
      pageWidth - margin,
      27.4,
      { align: 'right' }
    );

    // Subtle divider line
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.35);
    doc.line(margin, 33, pageWidth - margin, 33);
  };

  const drawFooter = (pageNum: number, totalPages: number) => {
    const footerTop = pageHeight - 30;
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.3);
    doc.line(margin, footerTop, pageWidth - margin, footerTop);

    // Official accreditations strip (722 x 140 => 74mm x 14.3mm)
    if (accreditationsDataUrl) {
      doc.addImage(accreditationsDataUrl, 'PNG', margin, footerTop + 3, 74, 14.3);
    } else {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(14, 29, 92);
      doc.text('10 Years Excellence | ISO 15189:2022 | ilac-MRA | QAI', margin, footerTop + 10);
    }

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.3);
    doc.setTextColor(100, 112, 135);
    doc.text(
      'Electronically verified laboratory report. Valid for clinical consultation.',
      pageWidth - margin,
      footerTop + 7.5,
      { align: 'right' }
    );
    doc.text(
      `Generated ${new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: '2-digit',
      })} | Page ${pageNum} of ${totalPages}`,
      pageWidth - margin,
      footerTop + 12.2,
      { align: 'right' }
    );
    doc.text(
      'Biodiagnostics Path Labs - Center for Advanced Laboratory Services',
      pageWidth - margin,
      footerTop + 16.8,
      { align: 'right' }
    );

    // Bottom navy strip
    doc.setFillColor(14, 29, 92);
    doc.rect(0, pageHeight - 3, pageWidth, 3, 'F');
  };

  drawHeader();

  // Report Title Row
  let cursorY = 41;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13.5);
  doc.setTextColor(14, 29, 92);
  const reportHeading =
    report.status === 'Report Ready'
      ? 'CLINICAL LABORATORY REPORT'
      : 'INTERIM LABORATORY REPORT';
  doc.text(reportHeading, margin, cursorY);

  // Status badge on right
  const isReady = report.status === 'Report Ready';
  const badgeText = isReady ? 'VERIFIED READY' : 'IN PROCESSING';
  const badgeWidth = 36;
  const badgeX = pageWidth - margin - badgeWidth;
  if (isReady) {
    doc.setFillColor(236, 253, 245);
    doc.setDrawColor(167, 243, 208);
    doc.setTextColor(21, 128, 61);
  } else {
    doc.setFillColor(255, 251, 235);
    doc.setDrawColor(253, 230, 138);
    doc.setTextColor(180, 83, 9);
  }
  doc.roundedRect(badgeX, cursorY - 5.2, badgeWidth, 7, 2, 2, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text(badgeText, badgeX + badgeWidth / 2, cursorY - 0.8, { align: 'center' });

  // Patient & Specimen Metadata Card
  cursorY += 5;
  const metaHeight = 32;
  doc.setFillColor(247, 249, 253);
  doc.setDrawColor(219, 228, 244);
  doc.setLineWidth(0.35);
  doc.roundedRect(margin, cursorY, contentWidth, metaHeight, 3, 3, 'FD');

  const leftColLabelX = margin + 4;
  const leftColValX = margin + 31;
  const rightColLabelX = margin + 94;
  const rightColValX = margin + 123;

  const drawMetaRow = (
    y: number,
    lLabel: string,
    lValue: string,
    rLabel: string,
    rValue: string
  ) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(100, 112, 135);
    doc.text(lLabel, leftColLabelX, y);
    doc.text(rLabel, rightColLabelX, y);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(17, 22, 41);
    doc.text(sanitizePdfText(lValue).slice(0, 38), leftColValX, y);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(17, 22, 41);
    doc.text(sanitizePdfText(rValue).slice(0, 38), rightColValX, y);
  };

  drawMetaRow(
    cursorY + 7.5,
    'Patient Name:',
    report.patientName,
    'Patient ID:',
    report.patientId
  );
  drawMetaRow(
    cursorY + 14.5,
    'Age / Gender:',
    report.ageGender,
    'Collected:',
    report.collectedAt
  );
  drawMetaRow(
    cursorY + 21.5,
    'Test Panel:',
    report.panelName,
    'Reported:',
    report.reportedAt
  );
  drawMetaRow(
    cursorY + 28.5,
    'Referred By:',
    report.referredBy || 'Self / Preventive Screening',
    'Lab Standard:',
    'ISO 15189:2022 | QAI'
  );

  cursorY += metaHeight + 9;

  // Clinical Biomarker Table Section Heading
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(14, 29, 92);
  doc.text('BIOMARKER INVESTIGATION RESULTS', margin, cursorY);
  cursorY += 4;

  const colWidths = [64, 28, 22, 40, 26]; // sums to 180mm
  const colXs = [
    margin,
    margin + colWidths[0],
    margin + colWidths[0] + colWidths[1],
    margin + colWidths[0] + colWidths[1] + colWidths[2],
    margin + colWidths[0] + colWidths[1] + colWidths[2] + colWidths[3],
  ];

  const drawTableHeader = (y: number) => {
    doc.setFillColor(14, 29, 92);
    doc.rect(margin, y, contentWidth, 8.5, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(255, 255, 255);
    doc.text('Biomarker / Parameter', colXs[0] + 3, y + 5.6);
    doc.text('Observed', colXs[1] + 2, y + 5.6);
    doc.text('Unit', colXs[2] + 2, y + 5.6);
    doc.text('Reference Range', colXs[3] + 2, y + 5.6);
    doc.text('Status', colXs[4] + 2, y + 5.6);
  };

  drawTableHeader(cursorY);
  cursorY += 8.5;

  const maxBodyY = pageHeight - 40;

  report.biomarkers.forEach((row, index) => {
    const paramLines = doc.splitTextToSize(sanitizePdfText(row.parameter), colWidths[0] - 5) as string[];
    const refLines = doc.splitTextToSize(sanitizePdfText(row.referenceRange), colWidths[3] - 4) as string[];
    const lineCount = Math.max(paramLines.length, refLines.length, 1);
    const rowHeight = Math.max(9.5, lineCount * 4.5 + 4);

    if (cursorY + rowHeight > maxBodyY) {
      doc.addPage();
      drawHeader();
      cursorY = 41;
      drawTableHeader(cursorY);
      cursorY += 8.5;
    }

    if (index % 2 === 1) {
      doc.setFillColor(247, 249, 253);
      doc.rect(margin, cursorY, contentWidth, rowHeight, 'F');
    }

    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.2);
    doc.line(margin, cursorY + rowHeight, pageWidth - margin, cursorY + rowHeight);

    const textY = cursorY + 5.8;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(17, 22, 41);
    doc.text(paramLines, colXs[0] + 3, textY);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(14, 29, 92);
    doc.text(sanitizePdfText(row.value), colXs[1] + 2, textY);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 112, 135);
    doc.text(sanitizePdfText(row.unit), colXs[2] + 2, textY);

    doc.setTextColor(71, 85, 105);
    doc.text(refLines, colXs[3] + 2, textY);

    doc.setFont('helvetica', 'bold');
    if (row.status === 'Normal') {
      doc.setTextColor(21, 128, 61);
    } else if (row.status === 'Borderline') {
      doc.setTextColor(180, 83, 9);
    } else {
      doc.setTextColor(190, 18, 60);
    }
    doc.text(sanitizePdfText(row.status), colXs[4] + 2, textY);

    cursorY += rowHeight;
  });

  // Outer table border
  cursorY += 9;

  // Clinical Summary Box
  const summaryLines = doc.splitTextToSize(
    sanitizePdfText(report.summaryNote),
    contentWidth - 10
  ) as string[];
  const summaryBoxHeight = Math.max(20, summaryLines.length * 4.6 + 13);

  if (cursorY + summaryBoxHeight + 28 > maxBodyY) {
    doc.addPage();
    drawHeader();
    cursorY = 41;
  }

  doc.setFillColor(238, 242, 251);
  doc.setDrawColor(199, 210, 238);
  doc.setLineWidth(0.35);
  doc.roundedRect(margin, cursorY, contentWidth, summaryBoxHeight, 3, 3, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.8);
  doc.setTextColor(14, 29, 92);
  doc.text('Clinical Interpretation & Pathologist Summary', margin + 5, cursorY + 6.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.4);
  doc.setTextColor(51, 65, 85);
  doc.text(summaryLines, margin + 5, cursorY + 12.2);

  cursorY += summaryBoxHeight + 12;

  // Pathologist Sign-off Block
  doc.setDrawColor(14, 29, 92);
  doc.setLineWidth(0.3);
  doc.line(pageWidth - margin - 72, cursorY + 8, pageWidth - margin, cursorY + 8);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.6);
  doc.setTextColor(14, 29, 92);
  doc.text('Authorized Laboratory Sign-Off', pageWidth - margin, cursorY + 12.5, {
    align: 'right',
  });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text(sanitizePdfText(report.pathologist), pageWidth - margin, cursorY + 17, {
    align: 'right',
  });

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(7.6);
  doc.setTextColor(100, 112, 135);
  doc.text(
    'Note: Please correlate laboratory findings clinically with your attending physician.',
    margin,
    cursorY + 12.5
  );
  doc.text(
    'End of Report',
    margin,
    cursorY + 17
  );

  // Add footer to every page
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p += 1) {
    doc.setPage(p);
    drawFooter(p, totalPages);
  }

  return doc;
}

export async function downloadClinicalReportPdf(report: PatientReport): Promise<string> {
  const doc = await generateClinicalReportPdf(report);
  const filename = buildReportPdfFilename(report.patientId);
  doc.save(filename);
  return filename;
}
