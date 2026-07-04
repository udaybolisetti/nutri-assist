const Client = require('../models/Client');
const User = require('../models/User');

// @desc    Get all clients (dietitian sees own; admin sees all)
// @route   GET /api/clients
// @access  Dietitian, Admin
const getClients = async (req, res) => {
  const { page = 1, limit = 20, search } = req.query;

  let query = {};
  if (req.user.role === 'dietitian') {
    query.dietitianId = req.user._id;
  }

  const clients = await Client.find(query)
    .populate('userId', 'name email phone age gender height weight goal profileImage')
    .populate('dietitianId', 'name email')
    .sort('-createdAt')
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await Client.countDocuments(query);

  // Filter by search on populated fields (in memory for simplicity)
  let filtered = clients;
  if (search) {
    filtered = clients.filter(c =>
      c.userId?.name?.toLowerCase().includes(search.toLowerCase()) ||
      c.userId?.email?.toLowerCase().includes(search.toLowerCase())
    );
  }

  res.status(200).json({
    success: true,
    count: filtered.length,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / limit),
    data: filtered,
  });
};

// @desc    Get single client
// @route   GET /api/clients/:id
// @access  Dietitian (own), Admin
const getClient = async (req, res) => {
  const client = await Client.findById(req.params.id)
    .populate('userId', 'name email phone age gender height weight goal profileImage createdAt')
    .populate('dietitianId', 'name email');

  if (!client) {
    return res.status(404).json({ success: false, message: 'Client not found' });
  }

  if (req.user.role === 'dietitian' && client.dietitianId?._id.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }

  res.status(200).json({ success: true, data: client });
};

// @desc    Get client profile for logged-in user
// @route   GET /api/clients/me
// @access  User
const getMyClientProfile = async (req, res) => {
  const client = await Client.findOne({ userId: req.user._id })
    .populate('dietitianId', 'name email profileImage');

  if (!client) {
    return res.status(404).json({ success: false, message: 'Client profile not found' });
  }

  res.status(200).json({ success: true, data: client });
};

// @desc    Update client profile
// @route   PUT /api/clients/:id
// @access  Dietitian, Admin, User (own)
const updateClient = async (req, res) => {
  let client;

  if (req.user.role === 'user') {
    client = await Client.findOne({ userId: req.user._id });
  } else {
    client = await Client.findById(req.params.id);
  }

  if (!client) {
    return res.status(404).json({ success: false, message: 'Client not found' });
  }

  const updatedClient = await Client.findByIdAndUpdate(client._id, req.body, {
    new: true,
    runValidators: true,
  }).populate('userId', 'name email').populate('dietitianId', 'name email');

  res.status(200).json({ success: true, message: 'Client updated', data: updatedClient });
};

// @desc    Assign dietitian to client
// @route   PUT /api/clients/:id/assign
// @access  Admin, Dietitian
const assignDietitian = async (req, res) => {
  const { dietitianId } = req.body;

  const dietitian = await User.findOne({ _id: dietitianId, role: 'dietitian', isApproved: true });
  if (!dietitian) {
    return res.status(404).json({ success: false, message: 'Approved dietitian not found' });
  }

  const client = await Client.findByIdAndUpdate(
    req.params.id,
    { dietitianId },
    { new: true }
  ).populate('userId', 'name email').populate('dietitianId', 'name email');

  if (!client) {
    return res.status(404).json({ success: false, message: 'Client not found' });
  }

  res.status(200).json({ success: true, message: 'Dietitian assigned', data: client });
};

// @desc    Delete client (admin only)
// @route   DELETE /api/clients/:id
// @access  Admin
const deleteClient = async (req, res) => {
  const client = await Client.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
  if (!client) {
    return res.status(404).json({ success: false, message: 'Client not found' });
  }
  res.status(200).json({ success: true, message: 'Client deactivated' });
};

module.exports = { getClients, getClient, getMyClientProfile, updateClient, assignDietitian, deleteClient };
