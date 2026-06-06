const http = require('http');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

const User = require('./models/User');
const Patient = require('./models/Patient');
const Appointment = require('./models/Appointment');
const Treatment = require('./models/Treatment');


// Load env variables
dotenv.config();

// We will load the Express app without starting the port listen
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/doctors', require('./routes/doctorRoutes'));
app.use('/api/patients', require('./routes/patientRoutes'));
app.use('/api/appointments', require('./routes/appointmentRoutes'));
app.use('/api/treatments', require('./routes/treatmentRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));

const PORT = 5001; // Test Port
let server;
let testToken = '';
let patientId = '';
let doctorId = '';
let treatmentId = '';
let appointmentId = '';

const makeRequest = (options, postData = null) => {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ status: res.statusCode, headers: res.headers, body: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, headers: res.headers, body: data });
        }
      });
    });

    req.on('error', (err) => {
      reject(err);
    });

    if (postData) {
      req.write(JSON.stringify(postData));
    }
    req.end();
  });
};

const runTests = async () => {
  console.log('\n==================================================');
  console.log('       STARTING AUTOMATED API INTEGRATION TESTS    ');
  console.log('==================================================\n');

  try {
    // 1. Test registration of a new Patient
    console.log('⏳ Test 1: Registering new patient...');
    const regRes = await makeRequest({
      hostname: 'localhost',
      port: PORT,
      path: '/api/auth/register',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, {
      name: 'Integration Test Patient',
      email: 'test.patient@test.com',
      password: 'testpassword123',
      role: 'patient',
      dateOfBirth: '1995-10-15',
      gender: 'Male',
      bloodGroup: 'AB-',
      phone: '123-456-7890',
      address: '777 Test Avenue'
    });

    if (regRes.status === 201 && regRes.body.success && regRes.body.token) {
      console.log('✅ Test 1 Passed! Registered successfully.');
      testToken = regRes.body.token;
      patientId = regRes.body.user.profileId;
    } else {
      throw new Error(`Test 1 Failed: Status ${regRes.status}, Body: ${JSON.stringify(regRes.body)}`);
    }

    // 2. Test Login
    console.log('\n⏳ Test 2: Logging in patient...');
    const loginRes = await makeRequest({
      hostname: 'localhost',
      port: PORT,
      path: '/api/auth/login',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, {
      email: 'test.patient@test.com',
      password: 'testpassword123'
    });

    if (loginRes.status === 200 && loginRes.body.success && loginRes.body.token) {
      console.log('✅ Test 2 Passed! Logged in successfully.');
    } else {
      throw new Error(`Test 2 Failed: Status ${loginRes.status}`);
    }

    // 3. Test Fetch Doctor List
    console.log('\n⏳ Test 3: Fetching Doctor list...');
    const docRes = await makeRequest({
      hostname: 'localhost',
      port: PORT,
      path: '/api/doctors',
      method: 'GET'
    });

    if (docRes.status === 200 && docRes.body.success && docRes.body.data.length > 0) {
      console.log(`✅ Test 3 Passed! Retrieved ${docRes.body.data.length} doctors.`);
      doctorId = docRes.body.data[0]._id; // Capture a doctor ID for appointments
    } else {
      throw new Error(`Test 3 Failed: Status ${docRes.status}. Make sure database is seeded!`);
    }

    // 4. Test Book Appointment
    console.log('\n⏳ Test 4: Booking a new appointment...');
    const apptRes = await makeRequest({
      hostname: 'localhost',
      port: PORT,
      path: '/api/appointments',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${testToken}`
      }
    }, {
      date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
      timeSlot: '02:00 PM - 02:30 PM',
      reason: 'Fever and cold tests',
      doctorId: doctorId
    });

    if (apptRes.status === 201 && apptRes.body.success) {
      console.log('✅ Test 4 Passed! Booked appointment.');
      appointmentId = apptRes.body.data._id;
    } else {
      throw new Error(`Test 4 Failed: Status ${apptRes.status}, Body: ${JSON.stringify(apptRes.body)}`);
    }

    // 5. Register Admin Login to verify dashboards and approve
    console.log('\n⏳ Test 5: Logging in as Admin...');
    const adminLoginRes = await makeRequest({
      hostname: 'localhost',
      port: PORT,
      path: '/api/auth/login',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, {
      email: 'admin@healthcare.com',
      password: 'adminpassword123'
    });

    let adminToken = '';
    if (adminLoginRes.status === 200 && adminLoginRes.body.success) {
      console.log('✅ Test 5 Passed! Logged in as Admin.');
      adminToken = adminLoginRes.body.token;
    } else {
      throw new Error(`Test 5 Failed: Status ${adminLoginRes.status}. Did you run seed?`);
    }

    // 6. Approve Appointment & Trigger Treatment
    console.log('\n⏳ Test 6: Admin confirming appointment...');
    const confirmRes = await makeRequest({
      hostname: 'localhost',
      port: PORT,
      path: `/api/appointments/${appointmentId}`,
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${adminToken}`
      }
    }, {
      status: 'confirmed',
      doctorId: doctorId
    });

    if (confirmRes.status === 200 && confirmRes.body.success && confirmRes.body.data.status === 'confirmed') {
      console.log('✅ Test 6 Passed! Appointment confirmed and treatment cycle initialized.');
    } else {
      throw new Error(`Test 6 Failed: Status ${confirmRes.status}`);
    }

    // 7. Get Treatment Record
    console.log('\n⏳ Test 7: Fetching active Treatment records...');
    const treatRes = await makeRequest({
      hostname: 'localhost',
      port: PORT,
      path: `/api/treatments?patientId=${patientId}`,
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${adminToken}`
      }
    });

    if (treatRes.status === 200 && treatRes.body.success && treatRes.body.data.length > 0) {
      console.log('✅ Test 7 Passed! Active treatment record retrieved.');
      treatmentId = treatRes.body.data[0]._id;
    } else {
      throw new Error(`Test 7 Failed: Status ${treatRes.status}`);
    }

    // 8. Log Checkup Data
    console.log('\n⏳ Test 8: Logging physical checkup records...');
    const checkupRes = await makeRequest({
      hostname: 'localhost',
      port: PORT,
      path: `/api/treatments/${treatmentId}/checkup`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${adminToken}`
      }
    }, {
      weight: '70 kg',
      bloodPressure: '118/76',
      temperature: '99.1 F',
      pulse: '76 bpm',
      symptoms: 'Mild headache'
    });

    if (checkupRes.status === 200 && checkupRes.body.success) {
      console.log('✅ Test 8 Passed! Physical checkup logged.');
    } else {
      throw new Error(`Test 8 Failed: Status ${checkupRes.status}`);
    }

    // 9. Add Prescription details
    console.log('\n⏳ Test 9: Adding prescription records...');
    const prescRes = await makeRequest({
      hostname: 'localhost',
      port: PORT,
      path: `/api/treatments/${treatmentId}/prescription`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${adminToken}`
      }
    }, {
      medicationName: 'Paracetamol 500mg',
      dosage: '1 Tablet',
      frequency: 'Thrice a day',
      duration: '3 days',
      instructions: 'Take after meals for fever control',
      appointmentId: appointmentId
    });

    if (prescRes.status === 200 && prescRes.body.success) {
      console.log('✅ Test 9 Passed! Prescription added successfully.');
    } else {
      throw new Error(`Test 9 Failed: Status ${prescRes.status}`);
    }

    // Clean up test database user
    console.log('\n🧹 Cleaning up test users from database...');
    await Patient.findByIdAndDelete(patientId);
    await User.findOneAndDelete({ email: 'test.patient@test.com' });
    await Appointment.findByIdAndDelete(appointmentId);
    await Treatment.findByIdAndDelete(treatmentId);
    console.log('✅ Clean up complete.');

    console.log('\n==================================================');
    console.log('         ALL TESTS COMPLETED SUCCESSFULLY!  🎉     ');
    console.log('==================================================\n');

    shutdown(0);
  } catch (err) {
    console.error('\n❌ ERROR RUNNING TESTS:', err.message);
    shutdown(1);
  }
};

const shutdown = (code) => {
  if (server) {
    server.close(() => {
      mongoose.connection.close().then(() => {
        console.log('Test server shut down.');
        process.exit(code);
      });
    });
  } else {
    process.exit(code);
  }
};

// Connect DB first, then spin up Express server
mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/healthcare_system').then(() => {
  server = app.listen(PORT, () => {
    console.log(`Test Express server running on port ${PORT}`);
    runTests();
  });
}).catch(err => {
  console.error('Failed to connect to MongoDB:', err);
  process.exit(1);
});
