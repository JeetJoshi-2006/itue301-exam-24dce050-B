require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Doctor = require('./models/Doctor');
const Appointment = require('./models/Appointment');

const SEED_DOCTORS = [
  {
    name: 'Dr. Aarav Sharma',
    email: 'aarav.sharma@medslot.com',
    phone: '9876543210',
    specialization: 'Cardiology',
    consultationFee: 800,
    isAvailable: true,
  },
  {
    name: 'Dr. Priya Nair',
    email: 'priya.nair@medslot.com',
    phone: '9876543211',
    specialization: 'Dermatology',
    consultationFee: 600,
    isAvailable: true,
  },
  {
    name: 'Dr. Rohan Verma',
    email: 'rohan.verma@medslot.com',
    phone: '9876543212',
    specialization: 'Orthopedics',
    consultationFee: 1000,
    isAvailable: true,
  },
  {
    name: 'Dr. Meera Iyer',
    email: 'meera.iyer@medslot.com',
    phone: '9876543213',
    specialization: 'Pediatrics',
    consultationFee: 500,
    isAvailable: false, // Unavailable doctor for repeatable validation testing
  },
];

const SEED_PATIENTS = [
  {
    name: 'Ananya Patel',
    email: 'patient1@medslot.com',
    phone: '9123456780',
  },
  {
    name: 'Kabir Mehta',
    email: 'patient2@medslot.com',
    phone: '9123456781',
  },
];

const seed = async () => {
  try {
    await connectDB();

    await Appointment.deleteMany({});
    await Doctor.deleteMany({});
    await User.deleteMany({});

    // Ensure indexes (including partial unique index) are created cleanly
    await Appointment.syncIndexes();

    const createdDoctors = [];
    for (const docData of SEED_DOCTORS) {
      const doctorUser = await User.create({
        name: docData.name,
        email: docData.email,
        password: 'Password@123',
        phone: docData.phone,
        role: 'doctor',
      });

      const doctor = await Doctor.create({
        userId: doctorUser._id,
        name: docData.name,
        specialization: docData.specialization,
        consultationFee: docData.consultationFee,
        isAvailable: docData.isAvailable,
      });

      createdDoctors.push({ doctor, email: docData.email });
    }

    for (const patData of SEED_PATIENTS) {
      await User.create({
        name: patData.name,
        email: patData.email,
        password: 'Password@123',
        phone: patData.phone,
        role: 'patient',
      });
    }

    console.log('Seed completed successfully!');
    console.log(`Seeded ${createdDoctors.length} doctors (including 1 unavailable doctor) and ${SEED_PATIENTS.length} patients.`);
    console.log('Demo credentials (password: Password@123):');
    createdDoctors.forEach(({ doctor, email }) => {
      console.log(`  Doctor: ${email} | ${doctor.name} (${doctor.specialization}) | available=${doctor.isAvailable} | id=${doctor._id}`);
    });
    SEED_PATIENTS.forEach((p) => {
      console.log(`  Patient: ${p.email} | ${p.name}`);
    });
  } catch (error) {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seed();
