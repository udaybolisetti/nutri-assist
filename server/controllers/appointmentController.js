const Appointment = require('../models/Appointment');
const Client = require('../models/Client');

// @desc    Get appointments
// @route   GET /api/appointments
// @access  Private
const getAppointments = async (req, res) => {
  const { page = 1, limit = 20, status } = req.query;
  let query = {};

  if (req.user.role === 'dietitian') {
    query.dietitianId = req.user._id;
  } else if (req.user.role === 'user') {
    const client = await Client.findOne({ userId: req.user._id });
    if (!client) return res.status(200).json({ success: true, data: [] });
    query.clientId = client._id;
  }

  if (status) query.status = status;

  const total = await Appointment.countDocuments(query);
  const appointments = await Appointment.find(query)
    .populate({ path: 'clientId', populate: { path: 'userId', select: 'name email profileImage' } })
    .populate('dietitianId', 'name email profileImage')
    .sort('date')
    .limit(limit * 1)
    .skip((page - 1) * limit);

  res.status(200).json({ success: true, count: appointments.length, total, data: appointments });
};

// @desc    Create appointment
// @route   POST /api/appointments
// @access  User, Dietitian
const createAppointment = async (req, res) => {
  let clientId = req.body.clientId;

  if (req.user.role === 'user') {
    const client = await Client.findOne({ userId: req.user._id });
    if (!client) return res.status(404).json({ success: false, message: 'Client profile not found' });
    clientId = client._id;
  }

  const appointment = await Appointment.create({ ...req.body, clientId });
  res.status(201).json({ success: true, message: 'Appointment scheduled', data: appointment });
};

// @desc    Update appointment status
// @route   PUT /api/appointments/:id
// @access  Dietitian
const updateAppointment = async (req, res) => {
  const appointment = await Appointment.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });
  res.status(200).json({ success: true, message: 'Appointment updated', data: appointment });
};

// @desc    Delete appointment
// @route   DELETE /api/appointments/:id
// @access  User, Dietitian, Admin
const deleteAppointment = async (req, res) => {
  await Appointment.findByIdAndDelete(req.params.id);
  res.status(200).json({ success: true, message: 'Appointment cancelled' });
};

module.exports = { getAppointments, createAppointment, updateAppointment, deleteAppointment };
