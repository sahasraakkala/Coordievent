import React, { useContext, useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import './Dashboard.css';

const Dashboard = () => {
  const { user, loading, logout } = useContext(AuthContext);

  // General States
  const [activeTab, setActiveTab] = useState('overview');
  const [categories, setCategories] = useState([]);
  const [toast, setToast] = useState({ message: '', type: 'success', visible: false });

  // Data States
  const [customerBookings, setCustomerBookings] = useState([]);
  const [providerBookings, setProviderBookings] = useState([]);
  const [providerServices, setProviderServices] = useState([]);
  const [adminProviders, setAdminProviders] = useState([]);
  const [dataLoading, setDataLoading] = useState(false);

  // Forms / Modals
  const [serviceForm, setServiceForm] = useState({
    id: null, // null for create, defined for edit
    categoryId: '',
    title: '',
    description: '',
    location: '',
    price: '',
    bookingType: 'HOURLY',
    imageUrl: ''
  });
  const [showServiceModal, setShowServiceModal] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewForm, setReviewForm] = useState({
    bookingId: '',
    rating: 5,
    comment: ''
  });

  const showToast = (message, type = 'success') => {
    setToast({ message, type, visible: true });
    setTimeout(() => {
      setToast(prev => ({ ...prev, visible: false }));
    }, 3500);
  };

  useEffect(() => {
    if (user) {
      fetchCategories();
      fetchDashboardData();
    }
  }, [user, activeTab]);

  const fetchCategories = async () => {
    try {
      const res = await axios.get('/api/categories');
      setCategories(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchDashboardData = async () => {
    if (!user) return;
    setDataLoading(true);
    try {
      if (user.role === 'CUSTOMER') {
        if (activeTab === 'bookings' || activeTab === 'overview') {
          const res = await axios.get('/api/bookings/customer');
          setCustomerBookings(res.data);
        }
      } else if (user.role === 'PROVIDER') {
        if (activeTab === 'requests' || activeTab === 'overview') {
          const res = await axios.get('/api/bookings/provider');
          setProviderBookings(res.data);
        }
        if (activeTab === 'services' || activeTab === 'overview') {
          const res = await axios.get('/api/services/provider');
          setProviderServices(res.data);
        }
      } else if (user.role === 'ADMIN') {
        if (activeTab === 'providers' || activeTab === 'overview') {
          const res = await axios.get('/api/admin/providers');
          setAdminProviders(res.data);
        }
      }
    } catch (err) {
      console.error('Failed to load dashboard data', err);
      showToast('Error loading dashboard data', 'error');
    } finally {
      setDataLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container-dash">
        <div className="spinner-dash"></div>
        <p>Loading your space...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  // Action Handlers

  // 1. Customer Actions
  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    try {
      await axios.put(`/api/bookings/${bookingId}/status`, { status: 'CANCELLED' });
      showToast('Booking cancelled successfully!');
      fetchDashboardData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to cancel booking', 'error');
    }
  };

  const openReviewModal = (bookingId) => {
    setReviewForm({ bookingId, rating: 5, comment: '' });
    setShowReviewModal(true);
  };

  const submitReview = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/reviews', reviewForm);
      showToast('Review submitted successfully!');
      setShowReviewModal(false);
      fetchDashboardData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to submit review', 'error');
    }
  };

  // 2. Provider Actions
  const handleUpdateBookingStatus = async (bookingId, status) => {
    try {
      await axios.put(`/api/bookings/${bookingId}/status`, { status });
      showToast(`Booking request ${status.toLowerCase()}!`);
      fetchDashboardData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update booking status', 'error');
    }
  };

  const openAddServiceModal = () => {
    setServiceForm({
      id: null,
      categoryId: categories[0]?.id || '',
      title: '',
      description: '',
      location: '',
      price: '',
      bookingType: 'HOURLY',
      imageUrl: ''
    });
    setShowServiceModal(true);
  };

  const openEditServiceModal = (service) => {
    setServiceForm({
      id: service.id,
      categoryId: service.categoryId,
      title: service.title,
      description: service.description,
      location: service.location,
      price: service.price,
      bookingType: service.bookingType,
      imageUrl: service.imageUrl || ''
    });
    setShowServiceModal(true);
  };

  const handleSaveService = async (e) => {
    e.preventDefault();
    try {
      if (serviceForm.id) {
        // Edit Mode
        await axios.put(`/api/services/${serviceForm.id}`, serviceForm);
        showToast('Service updated successfully!');
      } else {
        // Create Mode
        await axios.post('/api/services', serviceForm);
        showToast('Service created successfully!');
      }
      setShowServiceModal(false);
      fetchDashboardData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save service', 'error');
    }
  };

  const handleDeleteService = async (serviceId) => {
    if (!window.confirm('Are you sure you want to delete this service?')) return;
    try {
      await axios.delete(`/api/services/${serviceId}`);
      showToast('Service deleted successfully!');
      fetchDashboardData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete service', 'error');
    }
  };

  // 3. Admin Actions
  const handleApproveProvider = async (providerId) => {
    try {
      await axios.put(`/api/admin/providers/${providerId}/approve`);
      showToast('Provider application approved!');
      fetchDashboardData();
    } catch (err) {
      showToast('Failed to approve provider', 'error');
    }
  };

  const handleRejectProvider = async (providerId) => {
    try {
      await axios.put(`/api/admin/providers/${providerId}/reject`);
      showToast('Provider application rejected/revoked');
      fetchDashboardData();
    } catch (err) {
      showToast('Failed to reject provider', 'error');
    }
  };

  // Rendering Helper Components

  const renderOverview = () => {
    if (user.role === 'CUSTOMER') {
      const totalBookings = customerBookings.length;
      const pendingBookings = customerBookings.filter(b => b.status === 'PENDING').length;
      const confirmedBookings = customerBookings.filter(b => b.status === 'CONFIRMED').length;

      return (
        <div className="overview-tab">
          <div className="welcome-banner">
            <h1>Welcome back, {user.name}!</h1>
            <p>Here is what's happening with your bookings today.</p>
          </div>
          <div className="stats-grid">
            <div className="stat-card blue">
              <i className="fa-solid fa-calendar-check stat-icon"></i>
              <div>
                <span className="stat-label">Total Bookings</span>
                <span className="stat-value">{totalBookings}</span>
              </div>
            </div>
            <div className="stat-card yellow">
              <i className="fa-solid fa-clock stat-icon"></i>
              <div>
                <span className="stat-label">Pending Approval</span>
                <span className="stat-value">{pendingBookings}</span>
              </div>
            </div>
            <div className="stat-card green">
              <i className="fa-solid fa-circle-check stat-icon"></i>
              <div>
                <span className="stat-label">Confirmed Slots</span>
                <span className="stat-value">{confirmedBookings}</span>
              </div>
            </div>
          </div>
        </div>
      );
    } else if (user.role === 'PROVIDER') {
      const pendingRequests = providerBookings.filter(b => b.status === 'PENDING').length;
      const totalServices = providerServices.length;

      const pStatus = user.providerStatus || 'PENDING';

      return (
        <div className="overview-tab">
          {pStatus === 'PENDING' && (
            <div className="alert-banner warning">
              <i className="fa-solid fa-clock-rotate-left alert-icon"></i>
              <div>
                <h4>Account Pending Approval</h4>
                <p>Your service provider profile is currently undergoing admin review. You will be able to post and manage services once approved.</p>
              </div>
            </div>
          )}
          {pStatus === 'REJECTED' && (
            <div className="alert-banner error">
              <i className="fa-solid fa-triangle-exclamation alert-icon"></i>
              <div>
                <h4>Account Request Rejected</h4>
                <p>Your application to register as a service provider has been rejected. Please contact support for more details.</p>
              </div>
            </div>
          )}

          <div className="welcome-banner">
            <h1>Welcome, {user.name}!</h1>
            <p>Manage your services, check incoming requests, and check your status.</p>
          </div>

          <div className="stats-grid">
            <div className="stat-card yellow">
              <i className="fa-solid fa-envelope-open-text stat-icon"></i>
              <div>
                <span className="stat-label">Booking Requests</span>
                <span className="stat-value">{pendingRequests}</span>
              </div>
            </div>
            <div className="stat-card blue">
              <i className="fa-solid fa-briefcase stat-icon"></i>
              <div>
                <span className="stat-label">My Services</span>
                <span className="stat-value">{totalServices}</span>
              </div>
            </div>
            <div className="stat-card purple">
              <i className="fa-solid fa-user-shield stat-icon"></i>
              <div>
                <span className="stat-label">Account Status</span>
                <span className="stat-value font-sm">{pStatus}</span>
              </div>
            </div>
          </div>
        </div>
      );
    } else if (user.role === 'ADMIN') {
      const pendingProviders = adminProviders.filter(p => p.providerStatus === 'PENDING').length;
      const totalProviders = adminProviders.length;

      return (
        <div className="overview-tab">
          <div className="welcome-banner">
            <h1>Admin Panel, {user.name}</h1>
            <p>System dashboard overview of event service providers.</p>
          </div>
          <div className="stats-grid">
            <div className="stat-card yellow">
              <i className="fa-solid fa-user-clock stat-icon"></i>
              <div>
                <span className="stat-label">Pending Applications</span>
                <span className="stat-value">{pendingProviders}</span>
              </div>
            </div>
            <div className="stat-card blue">
              <i className="fa-solid fa-users stat-icon"></i>
              <div>
                <span className="stat-label">Total Providers</span>
                <span className="stat-value">{totalProviders}</span>
              </div>
            </div>
          </div>
        </div>
      );
    }
  };

  const renderBookings = () => {
    return (
      <div className="panel-card">
        <div className="panel-header">
          <h3>My Bookings</h3>
        </div>
        {dataLoading ? (
          <div className="dash-loading-spinner"><div className="spinner"></div></div>
        ) : (
          <div className="table-responsive">
            <table className="dash-table">
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Date(s)</th>
                  <th>Time Slot</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {customerBookings.map(booking => {
                  const dateStr = booking.startDate === booking.endDate 
                    ? booking.startDate 
                    : `${booking.startDate} to ${booking.endDate}`;
                  
                  const timeStr = (booking.startTime && booking.endTime)
                    ? `${booking.startTime.substring(0,5)} - ${booking.endTime.substring(0,5)}`
                    : 'All Day';

                  return (
                    <tr key={booking.id}>
                      <td>
                        <div className="service-cell">
                          <strong>{booking.service?.title}</strong>
                          <span className="subtext">By {booking.service?.provider?.name || 'Vendor'}</span>
                        </div>
                      </td>
                      <td>{dateStr}</td>
                      <td>{timeStr}</td>
                      <td>₹{parseFloat(booking.service?.price).toLocaleString('en-IN')}</td>
                      <td>
                        <span className={`status-badge ${booking.status.toLowerCase()}`}>
                          {booking.status}
                        </span>
                      </td>
                      <td>
                        <div className="action-cell">
                          {booking.status === 'PENDING' && (
                            <button 
                              className="btn-danger-sm"
                              onClick={() => handleCancelBooking(booking.id)}
                            >
                              Cancel
                            </button>
                          )}
                          {booking.status === 'CONFIRMED' && !booking.review && (
                            <button 
                              className="btn-success-sm"
                              onClick={() => openReviewModal(booking.id)}
                            >
                              Add Review
                            </button>
                          )}
                          {booking.review && <span className="reviewed-text"><i className="fa-solid fa-check-double"></i> Reviewed</span>}
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {customerBookings.length === 0 && (
                  <tr>
                    <td colSpan="6" className="text-center py-4 text-muted">You have no booking requests.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  };

  const renderBookingRequests = () => {
    return (
      <div className="panel-card">
        <div className="panel-header">
          <h3>Incoming Booking Requests</h3>
        </div>
        {dataLoading ? (
          <div className="dash-loading-spinner"><div className="spinner"></div></div>
        ) : (
          <div className="table-responsive">
            <table className="dash-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Service</th>
                  <th>Date(s)</th>
                  <th>Time Slot</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {providerBookings.map(booking => {
                  const dateStr = booking.startDate === booking.endDate 
                    ? booking.startDate 
                    : `${booking.startDate} to ${booking.endDate}`;
                  
                  const timeStr = (booking.startTime && booking.endTime)
                    ? `${booking.startTime.substring(0,5)} - ${booking.endTime.substring(0,5)}`
                    : 'All Day';

                  return (
                    <tr key={booking.id}>
                      <td>
                        <div className="customer-cell">
                          <strong>{booking.customer?.name}</strong>
                          <span className="subtext">{booking.customer?.phoneNumber || 'No phone'}</span>
                        </div>
                      </td>
                      <td>{booking.service?.title}</td>
                      <td>{dateStr}</td>
                      <td>{timeStr}</td>
                      <td>
                        <span className={`status-badge ${booking.status.toLowerCase()}`}>
                          {booking.status}
                        </span>
                      </td>
                      <td>
                        {booking.status === 'PENDING' && (
                          <div className="action-buttons-cell">
                            <button 
                              className="btn-success-sm"
                              onClick={() => handleUpdateBookingStatus(booking.id, 'CONFIRMED')}
                            >
                              Approve
                            </button>
                            <button 
                              className="btn-danger-sm"
                              onClick={() => handleUpdateBookingStatus(booking.id, 'REJECTED')}
                            >
                              Reject
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {providerBookings.length === 0 && (
                  <tr>
                    <td colSpan="6" className="text-center py-4 text-muted">No booking requests received yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  };

  const renderServices = () => {
    const isApproved = user.providerStatus === 'APPROVED';
    return (
      <div className="panel-card">
        <div className="panel-header flex-between">
          <h3>My Event Services</h3>
          <button 
            className="btn-primary-sm" 
            disabled={!isApproved} 
            title={!isApproved ? 'Your account must be approved by an Admin to create services.' : ''}
            onClick={openAddServiceModal}
          >
            <i className="fa-solid fa-plus"></i> Add New Service
          </button>
        </div>
        {dataLoading ? (
          <div className="dash-loading-spinner"><div className="spinner"></div></div>
        ) : (
          <div className="table-responsive">
            <table className="dash-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Location</th>
                  <th>Price</th>
                  <th>Type</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {providerServices.map(service => (
                  <tr key={service.id}>
                    <td><strong>{service.title}</strong></td>
                    <td>{service.category?.name}</td>
                    <td>{service.location}</td>
                    <td>₹{parseFloat(service.price).toLocaleString('en-IN')}</td>
                    <td><span className="booking-type-badge">{service.bookingType}</span></td>
                    <td>
                      <div className="action-buttons-cell">
                        <button 
                          className="btn-edit-sm"
                          onClick={() => openEditServiceModal(service)}
                        >
                          Edit
                        </button>
                        <button 
                          className="btn-danger-sm"
                          onClick={() => handleDeleteService(service.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {providerServices.length === 0 && (
                  <tr>
                    <td colSpan="6" className="text-center py-4 text-muted">You haven't listed any services yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  };

  const renderManageProviders = () => {
    return (
      <div className="panel-card">
        <div className="panel-header">
          <h3>Manage Event Service Providers</h3>
        </div>
        {dataLoading ? (
          <div className="dash-loading-spinner"><div className="spinner"></div></div>
        ) : (
          <div className="table-responsive">
            <table className="dash-table">
              <thead>
                <tr>
                  <th>Name / Contact</th>
                  <th>Username</th>
                  <th>Portfolio</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {adminProviders.map(prov => (
                  <tr key={prov.id}>
                    <td>
                      <div className="provider-cell">
                        <strong>{prov.name}</strong>
                        <span className="subtext">{prov.email}</span>
                        <span className="subtext">{prov.phoneNumber}</span>
                      </div>
                    </td>
                    <td>{prov.username}</td>
                    <td>
                      {prov.portfolioUrl ? (
                        <a href={prov.portfolioUrl} target="_blank" rel="noreferrer" className="text-primary-link">
                          View Portfolio <i className="fa-solid fa-arrow-up-right-from-square"></i>
                        </a>
                      ) : (
                        'N/A'
                      )}
                    </td>
                    <td>
                      <span className={`status-badge ${prov.providerStatus ? prov.providerStatus.toLowerCase() : 'pending'}`}>
                        {prov.providerStatus || 'PENDING'}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons-cell">
                        {(prov.providerStatus === 'PENDING' || prov.providerStatus === 'REJECTED') && (
                          <button 
                            className="btn-success-sm"
                            onClick={() => handleApproveProvider(prov.id)}
                          >
                            Approve
                          </button>
                        )}
                        {(prov.providerStatus === 'PENDING' || prov.providerStatus === 'APPROVED') && (
                          <button 
                            className="btn-danger-sm"
                            onClick={() => handleRejectProvider(prov.id)}
                          >
                            Reject/Revoke
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {adminProviders.length === 0 && (
                  <tr>
                    <td colSpan="5" className="text-center py-4 text-muted">No providers registered in the system.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  };

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'overview':
        return renderOverview();
      case 'bookings':
        return renderBookings();
      case 'requests':
        return renderBookingRequests();
      case 'services':
        return renderServices();
      case 'providers':
        return renderManageProviders();
      default:
        return renderOverview();
    }
  };

  return (
    <div className="dashboard-page-container">
      {/* Toast Alert */}
      {toast.visible && (
        <div className={`global-toast ${toast.type}`}>
          <i className={`fa-solid ${toast.type === 'success' ? 'fa-circle-check' : 'fa-triangle-exclamation'} toast-icon`}></i>
          <span>{toast.message}</span>
        </div>
      )}

      {/* Sidebar navigation */}
      <aside className="dashboard-sidebar">
        <div className="sidebar-brand">
          <i className="fa-solid fa-calendar-check"></i>
          <span>Workspace</span>
        </div>
        <div className="user-profile-summary">
          <div className="avatar">
            {user.name.substring(0, 2).toUpperCase()}
          </div>
          <div className="profile-details">
            <span className="profile-name">{user.name}</span>
            <span className="profile-role">{user.role}</span>
          </div>
        </div>

        <nav className="sidebar-nav-menu">
          <button 
            className={`nav-menu-item ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <i className="fa-solid fa-chart-pie"></i> Overview
          </button>

          {user.role === 'CUSTOMER' && (
            <button 
              className={`nav-menu-item ${activeTab === 'bookings' ? 'active' : ''}`}
              onClick={() => setActiveTab('bookings')}
            >
              <i className="fa-solid fa-calendar-days"></i> My Bookings
            </button>
          )}

          {user.role === 'PROVIDER' && (
            <>
              <button 
                className={`nav-menu-item ${activeTab === 'requests' ? 'active' : ''}`}
                onClick={() => setActiveTab('requests')}
              >
                <i className="fa-solid fa-inbox"></i> Booking Requests
              </button>
              <button 
                className={`nav-menu-item ${activeTab === 'services' ? 'active' : ''}`}
                onClick={() => setActiveTab('services')}
              >
                <i className="fa-solid fa-hand-holding-hand"></i> My Services
              </button>
            </>
          )}

          {user.role === 'ADMIN' && (
            <button 
              className={`nav-menu-item ${activeTab === 'providers' ? 'active' : ''}`}
              onClick={() => setActiveTab('providers')}
            >
              <i className="fa-solid fa-users-gear"></i> Manage Providers
            </button>
          )}
        </nav>

        <div className="sidebar-footer">
          <button className="btn-logout-sidebar" onClick={() => { logout(); }}>
            <i className="fa-solid fa-arrow-right-from-bracket"></i> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Panel Content */}
      <main className="dashboard-main-content">
        {renderActiveTab()}
      </main>

      {/* --- ADD/EDIT SERVICE FORM MODAL --- */}
      {showServiceModal && (
        <div className="modal-overlay-dash" onClick={() => setShowServiceModal(false)}>
          <div className="modal-content-dash" onClick={e => e.stopPropagation()}>
            <div className="modal-header-dash">
              <h2>{serviceForm.id ? 'Edit Service' : 'Add Event Service'}</h2>
              <button className="close-btn-dash" onClick={() => setShowServiceModal(false)}>
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>
            <form onSubmit={handleSaveService} className="modal-form-dash">
              <div className="form-group-dash">
                <label className="form-label-dash">Service Title</label>
                <input 
                  type="text" required className="form-input-dash"
                  placeholder="e.g. Dream Venue Wedding Hall"
                  value={serviceForm.title}
                  onChange={e => setServiceForm({ ...serviceForm, title: e.target.value })}
                />
              </div>

              <div className="form-row-dash">
                <div className="form-group-dash">
                  <label className="form-label-dash">Category</label>
                  <select 
                    className="form-input-dash"
                    value={serviceForm.categoryId}
                    onChange={e => setServiceForm({ ...serviceForm, categoryId: e.target.value })}
                  >
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group-dash">
                  <label className="form-label-dash">Booking Mode</label>
                  <select 
                    className="form-input-dash"
                    value={serviceForm.bookingType}
                    onChange={e => setServiceForm({ ...serviceForm, bookingType: e.target.value })}
                  >
                    <option value="HOURLY">Hourly basis</option>
                    <option value="DAILY">Daily basis</option>
                    <option value="MULTI_DAY">Multi-day slot</option>
                  </select>
                </div>
              </div>

              <div className="form-row-dash">
                <div className="form-group-dash">
                  <label className="form-label-dash">Price (INR)</label>
                  <input 
                    type="number" required className="form-input-dash"
                    placeholder="e.g. 15000"
                    value={serviceForm.price}
                    onChange={e => setServiceForm({ ...serviceForm, price: e.target.value })}
                  />
                </div>
                <div className="form-group-dash">
                  <label className="form-label-dash">Location</label>
                  <input 
                    type="text" required className="form-input-dash"
                    placeholder="e.g. Bandra, Mumbai"
                    value={serviceForm.location}
                    onChange={e => setServiceForm({ ...serviceForm, location: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group-dash">
                <label className="form-label-dash">Image URL</label>
                <input 
                  type="url" className="form-input-dash"
                  placeholder="https://images.unsplash.com/..."
                  value={serviceForm.imageUrl}
                  onChange={e => setServiceForm({ ...serviceForm, imageUrl: e.target.value })}
                />
              </div>

              <div className="form-group-dash">
                <label className="form-label-dash">Service Description</label>
                <textarea 
                  required className="form-input-dash text-area-dash" rows="4"
                  placeholder="Provide a detailed description of what is included in the service..."
                  value={serviceForm.description}
                  onChange={e => setServiceForm({ ...serviceForm, description: e.target.value })}
                ></textarea>
              </div>

              <button type="submit" className="btn-primary-dash">
                {serviceForm.id ? 'Save Changes' : 'Create Listing'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* --- ADD REVIEW MODAL --- */}
      {showReviewModal && (
        <div className="modal-overlay-dash" onClick={() => setShowReviewModal(false)}>
          <div className="modal-content-dash select-none" onClick={e => e.stopPropagation()}>
            <div className="modal-header-dash">
              <h2>Add Rating & Review</h2>
              <button className="close-btn-dash" onClick={() => setShowReviewModal(false)}>
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>
            <form onSubmit={submitReview} className="modal-form-dash">
              <div className="form-group-dash text-center">
                <label className="form-label-dash">Rating Stars</label>
                <div className="rating-select-stars">
                  {[1, 2, 3, 4, 5].map(star => (
                    <i 
                      key={star}
                      className={`fa-star clickable-star ${star <= reviewForm.rating ? 'fa-solid text-yellow' : 'fa-regular text-muted'}`}
                      onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                    ></i>
                  ))}
                </div>
              </div>

              <div className="form-group-dash">
                <label className="form-label-dash">Comments</label>
                <textarea 
                  required className="form-input-dash text-area-dash" rows="4"
                  placeholder="Tell us about your experience with this service..."
                  value={reviewForm.comment}
                  onChange={e => setReviewForm({ ...reviewForm, comment: e.target.value })}
                ></textarea>
              </div>

              <button type="submit" className="btn-primary-dash">
                Submit Review
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
