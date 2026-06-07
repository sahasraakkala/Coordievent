const { Service, User, Category } = require('../models');
const { Op } = require('sequelize');

const getAllServices = async (req, res) => {
  try {
    const { categoryId, location, keyword, minPrice, maxPrice } = req.query;
    
    let whereClause = {};

    if (categoryId) whereClause.categoryId = categoryId;
    if (location) whereClause.location = { [Op.iLike]: `%${location}%` };
    if (keyword) {
      whereClause[Op.or] = [
        { title: { [Op.iLike]: `%${keyword}%` } },
        { description: { [Op.iLike]: `%${keyword}%` } }
      ];
    }
    if (minPrice) whereClause.price = { ...whereClause.price, [Op.gte]: minPrice };
    if (maxPrice) whereClause.price = { ...whereClause.price, [Op.lte]: maxPrice };

    const services = await Service.findAll({
      where: whereClause,
      include: [
        { model: Category, as: 'category' },
        { model: User, as: 'provider', attributes: ['id', 'name', 'username', 'portfolioUrl'] }
      ]
    });
    
    res.json(services);
  } catch (error) {
    console.error('Error fetching services:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

const getServiceById = async (req, res) => {
  try {
    const service = await Service.findByPk(req.params.id, {
      include: [
        { model: Category, as: 'category' },
        { model: User, as: 'provider', attributes: ['id', 'name', 'username', 'portfolioUrl'] }
      ]
    });
    
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }
    
    res.json(service);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

const getMyServices = async (req, res) => {
  try {
    const services = await Service.findAll({
      where: { providerId: req.user.id },
      include: [{ model: Category, as: 'category' }]
    });
    res.json(services);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

const createService = async (req, res) => {
  try {
    const provider = await User.findByPk(req.user.id);
    if (provider.providerStatus !== 'APPROVED') {
      return res.status(403).json({ 
        message: `Your provider account is currently ${provider.providerStatus}. You cannot create services until you are approved.` 
      });
    }

    const { categoryId, title, description, location, price, bookingType, imageUrl } = req.body;
    
    const service = await Service.create({
      providerId: req.user.id,
      categoryId,
      title,
      description,
      location,
      price,
      bookingType,
      imageUrl
    });

    res.status(201).json(service);
  } catch (error) {
    console.error('Create service error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

const updateService = async (req, res) => {
  try {
    const { id } = req.params;
    const service = await Service.findByPk(id);
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }
    if (service.providerId !== req.user.id) {
      return res.status(403).json({ message: 'You do not have permission to edit this service' });
    }

    const { categoryId, title, description, location, price, bookingType, imageUrl } = req.body;
    await service.update({
      categoryId,
      title,
      description,
      location,
      price,
      bookingType,
      imageUrl
    });

    res.json(service);
  } catch (error) {
    console.error('Update service error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

const deleteService = async (req, res) => {
  try {
    const { id } = req.params;
    const service = await Service.findByPk(id);
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }
    if (service.providerId !== req.user.id) {
      return res.status(403).json({ message: 'You do not have permission to delete this service' });
    }

    await service.destroy();
    res.json({ message: 'Service deleted successfully' });
  } catch (error) {
    console.error('Delete service error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = {
  getAllServices,
  getServiceById,
  getMyServices,
  createService,
  updateService,
  deleteService
};
