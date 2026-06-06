const nodemailer = require('nodemailer');

// Create reusable transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
  });
};

// HTML email wrapper with SecureCare Medical System branding
const buildHtmlEmail = (title, bodyContent) => {
  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
      <title>${title}</title>
      <style>
        body { margin: 0; padding: 0; background-color: #f4f6f9; font-family: Arial, sans-serif; }
        .container { max-width: 600px; margin: 30px auto; background: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, #1a73e8, #0d47a1); padding: 24px 32px; text-align: center; }
        .header h1 { color: #ffffff; margin: 0; font-size: 22px; letter-spacing: 1px; }
        .header p { color: #d0e4ff; margin: 6px 0 0; font-size: 13px; }
        .body { padding: 32px; color: #333333; line-height: 1.7; }
        .body h2 { color: #1a73e8; margin-top: 0; }
        .info-box { background: #f0f4ff; border-left: 4px solid #1a73e8; padding: 16px 20px; border-radius: 4px; margin: 20px 0; }
        .info-box p { margin: 4px 0; font-size: 14px; }
        .info-box strong { color: #1a73e8; }
        .btn { display: inline-block; background: #1a73e8; color: #ffffff; padding: 12px 28px; border-radius: 5px; text-decoration: none; font-weight: bold; margin-top: 20px; }
        .footer { background: #f4f6f9; text-align: center; padding: 18px 32px; font-size: 12px; color: #888888; border-top: 1px solid #e0e0e0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🏥 SecureCare Medical System</h1>
          <p>Your Health, Our Priority</p>
        </div>
        <div class="body">
          ${bodyContent}
        </div>
        <div class="footer">
          <p>© ${new Date().getFullYear()} SecureCare Medical System. All rights reserved.</p>
          <p>This is an automated email. Please do not reply directly to this message.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

// Send email helper — logs errors, never throws
const sendEmail = async ({ to, subject, html }) => {
  try {
    const transporter = createTransporter();
    const info = await transporter.sendMail({
      from: `"SecureCare Medical System" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    });
    console.log(`[EmailService] Email sent to ${to}: ${info.messageId}`);
  } catch (error) {
    console.error(`[EmailService] Failed to send email to ${to}:`, error.message);
  }
};

// ─── Email Functions ───────────────────────────────────────────────────────────

/**
 * Send welcome registration email
 * @param {Object} user - User document
 */
const sendRegistrationEmail = async (user) => {
  const html = buildHtmlEmail(
    'Welcome to SecureCare Medical System',
    `
    <h2>Welcome, ${user.name}! 🎉</h2>
    <p>Thank you for registering with <strong>SecureCare Medical System</strong>. Your account has been created successfully.</p>
    <div class="info-box">
      <p><strong>Name:</strong> ${user.name}</p>
      <p><strong>Email:</strong> ${user.email}</p>
      <p><strong>Role:</strong> ${user.role.charAt(0).toUpperCase() + user.role.slice(1)}</p>
    </div>
    <p>You can now log in and access all features available to your account. If you have any questions, please contact our support team.</p>
    <p>Stay healthy and take care! 💙</p>
    `
  );
  await sendEmail({
    to: user.email,
    subject: '🏥 Welcome to SecureCare Medical System',
    html,
  });
};

/**
 * Send appointment approved notification email
 * @param {Object} user - Patient user document
 * @param {Object} appointment - Appointment document
 * @param {Object} doctor - Doctor document (with populated user)
 */
const sendAppointmentApprovedEmail = async (user, appointment, doctor) => {
  const apptDate = new Date(appointment.date).toDateString();
  const doctorName = doctor?.user?.name || 'Your Doctor';
  const html = buildHtmlEmail(
    'Appointment Confirmed',
    `
    <h2>Your Appointment Has Been Confirmed ✅</h2>
    <p>Dear <strong>${user.name}</strong>, your appointment request has been approved!</p>
    <div class="info-box">
      <p><strong>Doctor:</strong> ${doctorName}</p>
      <p><strong>Date:</strong> ${apptDate}</p>
      <p><strong>Time Slot:</strong> ${appointment.timeSlot}</p>
      <p><strong>Reason:</strong> ${appointment.reason}</p>
      <p><strong>Status:</strong> Confirmed</p>
    </div>
    <p>Please arrive 10 minutes before your scheduled time. Bring any relevant medical documents or previous prescriptions.</p>
    <p>We look forward to seeing you! 💙</p>
    `
  );
  await sendEmail({
    to: user.email,
    subject: '✅ Appointment Confirmed – SecureCare Medical System',
    html,
  });
};

/**
 * Send appointment rejected notification email
 * @param {Object} user - Patient user document
 * @param {Object} appointment - Appointment document
 */
const sendAppointmentRejectedEmail = async (user, appointment) => {
  const apptDate = new Date(appointment.date).toDateString();
  const html = buildHtmlEmail(
    'Appointment Not Approved',
    `
    <h2>Appointment Update – Not Approved ❌</h2>
    <p>Dear <strong>${user.name}</strong>, unfortunately your appointment request could not be approved at this time.</p>
    <div class="info-box">
      <p><strong>Requested Date:</strong> ${apptDate}</p>
      <p><strong>Time Slot:</strong> ${appointment.timeSlot}</p>
      <p><strong>Reason Submitted:</strong> ${appointment.reason}</p>
      <p><strong>Status:</strong> Rejected</p>
    </div>
    <p>This may be due to scheduling conflicts or availability issues. Please contact our team or book a new appointment with an alternative date or doctor.</p>
    <p>We apologize for the inconvenience and remain committed to your health. 💙</p>
    `
  );
  await sendEmail({
    to: user.email,
    subject: '❌ Appointment Not Approved – SecureCare Medical System',
    html,
  });
};

/**
 * Send 24-hour appointment reminder email
 * @param {Object} user - Patient user document
 * @param {Object} appointment - Appointment document
 * @param {Object} doctor - Doctor document (with populated user)
 */
const sendAppointmentReminderEmail = async (user, appointment, doctor) => {
  const apptDate = new Date(appointment.date).toDateString();
  const doctorName = doctor?.user?.name || 'Your Doctor';
  const html = buildHtmlEmail(
    'Appointment Reminder',
    `
    <h2>Appointment Reminder ⏰</h2>
    <p>Dear <strong>${user.name}</strong>, this is a friendly reminder that you have an upcoming appointment tomorrow.</p>
    <div class="info-box">
      <p><strong>Doctor:</strong> ${doctorName}</p>
      <p><strong>Date:</strong> ${apptDate}</p>
      <p><strong>Time Slot:</strong> ${appointment.timeSlot}</p>
      <p><strong>Reason:</strong> ${appointment.reason}</p>
    </div>
    <p>Please make sure to:</p>
    <ul>
      <li>Arrive 10 minutes early</li>
      <li>Bring your ID and insurance card (if applicable)</li>
      <li>Bring any previous medical records or prescriptions</li>
    </ul>
    <p>See you soon! 💙</p>
    `
  );
  await sendEmail({
    to: user.email,
    subject: '⏰ Appointment Reminder – SecureCare Medical System',
    html,
  });
};

/**
 * Send medication dosage reminder email
 * @param {Object} user - Patient user document
 * @param {Object} medication - Prescription sub-document
 */
const sendMedicationReminderEmail = async (user, medication) => {
  const html = buildHtmlEmail(
    'Medication Reminder',
    `
    <h2>Medication Reminder 💊</h2>
    <p>Dear <strong>${user.name}</strong>, this is your daily medication reminder from SecureCare Medical System.</p>
    <div class="info-box">
      <p><strong>Medication:</strong> ${medication.medicationName}</p>
      <p><strong>Dosage:</strong> ${medication.dosage}</p>
      <p><strong>Frequency:</strong> ${medication.frequency}</p>
      <p><strong>Duration:</strong> ${medication.duration}</p>
      ${medication.instructions ? `<p><strong>Instructions:</strong> ${medication.instructions}</p>` : ''}
    </div>
    <p>Please take your medication as prescribed. If you experience any adverse effects, please contact your doctor immediately.</p>
    <p>Stay consistent and take care! 💙</p>
    `
  );
  await sendEmail({
    to: user.email,
    subject: '💊 Medication Reminder – SecureCare Medical System',
    html,
  });
};

/**
 * Send follow-up reminder email
 * @param {Object} user - Patient user document
 * @param {Object} followUp - FollowUp document
 */
const sendFollowUpReminderEmail = async (user, followUp) => {
  const followUpDate = new Date(followUp.followUpDate).toDateString();
  const html = buildHtmlEmail(
    'Follow-Up Appointment Reminder',
    `
    <h2>Follow-Up Reminder 📋</h2>
    <p>Dear <strong>${user.name}</strong>, you have a follow-up appointment scheduled for tomorrow.</p>
    <div class="info-box">
      <p><strong>Follow-Up Date:</strong> ${followUpDate}</p>
      ${followUp.notes ? `<p><strong>Notes:</strong> ${followUp.notes}</p>` : ''}
      <p><strong>Status:</strong> ${followUp.status.charAt(0).toUpperCase() + followUp.status.slice(1)}</p>
    </div>
    <p>Please ensure you attend this follow-up so your doctor can monitor your progress and adjust your treatment plan if necessary.</p>
    <p>Your health matters to us! 💙</p>
    `
  );
  await sendEmail({
    to: user.email,
    subject: '📋 Follow-Up Reminder – SecureCare Medical System',
    html,
  });
};

/**
 * Send treatment completed email
 * @param {Object} user - Patient user document
 * @param {Object} treatment - Treatment document
 */
const sendTreatmentCompletedEmail = async (user, treatment) => {
  const html = buildHtmlEmail(
    'Treatment Completed',
    `
    <h2>Treatment Completed 🎊</h2>
    <p>Dear <strong>${user.name}</strong>, we are pleased to inform you that your treatment has been successfully completed.</p>
    <div class="info-box">
      ${treatment.diagnosis ? `<p><strong>Diagnosis:</strong> ${treatment.diagnosis}</p>` : ''}
      ${treatment.treatmentPlan ? `<p><strong>Treatment Plan:</strong> ${treatment.treatmentPlan}</p>` : ''}
      ${treatment.progressNotes ? `<p><strong>Progress Notes:</strong> ${treatment.progressNotes}</p>` : ''}
      <p><strong>Status:</strong> Completed</p>
    </div>
    <p>Your health journey with SecureCare Medical System has been a success. Please continue to follow any post-treatment instructions provided by your doctor.</p>
    <p>If you experience any symptoms or concerns, do not hesitate to book a new appointment. We're always here for you! 💙</p>
    `
  );
  await sendEmail({
    to: user.email,
    subject: '🎊 Treatment Completed – SecureCare Medical System',
    html,
  });
};

module.exports = {
  sendRegistrationEmail,
  sendAppointmentApprovedEmail,
  sendAppointmentRejectedEmail,
  sendAppointmentReminderEmail,
  sendMedicationReminderEmail,
  sendFollowUpReminderEmail,
  sendTreatmentCompletedEmail,
};
