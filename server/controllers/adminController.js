const { User } = require('../models');

const getAllProviders = async (req, res) => {
  try {
    const providers = await User.findAll({
      where: { role: 'PROVIDER' },
      attributes: { exclude: ['passwordHash'] } // Do not expose passwords
    });
    res.json(providers);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

const approveProvider = async (req, res) => {
  try {
    const provider = await User.findByPk(req.params.id);
    
    if (!provider) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    if (provider.role !== 'PROVIDER') {
      return res.status(400).json({ message: 'User is not a provider' });
    }
    
    provider.providerStatus = 'APPROVED';
    await provider.save();
    
    res.json({ message: 'Provider approved successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

const rejectProvider = async (req, res) => {
  try {
    const provider = await User.findByPk(req.params.id);
    
    if (!provider) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    if (provider.role !== 'PROVIDER') {
      return res.status(400).json({ message: 'User is not a provider' });
    }
    
    provider.providerStatus = 'REJECTED';
    await provider.save();
    
    res.json({ message: 'Provider rejected successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = {
  getAllProviders,
  approveProvider,
  rejectProvider
};
