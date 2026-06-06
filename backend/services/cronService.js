const cron = require('node-cron');
const Appointment = require('../models/Appointment');
const FollowUp = require('../models/FollowUp');
const Treatment = require('../models/Treatment');
const Patient = require('../models/Patient');
const User = require('../models/User');
const Notification = require('../models/Notification');
const {
  sendAppointmentReminderEmail,
  sendFollowUpReminderEmail,
  sendMedicationReminderEmail,
} = require('./emailService');

/**
 * Check if a prescription is still active based on its date and duration
 * @param {Object} prescription 
 * @returns {Boolean}
 */
const isPrescriptionActive = (prescription) => {
  const prescriptionDate = new Date(prescription.date || Date.now());
  const durationStr = prescription.duration || '';
  
  // Extract number and unit (day, week, month, year) from duration string (e.g. "7 days")
  let days = 7; // default fallback
  const match = durationStr.match(/(\d+)\s*(day|week|month|year)/i);
  if (match) {
    const num = parseInt(match[1], 10);
    const unit = match[2].toLowerCase();
    
    if (unit.startsWith('day')) {
      days = num;
    } else if (unit.startsWith('week')) {
      days = num * 7;
    } else if (unit.startsWith('month')) {
      days = num * 30;
    } else if (unit.startsWith('year')) {
      days = num * 365;
    }
  }
  
  const expiryTime = prescriptionDate.getTime() + (days * 24 * 60 * 60 * 1000);
  return expiryTime >= Date.now();
};

/**
 * Start all scheduled cron jobs
 */
const startCronJobs = () => {
  console.log('[CronService] Starting scheduled cron jobs...');

  // ─────────────────────────────────────────────────────────────────────────────
  // JOB 1: Every hour — Appointment 24-hour reminder
  // Runs at minute 0 of every hour: "0 * * * *"
  // ─────────────────────────────────────────────────────────────────────────────
  cron.schedule('0 * * * *', async () => {
    console.log('[CronJob1] Running appointment reminder check...');
    try {
      const now = new Date();
      const in24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000);

      // Find confirmed appointments within the next 24 hours
      const upcomingAppointments = await Appointment.find({
        status: 'confirmed',
        date: { $gte: now, $lte: in24Hours },
      })
        .populate({ path: 'patient', populate: { path: 'user', select: 'name email' } })
        .populate({ path: 'doctor', populate: { path: 'user', select: 'name' } });

      for (const appointment of upcomingAppointments) {
        try {
          const patientUser = appointment.patient?.user;
          if (!patientUser) continue;

          // Create in-app notification for the patient
          await Notification.create({
            user: patientUser._id,
            title: 'Upcoming Appointment Reminder',
            message: `You have a confirmed appointment on ${new Date(appointment.date).toDateString()} at ${appointment.timeSlot}.`,
            type: 'appointment',
            link: '/appointments',
          });

          // Send reminder email
          await sendAppointmentReminderEmail(patientUser, appointment, appointment.doctor);
        } catch (innerErr) {
          console.error('[CronJob1] Error processing appointment reminder:', innerErr.message);
        }
      }

      console.log(`[CronJob1] Processed ${upcomingAppointments.length} appointment reminders.`);
    } catch (error) {
      console.error('[CronJob1] Error running appointment reminder job:', error.message);
    }
  });

  // ─────────────────────────────────────────────────────────────────────────────
  // JOB 2: Daily at 8:00 AM — Follow-up 24-hour reminder
  // Runs at 08:00 every day: "0 8 * * *"
  // ─────────────────────────────────────────────────────────────────────────────
  cron.schedule('0 8 * * *', async () => {
    console.log('[CronJob2] Running follow-up reminder check...');
    try {
      const now = new Date();
      const in24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000);

      // Find scheduled follow-ups within the next 24 hours
      const upcomingFollowUps = await FollowUp.find({
        status: 'scheduled',
        followUpDate: { $gte: now, $lte: in24Hours },
      })
        .populate({ path: 'patient', populate: { path: 'user', select: 'name email' } });

      for (const followUp of upcomingFollowUps) {
        try {
          const patientUser = followUp.patient?.user;
          if (!patientUser) continue;

          // Create in-app notification for the patient
          await Notification.create({
            user: patientUser._id,
            title: 'Follow-Up Appointment Tomorrow',
            message: `Your follow-up appointment is scheduled for ${new Date(followUp.followUpDate).toDateString()}. Please do not miss it.`,
            type: 'followup',
            link: '/followups',
          });

          // Send follow-up reminder email
          await sendFollowUpReminderEmail(patientUser, followUp);
        } catch (innerErr) {
          console.error('[CronJob2] Error processing follow-up reminder:', innerErr.message);
        }
      }

      console.log(`[CronJob2] Processed ${upcomingFollowUps.length} follow-up reminders.`);
    } catch (error) {
      console.error('[CronJob2] Error running follow-up reminder job:', error.message);
    }
  });

  // ─────────────────────────────────────────────────────────────────────────────
  // JOB 3: Daily at 9:00 AM — Medication reminder for active treatments
  // Runs at 09:00 every day: "0 9 * * *"
  // ─────────────────────────────────────────────────────────────────────────────
  cron.schedule('0 9 * * *', async () => {
    console.log('[CronJob3] Running medication reminder check...');
    try {
      // Find all active treatments with prescriptions
      const activeTreatments = await Treatment.find({
        status: 'active',
        'prescriptions.0': { $exists: true },
      })
        .populate({ path: 'patient', populate: { path: 'user', select: 'name email' } });

      let totalNotifications = 0;

      for (const treatment of activeTreatments) {
        try {
          const patientUser = treatment.patient?.user;
          if (!patientUser) continue;

          for (const prescription of treatment.prescriptions) {
            // Check if prescription is active
            if (!isPrescriptionActive(prescription)) {
              continue;
            }

            // Create in-app notification for each medication
            await Notification.create({
              user: patientUser._id,
              title: 'Medication Reminder',
              message: `Reminder: Take ${prescription.medicationName} — ${prescription.dosage}, ${prescription.frequency}${prescription.instructions ? '. ' + prescription.instructions : ''}.`,
              type: 'medication',
              link: '/treatments',
            });

            // Send medication reminder email
            await sendMedicationReminderEmail(patientUser, prescription);
            totalNotifications++;
          }
        } catch (innerErr) {
          console.error('[CronJob3] Error processing medication reminder:', innerErr.message);
        }
      }

      console.log(`[CronJob3] Sent ${totalNotifications} medication reminders.`);
    } catch (error) {
      console.error('[CronJob3] Error running medication reminder job:', error.message);
    }
  });

  console.log('[CronService] All cron jobs scheduled successfully.');
};

module.exports = { startCronJobs };
