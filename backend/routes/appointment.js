const express = require('express');
const router = express.Router();
const { Appointment, Doctor } = require('../models/Appointment');
const { protect } = require('../middleware/auth');

// Helper to seed initial doctors if empty
const seedDoctorsIfNeeded = async () => {
    const count = await Doctor.countDocuments();
    if (count === 0) {
        await Doctor.insertMany([
            { 
              name: "Dr. Sarah Jenkins", 
              specialization: "Clinical Psychologist", 
              experience: "15 yrs",
              rating: 4.9,
              reviews: 128,
              clinicName: "Apollo Clinic, Bhubaneswar",
              fee: 500,
              distance: "2.3 km away",
              image: "https://images.unsplash.com/photo-1559839734-2b71f153678e?auto=format&fit=crop&q=80&w=400",
              about: "Dr. Jenkins specializes in Cognitive Behavioral Therapy and anxiety management. With over 15 years of experience, she has helped thousands find their inner balance.",
              availableSlots: [
                { date: new Date().toISOString().split('T')[0], slots: ["09:00 AM", "10:30 AM", "01:00 PM"] },
                { date: new Date(Date.now() + 86400000).toISOString().split('T')[0], slots: ["10:30 AM", "11:45 AM", "02:00 PM", "04:30 PM"] }
              ]
            },
            { 
              name: "Dr. Priya Sharma", 
              specialization: "Therapist", 
              experience: "8 yrs",
              rating: 4.8,
              reviews: 85,
              clinicName: "MindWell Center",
              fee: 800,
              distance: "1.5 km away",
              image: "https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&q=80&w=400",
              about: "Focuses on holistic mental wellness and relationship counseling.",
              availableSlots: [
                { date: new Date().toISOString().split('T')[0], slots: ["01:00 PM", "03:15 PM", "04:30 PM"] }
              ]
            },
            { 
               name: "Dr. Michael Chen", 
               specialization: "Psychiatrist", 
               experience: "12 yrs",
               rating: 4.7,
               reviews: 210,
               clinicName: "City Hospital",
               fee: 1200,
               distance: "4.8 km away",
               image: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=400",
               about: "Specialist in medication management and neurological wellness.",
               availableSlots: [
                 { date: new Date(Date.now() + 86400000).toISOString().split('T')[0], slots: ["09:00 AM", "10:00 AM"] }
               ]
             }
        ]);
    }
};

// GET /api/doctors
router.get('/doctors', async (req, res) => {
  try {
    await seedDoctorsIfNeeded();
    const { search, specialty } = req.query;
    let query = {};
    if (search) query.name = { $regex: search, $options: 'i' };
    if (specialty) query.specialization = specialty;
    
    const doctors = await Doctor.find(query);
    res.json(doctors);
  } catch (error) {
    // Fallback: return static mock data when DB is unavailable
    console.log('DB unavailable, returning mock doctors');
    const mockDoctors = [
      {
        _id: "mock_doc1",
        name: "Dr. Sarah Jenkins",
        specialization: "Clinical Psychologist",
        experience: "15 yrs",
        rating: 4.9,
        reviews: 128,
        clinicName: "Apollo Clinic, Bhubaneswar",
        fee: 500,
        distance: "2.3 km away",
        image: "https://images.unsplash.com/photo-1559839734-2b71f153678e?auto=format&fit=crop&q=80&w=400",
        about: "Specializes in CBT and anxiety management with 15+ years of experience.",
        availability: "today",
        availableSlots: [
          { date: new Date().toISOString().split('T')[0], slots: ["09:00 AM", "10:30 AM", "01:00 PM"] }
        ]
      },
      {
        _id: "mock_doc2",
        name: "Dr. Priya Sharma",
        specialization: "Therapist",
        experience: "8 yrs",
        rating: 4.8,
        reviews: 85,
        clinicName: "MindWell Center",
        fee: 800,
        distance: "1.5 km away",
        image: "https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&q=80&w=400",
        about: "Focuses on holistic mental wellness and relationship counseling.",
        availability: "today",
        availableSlots: [
          { date: new Date().toISOString().split('T')[0], slots: ["01:00 PM", "03:15 PM", "04:30 PM"] }
        ]
      },
      {
        _id: "mock_doc3",
        name: "Dr. Michael Chen",
        specialization: "Psychiatrist",
        experience: "12 yrs",
        rating: 4.7,
        reviews: 210,
        clinicName: "City Hospital",
        fee: 1200,
        distance: "4.8 km away",
        image: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=400",
        about: "Specialist in medication management and neurological wellness.",
        availability: "tomorrow",
        availableSlots: [
          { date: new Date(Date.now() + 86400000).toISOString().split('T')[0], slots: ["09:00 AM", "10:00 AM"] }
        ]
      }
    ];
    res.json(mockDoctors);
  }
});

// GET /api/doctors/:id
router.get('/doctors/:id', async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });
    res.json(doctor);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/doctors/:id/slots
router.get('/doctors/:id/slots', async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });
    res.json(doctor.availableSlots);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/appointments/book
router.post('/appointments/book', protect, async (req, res) => {
  try {
    const { doctorId, date, time, problemDescription, patientDetails } = req.body;
    
    // Check double booking
    const existing = await Appointment.findOne({ doctorId, date, time, status: 'booked' });
    if (existing) {
        return res.status(400).json({ message: 'Slot already booked' });
    }

    // Verify slot in Doctor availability and remove it!
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

    const daySchedule = doctor.availableSlots.find(s => s.date === date);
    if (!daySchedule || !daySchedule.slots.includes(time)) {
       return res.status(400).json({ message: 'Slot not available' });
    }

    // Remove slot from doctor
    daySchedule.slots = daySchedule.slots.filter(s => s !== time);
    await doctor.save();

    const appointment = await Appointment.create({
      patientId: req.user._id,
      doctorId,
      date,
      time,
      status: 'booked',
      problemDescription,
      patientDetails
    });

    res.status(201).json(appointment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/appointments/user
router.get('/appointments/user', protect, async (req, res) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user._id })
           .populate('doctorId', 'name specialization rating image')
           .sort({ date: 1, time: 1 });
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/appointments/cancel
router.post('/appointments/cancel', protect, async (req, res) => {
  try {
    const { appointmentId } = req.body;
    const appointment = await Appointment.findById(appointmentId);

    if (!appointment) return res.status(404).json({ message: 'Not found' });
    if (appointment.patientId.toString() !== req.user._id.toString()) return res.status(401).json({ message: 'Not authorized' });

    // Re-add the slot to the doctor
    const doctor = await Doctor.findById(appointment.doctorId);
    if (doctor) {
       const daySchedule = doctor.availableSlots.find(s => s.date === appointment.date);
       if (daySchedule) {
          if (!daySchedule.slots.includes(appointment.time)) {
             daySchedule.slots.push(appointment.time);
             daySchedule.slots.sort();
          }
       } else {
          doctor.availableSlots.push({ date: appointment.date, slots: [appointment.time] });
       }
       await doctor.save();
    }

    appointment.status = 'cancelled';
    await appointment.save();

    res.json(appointment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
