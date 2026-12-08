const Doctor = require('../models/Doctor');
const {
  getDoctorsCache,
  setDoctorsCache,
  invalidateDoctorsCache,
} = require('../services/doctorCache');

const getDoctors = async (req, res, next) => {
  try {
    const cachedDoctors = getDoctorsCache();
    if (cachedDoctors) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({
        success: true,
        count: cachedDoctors.length,
        data: cachedDoctors,
      });
    }

    const doctors = await Doctor.find().sort({ name: 1 }).lean();
    setDoctorsCache(doctors);

    res.set('X-Cache', 'MISS');
    return res.status(200).json({
      success: true,
      count: doctors.length,
      data: doctors,
    });
  } catch (error) {
    next(error);
  }
};

const toggleDoctorAvailability = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found.',
      });
    }

    if (doctor.userId && doctor.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you can only update your own availability.',
      });
    }

    if (req.body && typeof req.body.isAvailable === 'boolean') {
      doctor.isAvailable = req.body.isAvailable;
    } else {
      doctor.isAvailable = !doctor.isAvailable;
    }

    await doctor.save();
    invalidateDoctorsCache();

    return res.status(200).json({
      success: true,
      message: `Doctor availability set to ${doctor.isAvailable}.`,
      data: doctor,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDoctors,
  toggleDoctorAvailability,
};
