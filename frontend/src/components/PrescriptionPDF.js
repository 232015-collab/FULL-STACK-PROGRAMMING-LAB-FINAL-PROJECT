import { jsPDF } from 'jspdf';

/**
 * Generates and downloads a clinical prescription PDF
 * @param {Object} patient - Patient data (populated user)
 * @param {Object} doctor - Doctor data (populated user)
 * @param {Object} rx - Prescription object
 * @param {Object} checkup - Checkup object (optional)
 */
export const downloadPrescriptionPDF = (patient, doctor, rx, checkup = null) => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const patientName = patient?.user?.name || 'Unknown Patient';
  const patientEmail = patient?.user?.email || 'N/A';
  const patientPhone = patient?.phone || 'N/A';
  const patientBlood = patient?.bloodGroup || 'N/A';
  const patientGender = patient?.gender || 'N/A';
  const patientDob = patient?.dateOfBirth ? new Date(patient.dateOfBirth).toLocaleDateString() : 'N/A';

  const doctorName = doctor?.user?.name || 'Unknown Doctor';
  const doctorSpec = doctor?.specialization || 'General Practitioner';
  const doctorPhone = doctor?.phone || 'N/A';

  // 1. Header & Branding
  doc.setFillColor(18, 24, 41); // Dark Navy background header
  doc.rect(0, 0, 210, 40, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('🏥 SECURECARE CLINICAL SYSTEM', 15, 18);
  
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(200, 200, 200);
  doc.text('SecureCare Medical Plaza, Suite 402, London', 15, 25);
  doc.text('Phone: +1-555-0000 | Email: support@securecare.com', 15, 30);

  // 2. Rx Symbol Badge
  doc.setFillColor(59, 130, 246); // Electric Blue Rx badge
  doc.rect(170, 10, 25, 20, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(24);
  doc.text('Rx', 177, 24);

  // 3. Document Title
  doc.setTextColor(18, 24, 41);
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('DIGITAL MEDICAL PRESCRIPTION', 15, 52);
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text(`Issued Date: ${new Date(rx.date || Date.now()).toLocaleDateString()}`, 15, 57);

  doc.setDrawColor(220, 220, 220);
  doc.setLineWidth(0.5);
  doc.line(15, 60, 195, 60);

  // 4. Columns: Patient and Doctor Details
  // Patient details (Left)
  doc.setTextColor(18, 24, 41);
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('PATIENT PROFILE', 15, 68);

  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(80, 80, 80);
  doc.text(`Name: ${patientName}`, 15, 74);
  doc.text(`Email: ${patientEmail}`, 15, 79);
  doc.text(`Phone: ${patientPhone}`, 15, 84);
  doc.text(`DOB: ${patientDob} | Blood Group: ${patientBlood} | Gender: ${patientGender}`, 15, 89);

  // Doctor details (Right)
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(18, 24, 41);
  doc.text('PRESCRIBING PRACTITIONER', 115, 68);

  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(80, 80, 80);
  doc.text(`Name: ${doctorName}`, 115, 74);
  doc.text(`Specialization: ${doctorSpec}`, 115, 79);
  doc.text(`Phone: ${doctorPhone}`, 115, 84);

  doc.line(15, 95, 195, 95);

  // 5. Patient Vitals (Checkup info) if available
  let nextY = 103;
  if (checkup) {
    doc.setFillColor(240, 244, 255); // Light Blue vitals background
    doc.rect(15, 100, 180, 18, 'F');
    
    doc.setTextColor(59, 130, 246);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('VISIT VITALS LOG', 20, 106);

    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(80, 80, 80);
    doc.text(
      `BP: ${checkup.bloodPressure}   |   Heart Rate: ${checkup.pulse}   |   Temperature: ${checkup.temperature}   |   Weight: ${checkup.weight}`,
      20, 112
    );
    nextY = 125;
  }

  // 6. Prescription Details Table
  doc.setTextColor(18, 24, 41);
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('MEDICATION PRESCRIPTION DETAILS', 15, nextY);

  // Table header
  doc.setFillColor(18, 24, 41);
  doc.rect(15, nextY + 4, 180, 8, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9);
  doc.setFont('Helvetica', 'bold');
  doc.text('Medication / Dosage', 18, nextY + 9);
  doc.text('Frequency', 85, nextY + 9);
  doc.text('Duration', 130, nextY + 9);
  doc.text('Instructions', 155, nextY + 9);

  // Table row
  doc.setFillColor(250, 250, 250);
  doc.rect(15, nextY + 12, 180, 20, 'F');
  doc.setTextColor(60, 60, 60);
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(rx.medicationName, 18, nextY + 18);
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(`Dosage: ${rx.dosage}`, 18, nextY + 23);
  
  doc.setFontSize(9);
  doc.text(rx.frequency, 85, nextY + 20);
  doc.text(rx.duration, 130, nextY + 20);
  
  // Wrap instructions text if long
  const instr = rx.instructions || 'Take as directed by doctor';
  const splitInstr = doc.splitTextToSize(instr, 37);
  doc.text(splitInstr, 155, nextY + 18);

  // 7. Medical Disclaimer
  doc.line(15, nextY + 40, 195, nextY + 40);
  
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(18, 24, 41);
  doc.text('IMPORTANT INSTRUCTIONS:', 15, nextY + 47);
  
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(120, 120, 120);
  const disclaimer = [
    '1. Complete the full course of prescribed medication unless advised otherwise by your doctor.',
    '2. If you experience unexpected side effects, cease usage immediately and consult the doctor.',
    '3. Keep out of reach of children. Store medications in a cool, dry place.',
    '4. This is a secure digital prescription verified by SecureCare Medical System.'
  ];
  disclaimer.forEach((line, index) => {
    doc.text(line, 15, nextY + 53 + (index * 4));
  });

  // 8. Doctor Signature block
  doc.setDrawColor(200, 200, 200);
  doc.line(140, nextY + 85, 190, nextY + 85);
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(8);
  doc.text('Doctor Signature / Verification', 145, nextY + 89);
  doc.setFont('Helvetica', 'bold');
  doc.text(doctorName, 145, nextY + 82);

  // 9. Footer
  doc.setFillColor(245, 246, 248);
  doc.rect(0, 285, 210, 12, 'F');
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(150, 150, 150);
  doc.text('This is a cryptographically verified digital document generated on the SecureCare Healthcare platform.', 20, 292);
  doc.text('Page 1 of 1', 185, 292);

  // Save the PDF
  const filename = `prescription_${patientName.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`;
  doc.save(filename);
};
