import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import './Home.css';

const Home = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  // Data states
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [catLoading, setCatLoading] = useState(true);

  // Search/Filter states
  const [searchParams, setSearchParams] = useState({
    keyword: '',
    location: '',
    categoryId: '',
    minPrice: '',
    maxPrice: ''
  });
  const [isFiltered, setIsFiltered] = useState(false);

  // Modal states
  const [activeModal, setActiveModal] = useState(null); // 'booking', 'reviews', 'vendor'
  const [selectedService, setSelectedService] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);

  // Booking Form State
  const [bookingForm, setBookingForm] = useState({
    startDate: '',
    endDate: '',
    startTime: '',
    endTime: ''
  });
  const [bookingError, setBookingError] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState(false);

  // Toast Notification State
  const [toast, setToast] = useState({ message: '', type: 'success', visible: false });

  const showToast = (message, type = 'success') => {
    setToast({ message, type, visible: true });
    setTimeout(() => {
      setToast(prev => ({ ...prev, visible: false }));
    }, 3500);
  };

  // Initial Fetching
  const fetchServices = async (queryString = '') => {
    setLoading(true);
    try {
      const response = await axios.get(`/api/services${queryString}`);
      setServices(response.data);
    } catch (error) {
      console.error('Failed to fetch services', error);
      showToast('Failed to load services', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    setCatLoading(true);
    try {
      const response = await axios.get('/api/categories');
      setCategories(response.data);
    } catch (error) {
      console.error('Failed to fetch categories', error);
    } finally {
      setCatLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
    fetchCategories();
  }, []);

  // Filter handlers
  const handleSearchChange = (e) => {
    const { name, value } = e.target;
    setSearchParams(prev => ({ ...prev, [name]: value }));
  };

  const executeSearch = (overrideParams = null) => {
    const params = overrideParams || searchParams;
    let urlParams = new URLSearchParams();
    if (params.keyword) urlParams.append('keyword', params.keyword);
    if (params.location) urlParams.append('location', params.location);
    if (params.categoryId) urlParams.append('categoryId', params.categoryId);
    if (params.minPrice) urlParams.append('minPrice', params.minPrice);
    if (params.maxPrice) urlParams.append('maxPrice', params.maxPrice);

    const query = urlParams.toString() ? `?${urlParams.toString()}` : '';
    setIsFiltered(!!urlParams.toString());
    fetchServices(query);
  };

  const clearFilters = () => {
    const reset = {
      keyword: '',
      location: '',
      categoryId: '',
      minPrice: '',
      maxPrice: ''
    };
    setSearchParams(reset);
    setIsFiltered(false);
    fetchServices();
  };

  const filterByCategory = (catId) => {
    const updated = { ...searchParams, categoryId: catId };
    setSearchParams(updated);
    executeSearch(updated);
    document.getElementById('services-section-title').scrollIntoView({ behavior: 'smooth' });
  };

  // Modal triggers
  const triggerVendorModal = (service) => {
    setSelectedService(service);
    setActiveModal('vendor');
  };

  const triggerReviewsModal = async (service) => {
    setSelectedService(service);
    setActiveModal('reviews');
    setReviewsLoading(true);
    try {
      const response = await axios.get(`/api/reviews/service/${service.id}`);
      setReviews(response.data);
    } catch (error) {
      console.error('Failed to fetch reviews', error);
      showToast('Failed to load reviews', 'error');
    } finally {
      setReviewsLoading(false);
    }
  };

  const triggerBookingModal = (service) => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (user.role !== 'CUSTOMER') {
      showToast('Only customers can book services.', 'error');
      return;
    }

    setSelectedService(service);
    setBookingSuccess(false);
    setBookingError('');
    setBookingForm({
      startDate: '',
      endDate: '',
      startTime: '',
      endTime: ''
    });
    setActiveModal('booking');
  };

  const closeModal = () => {
    setActiveModal(null);
    setSelectedService(null);
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setBookingError('');
    try {
      const payload = {
        serviceId: selectedService.id,
        startDate: bookingForm.startDate,
        endDate: selectedService.bookingType === 'MULTI_DAY' ? bookingForm.endDate : bookingForm.startDate,
        startTime: bookingForm.startTime ? `${bookingForm.startTime}:00` : undefined,
        endTime: bookingForm.endTime ? `${bookingForm.endTime}:00` : undefined
      };

      await axios.post('/api/bookings', payload);
      setBookingSuccess(true);
      showToast('Booking request sent successfully!');
    } catch (error) {
      setBookingError(error.response?.data?.message || 'Failed to submit booking request.');
    }
  };

  return (
    <div className="home-page">
      {/* Toast Alert */}
      {toast.visible && (
        <div className={`global-toast ${toast.type}`}>
          <i className={`fa-solid ${toast.type === 'success' ? 'fa-circle-check' : 'fa-triangle-exclamation'} toast-icon`}></i>
          <span>{toast.message}</span>
        </div>
      )}

      {/* Hero / Header Search Section */}
      <div className="hero-section">
        <div className="container text-center">
          <h1 className="hero-title">Find the Perfect Services for Your Event</h1>
          <p className="hero-subtitle">Discover top-rated vendors, venues, catering, decors and entertainers for your special occasions.</p>
          
          {/* Advanced Search Grid */}
          <div className="search-bar-container">
            <div className="search-field">
              <i className="fa-solid fa-magnifying-glass search-icon"></i>
              <input 
                type="text" 
                name="keyword"
                placeholder="Keywords..." 
                value={searchParams.keyword}
                onChange={handleSearchChange}
              />
            </div>
            <div className="search-field border-left">
              <i className="fa-solid fa-location-dot search-icon"></i>
              <input 
                type="text" 
                name="location"
                placeholder="Location..." 
                value={searchParams.location}
                onChange={handleSearchChange}
              />
            </div>
            <div className="search-field border-left price-inputs">
              <i className="fa-solid fa-indian-rupee-sign search-icon"></i>
              <input 
                type="number" 
                name="minPrice"
                placeholder="Min Price" 
                value={searchParams.minPrice}
                onChange={handleSearchChange}
              />
              <span className="price-separator">|</span>
              <input 
                type="number" 
                name="maxPrice"
                placeholder="Max Price" 
                value={searchParams.maxPrice}
                onChange={handleSearchChange}
              />
            </div>
            <div className="search-field border-left select-field">
              <i className="fa-solid fa-tags search-icon"></i>
              <select 
                name="categoryId" 
                value={searchParams.categoryId} 
                onChange={handleSearchChange}
              >
                <option value="">All Categories</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>
            <button className="search-btn" onClick={() => executeSearch()}>
              Search
            </button>
          </div>
        </div>
      </div>

      {/* Main Categories Section */}
      <div className="container categories-section">
        <h2 className="section-title"><i className="fa-solid fa-icons section-icon"></i> Browse Categories</h2>
        {catLoading ? (
          <div className="categories-skeleton">
            <div className="skeleton-card"></div>
            <div className="skeleton-card"></div>
            <div className="skeleton-card"></div>
            <div className="skeleton-card"></div>
          </div>
        ) : (
          <div className="categories-grid">
            {categories.map(cat => (
              <div 
                key={cat.id} 
                className="category-card" 
                onClick={() => filterByCategory(cat.id)}
              >
                <div className="category-img-wrapper">
                  <img src={cat.imageUrl || 'https://images.unsplash.com/photo-1469371670807-013ccf25f16a?w=400'} alt={cat.name} />
                  <div className="category-overlay"></div>
                  <h3 className="category-name">{cat.name}</h3>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Services Listing Section */}
      <div className="container services-section" id="services-section-title">
        <div className="services-header">
          <h2 className="section-title">
            {isFiltered ? 'Search Results' : 'Featured Services'}
          </h2>
          {isFiltered && (
            <button className="clear-filters-btn" onClick={clearFilters}>
              Clear Filters
            </button>
          )}
        </div>

        {loading ? (
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Loading amazing services...</p>
          </div>
        ) : (
          <>
            <div className="services-grid">
              {services.map(service => {
                const formattedPrice = parseFloat(service.price).toLocaleString('en-IN', {
                  style: 'currency',
                  currency: 'INR',
                  maximumFractionDigits: 0
                });
                return (
                  <div key={service.id} className="service-card">
                    <div className="service-img-wrapper">
                      <img src={service.imageUrl || 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=500'} alt={service.title} />
                      <span className="service-category-badge">{service.category?.name}</span>
                    </div>
                    <div className="service-content">
                      <div className="service-card-header">
                        <h3 className="service-title">{service.title}</h3>
                        <span className="service-price">{formattedPrice}</span>
                      </div>
                      <p className="service-description">{service.description}</p>
                      
                      <div className="service-metadata">
                        <div className="meta-item">
                          <i className="fa-solid fa-location-dot"></i>
                          <span>{service.location}</span>
                          <a 
                            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(service.location)}`} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="map-link"
                          >
                            <i className="fa-solid fa-arrow-up-right-from-square"></i> Map
                          </a>
                        </div>
                        <div className="meta-item">
                          <i className="fa-solid fa-calendar-day"></i>
                          <span>Booking Mode: <strong className="booking-type-badge">{service.bookingType}</strong></span>
                        </div>
                      </div>

                      <hr className="divider" />

                      <div className="service-actions">
                        <button 
                          className="btn-secondary-custom" 
                          onClick={() => triggerVendorModal(service)}
                        >
                          <i className="fa-solid fa-user-tie"></i> Provider
                        </button>
                        <div className="actions-right">
                          <button 
                            className="btn-outline-star"
                            onClick={() => triggerReviewsModal(service)}
                          >
                            <i className="fa-solid fa-star"></i> Reviews
                          </button>
                          <button 
                            className="btn-primary-custom"
                            onClick={() => triggerBookingModal(service)}
                          >
                            Book Now
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            {services.length === 0 && (
              <div className="empty-state">
                <i className="fa-solid fa-box-open empty-icon"></i>
                <p>No services found matching your criteria.</p>
              </div>
            )}
          </>
        )}
      </div>

      {/* --- MODALS --- */}

      {/* Booking Modal */}
      {activeModal === 'booking' && selectedService && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Book Event Service</h2>
              <button className="close-btn" onClick={closeModal}>
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>
            <div className="modal-body">
              {bookingSuccess ? (
                <div className="success-state text-center">
                  <div className="success-icon-wrapper">
                    <i className="fa-solid fa-check"></i>
                  </div>
                  <h3>Request Submitted!</h3>
                  <p>The provider will review your booking request. You can monitor the status on your Dashboard.</p>
                  <button className="btn-primary mt-4" onClick={() => { closeModal(); navigate('/dashboard'); }}>
                    Go to Dashboard
                  </button>
                </div>
              ) : (
                <form onSubmit={handleBookingSubmit} className="modal-form">
                  <p className="form-summary">You are requesting to book: <strong>{selectedService.title}</strong></p>
                  
                  {bookingError && <div className="error-message">{bookingError}</div>}

                  {selectedService.bookingType === 'MULTI_DAY' ? (
                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">Start Date</label>
                        <input 
                          type="date" 
                          required 
                          className="form-input"
                          min={new Date().toISOString().split('T')[0]}
                          value={bookingForm.startDate}
                          onChange={e => setBookingForm({ ...bookingForm, startDate: e.target.value })}
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">End Date</label>
                        <input 
                          type="date" 
                          required 
                          className="form-input"
                          min={bookingForm.startDate || new Date().toISOString().split('T')[0]}
                          value={bookingForm.endDate}
                          onChange={e => setBookingForm({ ...bookingForm, endDate: e.target.value })}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="form-group">
                      <label className="form-label">Date</label>
                      <input 
                        type="date" 
                        required 
                        className="form-input"
                        min={new Date().toISOString().split('T')[0]}
                        value={bookingForm.startDate}
                        onChange={e => setBookingForm({ ...bookingForm, startDate: e.target.value })}
                      />
                    </div>
                  )}

                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Start Time</label>
                      <input 
                        type="time" 
                        required 
                        className="form-input"
                        value={bookingForm.startTime}
                        onChange={e => setBookingForm({ ...bookingForm, startTime: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">End Time</label>
                      <input 
                        type="time" 
                        required 
                        className="form-input"
                        value={bookingForm.endTime}
                        onChange={e => setBookingForm({ ...bookingForm, endTime: e.target.value })}
                      />
                    </div>
                  </div>

                  <button type="submit" className="btn-primary mt-3">
                    Send Request to Provider
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Reviews Modal */}
      {activeModal === 'reviews' && selectedService && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content reviews-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{selectedService.title} Reviews</h2>
              <button className="close-btn" onClick={closeModal}>
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>
            <div className="modal-body overflow-y">
              {reviewsLoading ? (
                <div className="loading-container py-4">
                  <div className="spinner"></div>
                </div>
              ) : (
                <div className="reviews-list">
                  {reviews.map(review => {
                    const stars = [];
                    for (let i = 1; i <= 5; i++) {
                      stars.push(
                        <i 
                          key={i} 
                          className={`fa-star ${i <= review.rating ? 'fa-solid text-yellow' : 'fa-regular text-muted'}`}
                        ></i>
                      );
                    }
                    return (
                      <div key={review.id} className="review-item">
                        <div className="review-meta">
                          <span className="reviewer-name">
                            <i className="fa-solid fa-circle-user reviewer-icon"></i>
                            {review.booking?.customer?.name || 'Anonymous Customer'}
                          </span>
                          <div className="review-rating">{stars}</div>
                        </div>
                        <p className="review-comment">"{review.comment}"</p>
                      </div>
                    );
                  })}
                  {reviews.length === 0 && (
                    <div className="empty-reviews text-center py-4">
                      <i className="fa-regular fa-comment-dots empty-reviews-icon"></i>
                      <p>No reviews yet for this service.</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Vendor details modal */}
      {activeModal === 'vendor' && selectedService && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content vendor-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header bg-gray-50">
              <h2>Provider Details</h2>
              <button className="close-btn" onClick={closeModal}>
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>
            <div className="modal-body">
              <div className="vendor-info-list">
                <div className="vendor-info-card">
                  <i className="fa-solid fa-user vendor-card-icon color-blue"></i>
                  <div>
                    <span className="vendor-card-label">Provider Name</span>
                    <p className="vendor-card-value">{selectedService.provider?.name || 'Not Provided'}</p>
                  </div>
                </div>
                <div className="vendor-info-card">
                  <i className="fa-solid fa-phone vendor-card-icon color-green"></i>
                  <div>
                    <span className="vendor-card-label">Phone Number</span>
                    <p className="vendor-card-value">
                      <a href={`tel:${selectedService.provider?.phoneNumber || ''}`}>
                        {selectedService.provider?.phoneNumber || 'Not Provided'}
                      </a>
                    </p>
                  </div>
                </div>
                <div className="vendor-info-card">
                  <i className="fa-solid fa-envelope vendor-card-icon color-red"></i>
                  <div>
                    <span className="vendor-card-label">Email Address</span>
                    <p className="vendor-card-value">
                      <a href={`mailto:${selectedService.provider?.email || ''}`}>
                        {selectedService.provider?.email || 'Not Provided'}
                      </a>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
