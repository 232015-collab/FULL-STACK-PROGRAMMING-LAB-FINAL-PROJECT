const mongoose = require('mongoose');
const dotenv = require('dotenv');
const connectDB = require('../config/db');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');
const Treatment = require('../models/Treatment');
const FollowUp = require('../models/FollowUp');
const Notification = require('../models/Notification');

dotenv.config();

const seedData = async () => {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/healthcare_system');
    console.log('Connected to database for seeding...');

    // Clear existing data
    await User.deleteMany();
    await Doctor.deleteMany();
    await Patient.deleteMany();
    await Appointment.deleteMany();
    await Treatment.deleteMany();
    await FollowUp.deleteMany();
    await Notification.deleteMany();
    console.log('Database cleared.');

    // 1. Create Admin
    const adminUser = await User.create({
      name: 'System Administrator',
      email: 'admin@healthcare.com',
      password: 'adminpassword123',
      role: 'admin',
      phone: '+1-555-0000',
      avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=admin',
    });
    console.log('Admin user created (admin@healthcare.com / adminpassword123)');

    // 2. Define 15 Doctors data
    const doctorsData = [
      { name: 'Dr. Sarah Connor', email: 'sarah.connor@healthcare.com', spec: 'Cardiology', exp: 12, phone: '+1-555-0101', avail: 'Mon, Wed 9:00 AM - 1:00 PM', bio: 'Specialist in cardiovascular health, heart surgery, and hypertension management.', qualifications: ['MD in Cardiology', 'Fellowship in Cardiovascular Medicine'] },
      { name: 'Dr. John Watson', email: 'john.watson@healthcare.com', spec: 'General Medicine', exp: 8, phone: '+1-555-0102', avail: 'Mon-Fri 8:00 AM - 12:00 PM', bio: 'Primary healthcare advisor focusing on diagnostic and preventive medicine.', qualifications: ['MBBS', 'Board Certified Family Medicine'] },
      { name: 'Dr. Elizabeth Blackwell', email: 'elizabeth.b@healthcare.com', spec: 'Pediatrics', exp: 15, phone: '+1-555-0103', avail: 'Tue, Thu 10:00 AM - 4:00 PM', bio: 'Dedicated child specialist passionate about early growth and pediatric care.', qualifications: ['MD in Pediatrics', 'Board Certified Pediatrician'] },
      { name: 'Dr. Jonas Salk', email: 'jonas.salk@healthcare.com', spec: 'Immunology', exp: 20, phone: '+1-555-0104', avail: 'Wed, Fri 2:00 PM - 6:00 PM', bio: 'Infectious diseases specialist and developer of immunotherapeutic protocols.', qualifications: ['MD', 'PhD in Immunology'] },
      { name: 'Dr. Gregory House', email: 'greg.house@healthcare.com', spec: 'Diagnostics & Nephrology', exp: 18, phone: '+1-555-0105', avail: 'Thu 1:00 PM - 5:00 PM', bio: 'Expert in complex diagnostic cases, kidney failures, and autoimmune disorders.', qualifications: ['MD', 'Board Certified Nephrologist'] },
      { name: 'Dr. Stephen Strange', email: 'stephen.strange@healthcare.com', spec: 'Neurology', exp: 14, phone: '+1-555-0106', avail: 'Mon, Tue 9:00 AM - 3:00 PM', bio: 'Neurosurgeon specializing in spinal injuries, tremors, and cognitive disorders.', qualifications: ['MD in Neurosurgery', 'PhD in Cognitive Science'] },
      { name: 'Dr. Virginia Apgar', email: 'virginia.apgar@healthcare.com', spec: 'Obstetrics & Gynecology', exp: 22, phone: '+1-555-0107', avail: 'Mon, Thu 8:00 AM - 2:00 PM', bio: 'Dedicated maternal-fetal medicine provider and neonatal care pioneer.', qualifications: ['MD', 'Board Certified OB/GYN'] },
      { name: 'Dr. Benjamin Spock', email: 'ben.spock@healthcare.com', spec: 'Pediatrics', exp: 10, phone: '+1-555-0108', avail: 'Tue, Wed, Fri 9:00 AM - 1:00 PM', bio: 'Pediatric care expert focused on developmental milestones and pediatric nutrition.', qualifications: ['MD', 'Board Certified Pediatrician'] },
      { name: 'Dr. Sigmund Freud', email: 'sigmund.freud@healthcare.com', spec: 'Psychiatry', exp: 25, phone: '+1-555-0109', avail: 'Mon-Thu 3:00 PM - 7:00 PM', bio: 'Clinical psychotherapist specializing in stress management and behavior analysis.', qualifications: ['MD in Psychiatry', 'Licensed Psychotherapist'] },
      { name: 'Dr. Alexander Fleming', email: 'alex.fleming@healthcare.com', spec: 'Dermatology', exp: 17, phone: '+1-555-0110', avail: 'Tue, Fri 11:00 AM - 3:00 PM', bio: 'Dermatological specialist treating eczema, skin infections, and surgical biopsies.', qualifications: ['MBBS', 'Board Certified Dermatologist'] },
      { name: 'Dr. Helen Taussig', email: 'helen.t@healthcare.com', spec: 'Pediatric Cardiology', exp: 11, phone: '+1-555-0111', avail: 'Mon, Wed 10:00 AM - 2:00 PM', bio: 'Cardiologist dealing with congenital heart defects and children valve health.', qualifications: ['MD', 'Board Certified Pediatric Cardiologist'] },
      { name: 'Dr. Charles Drew', email: 'charles.drew@healthcare.com', spec: 'Hematology', exp: 9, phone: '+1-555-0112', avail: 'Wed, Fri 8:00 AM - 12:00 PM', bio: 'Specialist in blood disorders, anemia, and transfusion medical sciences.', qualifications: ['MD', 'Board Certified Hematologist'] },
      { name: 'Dr. Christian Barnard', email: 'christian.b@healthcare.com', spec: 'Orthopedics', exp: 13, phone: '+1-555-0113', avail: 'Mon, Fri 9:00 AM - 4:00 PM', bio: 'Orthopedic surgeon focusing on joint replacements, fractures, and sports injuries.', qualifications: ['MD in Orthopedic Surgery'] },
      { name: 'Dr. Rosalind Franklin', email: 'rosalind.f@healthcare.com', spec: 'Oncology', exp: 16, phone: '+1-555-0114', avail: 'Tue, Thu 2:00 PM - 6:00 PM', bio: 'Clinical oncologist specializing in radiation therapy and cancer research.', qualifications: ['MD', 'Board Certified Radiation Oncologist'] },
      { name: 'Dr. Robert Koch', email: 'robert.koch@healthcare.com', spec: 'Pulmonology', exp: 19, phone: '+1-555-0115', avail: 'Mon, Wed, Thu 1:00 PM - 5:00 PM', bio: 'Lung health specialist managing asthma, chronic bronchitis, and respiratory tract infections.', qualifications: ['MD', 'Board Certified Pulmonologist'] },
    ];

    const seededDoctors = [];

    for (const doc of doctorsData) {
      // Create user
      const user = await User.create({
        name: doc.name,
        email: doc.email,
        password: 'doctorpassword123',
        role: 'doctor',
        phone: doc.phone,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(doc.name)}`,
      });
      // Create doctor profile
      const doctor = await Doctor.create({
        user: user._id,
        specialization: doc.spec,
        experience: doc.exp,
        availability: doc.avail,
        phone: doc.phone,
        bio: doc.bio,
        qualifications: doc.qualifications,
      });
      seededDoctors.push(doctor);
    }
    console.log('Seeded 15 Doctors successfully.');

    // 3. Define 15 Patients data
    const patientsData = [
      { name: 'Arthur Dent', email: 'arthur.dent@galaxy.com', dob: '1979-05-12', gender: 'Male', blood: 'O+', phone: '+1-555-0201', address: '42 Cottington Lane, London', emergency: { name: 'Fenchurch Dent', phone: '+1-555-0301', relation: 'Spouse' } },
      { name: 'Ford Prefect', email: 'ford.prefect@galaxy.com', dob: '1982-10-18', gender: 'Male', blood: 'AB-', phone: '+1-555-0202', address: 'Betelgeuse Five Sector', emergency: { name: 'Prefect Elder', phone: '+1-555-0302', relation: 'Uncle' } },
      { name: 'Tricia McMillan', email: 'trillian@galaxy.com', dob: '1985-04-20', gender: 'Female', blood: 'A+', phone: '+1-555-0203', address: 'Flat 12B, High Rise Towers, NY', emergency: { name: 'Zaphod Beeblebrox', phone: '+1-555-0303', relation: 'Friend' } },
      { name: 'Harry Potter', email: 'harry.potter@hogwarts.edu', dob: '1980-07-31', gender: 'Male', blood: 'O-', phone: '+1-555-0204', address: '4 Privet Drive, Little Whinging', emergency: { name: 'Lily Potter', phone: '+1-555-0304', relation: 'Mother' } },
      { name: 'Hermione Granger', email: 'hermione.g@hogwarts.edu', dob: '1979-09-19', gender: 'Female', blood: 'A+', phone: '+1-555-0205', address: '12 Hampstead Heath, London', emergency: { name: 'Mr. Granger', phone: '+1-555-0305', relation: 'Father' } },
      { name: 'Ron Weasley', email: 'ron.weasley@hogwarts.edu', dob: '1980-03-01', gender: 'Male', blood: 'B+', phone: '+1-555-0206', address: 'The Burrow, Ottery St Catchpole', emergency: { name: 'Molly Weasley', phone: '+1-555-0306', relation: 'Mother' } },
      { name: 'Frodo Baggins', email: 'frodo.b@shire.org', dob: '1968-09-22', gender: 'Male', blood: 'O+', phone: '+1-555-0207', address: 'Bag End, Hobbiton', emergency: { name: 'Bilbo Baggins', phone: '+1-555-0307', relation: 'Uncle' } },
      { name: 'Samwise Gamgee', email: 'samwise.g@shire.org', dob: '1970-04-06', gender: 'Male', blood: 'O+', phone: '+1-555-0208', address: '3 Bagshot Row, Hobbiton', emergency: { name: 'Elanor Gamgee', phone: '+1-555-0308', relation: 'Daughter' } },
      { name: 'Arwen Undomiel', email: 'arwen@rivendell.org', dob: '1988-11-25', gender: 'Female', blood: 'AB+', phone: '+1-555-0209', address: 'The Last Homely House East of the Sea', emergency: { name: 'Elrond Halfelven', phone: '+1-555-0309', relation: 'Father' } },
      { name: 'Bruce Wayne', email: 'bruce.wayne@waynecorp.com', dob: '1972-02-19', gender: 'Male', blood: 'A-', phone: '+1-555-0210', address: '1007 Mountain Drive, Gotham City', emergency: { name: 'Alfred Pennyworth', phone: '+1-555-0310', relation: 'Guardian' } },
      { name: 'Clark Kent', email: 'clark.kent@dailyplanet.com', dob: '1978-06-18', gender: 'Male', blood: 'O+', phone: '+1-555-0211', address: '344 Clinton Street, Metropolis', emergency: { name: 'Martha Kent', phone: '+1-555-0311', relation: 'Mother' } },
      { name: 'Diana Prince', email: 'diana.p@themyscira.gov', dob: '1976-03-22', gender: 'Female', blood: 'AB+', phone: '+1-555-0212', address: 'Gateway City Museum of Antiquities', emergency: { name: 'Hippolyta', phone: '+1-555-0312', relation: 'Mother' } },
      { name: 'Peter Parker', email: 'peter.parker@dailybugle.com', dob: '1995-08-10', gender: 'Male', blood: 'O-', phone: '+1-555-0213', address: '20 Ingram Street, Queens, NY', emergency: { name: 'May Parker', phone: '+1-555-0313', relation: 'Aunt' } },
      { name: 'Tony Stark', email: 'tony.stark@stark.com', dob: '1970-05-29', gender: 'Male', blood: 'A+', phone: '+1-555-0214', address: '10880 Malibu Point, CA', emergency: { name: 'Pepper Potts', phone: '+1-555-0314', relation: 'Spouse' } },
      { name: 'Wanda Maximoff', email: 'wanda.m@avengers.org', dob: '1989-02-10', gender: 'Female', blood: 'B-', phone: '+1-555-0215', address: 'Westview, New Jersey', emergency: { name: 'Vision', phone: '+1-555-0315', relation: 'Partner' } },
    ];

    const seededPatients = [];

    for (let i = 0; i < patientsData.length; i++) {
      const pat = patientsData[i];
      // Create user
      const user = await User.create({
        name: pat.name,
        email: pat.email,
        password: 'patientpassword123',
        role: 'patient',
        phone: pat.phone,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(pat.name)}`,
      });
      // Assign patient to a doctor (rotate 0 to 14)
      const assignedDoc = seededDoctors[i % seededDoctors.length];
      
      // Create patient profile
      const patient = await Patient.create({
        user: user._id,
        dateOfBirth: new Date(pat.dob),
        gender: pat.gender,
        bloodGroup: pat.blood,
        phone: pat.phone,
        address: pat.address,
        assignedDoctor: assignedDoc._id,
        emergencyContact: pat.emergency,
      });
      seededPatients.push(patient);
    }
    console.log('Seeded 15 Patients successfully.');

    // 4. Create some test appointments and treatments
    console.log('Creating sample appointments and treatments...');

    for (let i = 0; i < 5; i++) {
      const patient = seededPatients[i];
      const doctor = seededDoctors[i];
      
      const appt = await Appointment.create({
        patient: patient._id,
        doctor: doctor._id,
        date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000), // 10 days ago
        timeSlot: '10:00 AM - 10:30 AM',
        reason: 'Regular quarterly medical checkup and muscle pain.',
        symptoms: 'Mild fatigue and back stiffness',
        status: 'completed',
      });

      // Create a treatment record for this completed appointment
      const treatment = await Treatment.create({
        patient: patient._id,
        doctor: doctor._id,
        status: 'active',
        diagnosis: 'Muscular Strain and Vit-D deficiency',
        treatmentPlan: 'Advised morning sun exposure, posture corrections and daily stretches.',
        progressNotes: 'Advised morning sun exposure, posture corrections and daily stretches.',
        nextFollowUpDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
        physicalCheckups: [
          {
            weight: '74 kg',
            bloodPressure: '120/80',
            temperature: '98.4 F',
            pulse: '72 bpm',
            symptoms: 'Mild fatigue and back stiffness',
            date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
          }
        ],
        visits: [
          {
            diagnosis: 'Muscular Strain and Vit-D deficiency',
            notes: 'Advised morning sun exposure, posture corrections and daily stretches.',
            nextFollowUpDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
            date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
          }
        ],
        prescriptions: [
          {
            medicationName: 'Vitamin D3 (60,000 IU)',
            dosage: '1 Capsule',
            frequency: 'Once a week',
            duration: '8 weeks',
            instructions: 'Take with milk after breakfast',
            appointment: appt._id,
            date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
          },
          {
            medicationName: 'Ibuprofen 400mg',
            dosage: '1 Tablet',
            frequency: 'Twice a day',
            duration: '5 days',
            instructions: 'Take after meals',
            appointment: appt._id,
            date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
          }
        ]
      });

      // Create FollowUp appointment
      await FollowUp.create({
        patient: patient._id,
        doctor: doctor._id,
        appointment: appt._id,
        treatment: treatment._id,
        followUpDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        notes: 'Follow-up regarding muscle pain and Vitamin-D intake progress.',
        status: 'scheduled'
      });

      // Create sample notification
      const patientUser = await User.findById(patient.user);
      await Notification.create({
        user: patientUser._id,
        title: 'Prescription Added',
        message: `Dr. ${doctor.user ? seededDoctors[i].name : 'Sarah Connor'} added a new prescription: Ibuprofen 400mg.`,
        type: 'medication',
        link: '/treatments'
      });
    }

    // Book some upcoming pending appointments
    for (let i = 5; i < 10; i++) {
      const patient = seededPatients[i];
      const doctor = seededDoctors[i];

      await Appointment.create({
        patient: patient._id,
        doctor: doctor._id,
        date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days in future
        timeSlot: '11:30 AM - 12:00 PM',
        reason: 'Sore throat, coughing, and fever for two days.',
        symptoms: 'Fever, cough, sore throat',
        status: 'pending',
      });
    }

    // Book some confirmed upcoming appointments
    for (let i = 10; i < 15; i++) {
      const patient = seededPatients[i];
      const doctor = seededDoctors[i];

      await Appointment.create({
        patient: patient._id,
        doctor: doctor._id,
        date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days in future
        timeSlot: '2:30 PM - 3:00 PM',
        reason: 'Follow-up on skin rash and allergy consultation.',
        symptoms: 'Skin rash',
        status: 'confirmed',
      });

      // Create initial active treatment container
      await Treatment.create({
        patient: patient._id,
        doctor: doctor._id,
        status: 'under-observation',
        physicalCheckups: [],
        visits: [],
        prescriptions: []
      });
    }

    console.log('Seeding completed successfully!');
    mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
