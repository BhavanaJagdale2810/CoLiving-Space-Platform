import getPropertyImageUrl from '../utils/propertyImage';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './OwnerDashboard.css';
import API_BASE_URL from '../config/api';

const API = `${API_BASE_URL}/properties`;
const BOOKING_API = `${API_BASE_URL}/bookings`;
const EMPTY_FORM = {
  propertyName: '',
  propertyType: 'Single Room',
  location: '',
  monthlyRent: '',
  availableBeds: '1',
  description: '',
  contactNumber: '',
  image: ''
};

function OwnerDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [activeSection, setActiveSection] = useState('dashboard');
  const [properties, setProperties] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('success');
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [bookingActionId, setBookingActionId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const token = () => localStorage.getItem('userToken');

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    const savedToken = localStorage.getItem('userToken');

    if (!savedUser || !savedToken) {
      navigate('/login');
      return;
    }

    try {
      const parsed = JSON.parse(savedUser);
      if (parsed.role !== 'owner') {
        navigate('/tenant-dashboard');
        return;
      }
      setUser(parsed);
    } catch {
      localStorage.removeItem('user');
      localStorage.removeItem('userToken');
      navigate('/login');
    }
  }, [navigate]);

  const showMessage = (text, type = 'success') => {
    setMessage(text);
    setMessageType(type);
  };

  const fetchProperties = async () => {
    try {
      const response = await fetch(`${API}/my-properties`, {
        headers: { Authorization: `Bearer ${token()}` }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to load properties');
      setProperties(data.properties || []);
    } catch (error) {
      showMessage(error.message, 'error');
    }
  };

  const fetchBookings = async () => {
    try {
      const response = await fetch(`${BOOKING_API}/owner-requests`, {
        headers: { Authorization: `Bearer ${token()}` }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to load bookings');
      setBookings(data.bookings || []);
    } catch (error) {
      showMessage(error.message, 'error');
    }
  };

  useEffect(() => {
    if (user) {
      fetchProperties();
      fetchBookings();
    }
  }, [user]);

  const openSection = (section) => {
    setMessage('');
    setActiveSection(section);

    if (section !== 'edit') setEditingId(null);

    if (section === 'properties') fetchProperties();
    if (section === 'enquiries') fetchBookings();

    if (section === 'add') {
      setEditingId(null);
      setForm(EMPTY_FORM);
    }
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSaveProperty = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const isEditing = Boolean(editingId);
      const response = await fetch(
        isEditing ? `${API}/${editingId}` : API,
        {
          method: isEditing ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token()}`
          },
          body: JSON.stringify({
            ...form,
            monthlyRent: Number(form.monthlyRent),
            availableBeds: Number(form.availableBeds)
          })
        }
      );

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to save property');

      showMessage(isEditing ? 'Property updated successfully!' : 'Property added successfully!');
      setForm(EMPTY_FORM);
      setEditingId(null);
      await fetchProperties();
      setActiveSection('properties');
    } catch (error) {
      showMessage(error.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (property) => {
    setEditingId(property._id);
    setForm({
      propertyName: property.propertyName || '',
      propertyType: property.propertyType || 'Single Room',
      location: property.location || '',
      monthlyRent: String(property.monthlyRent ?? ''),
      availableBeds: String(property.availableBeds ?? 1),
      description: property.description || '',
      contactNumber: property.contactNumber || '',
      image: property.image || ''
    });
    setMessage('');
    setActiveSection('edit');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this property?')) return;

    setDeletingId(id);
    setMessage('');

    try {
      const response = await fetch(`${API}/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token()}` }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Delete failed');
      showMessage(data.message || 'Property deleted successfully!');
      await fetchProperties();
    } catch (error) {
      showMessage(error.message, 'error');
    } finally {
      setDeletingId(null);
    }
  };

  const handleBookingStatus = async (bookingId, status) => {
    const action = status === 'Accepted' ? 'accept' : 'reject';
    if (!window.confirm(`Are you sure you want to ${action} this booking?`)) return;

    setBookingActionId(bookingId);
    setMessage('');

    try {
      const response = await fetch(`${BOOKING_API}/${bookingId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token()}`
        },
        body: JSON.stringify({ status })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to update booking');

      showMessage(data.message || `Booking ${status} successfully!`);
      await fetchBookings();
      await fetchProperties();
    } catch (error) {
      showMessage(error.message, 'error');
    } finally {
      setBookingActionId(null);
    }
  };

  const logout = () => {
    localStorage.removeItem('userToken');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const pendingBookings = bookings.filter((b) => b.status === 'Pending').length;
  const acceptedBookings = bookings.filter((b) => b.status === 'Accepted').length;
  const availableProperties = properties.filter(
    (p) => p.isAvailable && Number(p.availableBeds) > 0
  ).length;

  const navItems = [
    { id: 'dashboard', icon: '▦', label: 'Dashboard' },
    { id: 'properties', icon: '⌂', label: 'My Properties' },
    { id: 'add', icon: '+', label: 'Add Property' },
    { id: 'enquiries', icon: '✉', label: 'Tenant Enquiries', count: pendingBookings },
    { id: 'profile', icon: '♙', label: 'My Profile' }
  ];

  const renderPropertyForm = (isEditing = false) => (
    <section className="od-panel">
      <div className="od-panel-heading">
        <div>
          <span className="od-eyebrow">{isEditing ? 'PROPERTY SETTINGS' : 'NEW LISTING'}</span>
          <h2>{isEditing ? 'Edit your property' : 'Add a new property'}</h2>
          <p>Fill in the details below to manage your listing.</p>
        </div>
        <button className="od-light-btn" type="button" onClick={() => openSection('properties')}>
          ← Back
        </button>
      </div>

      <form className="od-form" onSubmit={handleSaveProperty}>
        <div className="od-form-grid">
          <label>
            Property name *
            <input name="propertyName" value={form.propertyName} onChange={handleChange} placeholder="e.g. Green Valley PG" required />
          </label>

          <label>
            Property type *
            <select name="propertyType" value={form.propertyType} onChange={handleChange} required>
              <option>Single Room</option>
              <option>Shared Room</option>
              <option>Flat</option>
            </select>
          </label>

          <label>
            Location *
            <input name="location" value={form.location} onChange={handleChange} placeholder="Area, City" required />
          </label>

          <label>
            Monthly rent (₹) *
            <input type="number" min="1" name="monthlyRent" value={form.monthlyRent} onChange={handleChange} placeholder="8000" required />
          </label>

          <label>
            Available beds *
            <input type="number" min="1" step="1" name="availableBeds" value={form.availableBeds} onChange={handleChange} required />
          </label>

          <label>
            Contact number *
            <input type="tel" name="contactNumber" value={form.contactNumber} onChange={handleChange} placeholder="Your contact number" required />
          </label>

          <label className="od-full">
            Property image URL
            <input type="url" name="image" value={form.image} onChange={handleChange} placeholder="https://example.com/image.jpg" />
          </label>

          <label className="od-full">
            Property description *
            <textarea name="description" value={form.description} onChange={handleChange} rows="5" placeholder="Describe rooms, facilities and nearby amenities..." required />
          </label>
        </div>

        {isEditing && (
          <p className="od-form-hint">
            Please check Available Beds carefully before saving. Your current bed count is prefilled.
          </p>
        )}

        <div className="od-form-actions">
          <button className="od-primary-btn" type="submit" disabled={loading}>
            {loading ? 'Saving...' : isEditing ? 'Save Changes' : 'Publish Property'}
          </button>
          <button className="od-light-btn" type="button" onClick={() => openSection('properties')}>
            Cancel
          </button>
        </div>
      </form>
    </section>
  );

  if (!user) {
    return <div className="od-loading">Preparing your dashboard...</div>;
  }

  return (
    <div className="od-layout">
      <aside className="od-sidebar">
        <div className="od-brand">
          <div className="od-brand-mark">C</div>
          <div>
            <strong>CoLiving</strong>
            <span>SPACE MANAGEMENT</span>
          </div>
        </div>

        <div className="od-side-label">WORKSPACE</div>
        <nav className="od-navigation">
          {navItems.map((item) => (
            <button
              type="button"
              key={item.id}
              className={`od-nav-item ${activeSection === item.id || (item.id === 'add' && activeSection === 'edit') ? 'active' : ''}`}
              onClick={() => openSection(item.id)}
            >
              <span className="od-nav-icon">{item.icon}</span>
              <span>{item.label}</span>
              {item.count > 0 && <small>{item.count}</small>}
            </button>
          ))}
        </nav>

        <div className="od-sidebar-bottom">
          <div className="od-help-card">
            <span>✦</span>
            <strong>Your space, your business.</strong>
            <p>Manage your listings and tenant requests in one place.</p>
          </div>
          <button type="button" className="od-logout" onClick={logout}>
            ↗ <span>Log out</span>
          </button>
        </div>
      </aside>

      <main className="od-main">
        <header className="od-topbar">
          <div>
            <span className="od-topbar-caption">PROPERTY MANAGEMENT</span>
            <h1>{navItems.find((item) => item.id === activeSection)?.label || (activeSection === 'edit' ? 'Edit Property' : 'Dashboard')}</h1>
          </div>
          <div className="od-user">
            <div className="od-avatar">{user.name?.charAt(0)?.toUpperCase() || 'O'}</div>
            <div className="od-user-details">
              <strong>{user.name}</strong>
              <span>Property Owner</span>
            </div>
          </div>
        </header>

        {message && (
          <div className={`od-alert ${messageType}`}>
            <span>{messageType === 'success' ? '✓' : '!'}</span>
            {message}
            <button type="button" onClick={() => setMessage('')}>×</button>
          </div>
        )}

        {activeSection === 'dashboard' && (
          <>
            <section className="od-hero">
              <div>
                <span className="od-hero-tag">OWNER OVERVIEW</span>
                <h2>Welcome back, {user.name?.split(' ')[0]} <span>✦</span></h2>
                <p>Here’s what’s happening with your properties today.</p>
                <button type="button" className="od-hero-btn" onClick={() => openSection('add')}>
                  + Add a property
                </button>
              </div>
              <div className="od-hero-art" aria-hidden="true">
                <div className="od-art-window">⌂</div>
                <div className="od-art-sun" />
                <div className="od-art-base" />
              </div>
            </section>

            <section className="od-stats">
              <article className="od-stat">
                <div className="od-stat-icon purple">⌂</div>
                <div><span>Total properties</span><strong>{properties.length}</strong><small>All your listings</small></div>
              </article>
              <article className="od-stat">
                <div className="od-stat-icon green">✓</div>
                <div><span>Available</span><strong>{availableProperties}</strong><small>Open for tenants</small></div>
              </article>
              <article className="od-stat">
                <div className="od-stat-icon orange">✉</div>
                <div><span>Pending requests</span><strong>{pendingBookings}</strong><small>Need your attention</small></div>
              </article>
              <article className="od-stat">
                <div className="od-stat-icon blue">♧</div>
                <div><span>Accepted bookings</span><strong>{acceptedBookings}</strong><small>Confirmed tenants</small></div>
              </article>
            </section>

            <section className="od-panel od-quick-panel">
              <div className="od-panel-heading">
                <div><span className="od-eyebrow">QUICK ACCESS</span><h2>Manage your space</h2><p>Choose what you’d like to do next.</p></div>
              </div>
              <div className="od-quick-grid">
                <button type="button" className="od-quick-card" onClick={() => openSection('properties')}>
                  <span className="od-quick-icon lavender">⌂</span>
                  <strong>My Properties</strong>
                  <small>View and update your listings</small>
                  <b>Manage listings <span>→</span></b>
                </button>
                <button type="button" className="od-quick-card" onClick={() => openSection('add')}>
                  <span className="od-quick-icon mint">＋</span>
                  <strong>Add Property</strong>
                  <small>List a room or shared flat</small>
                  <b>Create listing <span>→</span></b>
                </button>
                <button type="button" className="od-quick-card" onClick={() => openSection('enquiries')}>
                  <span className="od-quick-icon peach">✉</span>
                  <strong>Tenant Enquiries</strong>
                  <small>Review incoming booking requests</small>
                  <b>View requests <span>→</span></b>
                </button>
                <button type="button" className="od-quick-card" onClick={() => openSection('profile')}>
                  <span className="od-quick-icon sky">♙</span>
                  <strong>My Profile</strong>
                  <small>Check your account information</small>
                  <b>View profile <span>→</span></b>
                </button>
              </div>
            </section>
          </>
        )}

        {(activeSection === 'add' || activeSection === 'edit') && renderPropertyForm(activeSection === 'edit')}

        {activeSection === 'properties' && (
          <section className="od-panel">
            <div className="od-panel-heading">
              <div><span className="od-eyebrow">YOUR LISTINGS</span><h2>My Properties <span className="od-count">{properties.length}</span></h2><p>Manage the rooms and properties you have listed.</p></div>
              <button type="button" className="od-primary-btn" onClick={() => openSection('add')}>＋ Add Property</button>
            </div>

            {properties.length === 0 ? (
              <div className="od-empty"><div>⌂</div><h3>No properties yet</h3><p>Your listings will appear here once you add a property.</p><button className="od-primary-btn" onClick={() => openSection('add')}>Add your first property</button></div>
            ) : (
              <div className="od-property-grid">
                {properties.map((property) => (
                  <article className="od-property-card" key={property._id}>
                    <div className="od-property-image">
                     {property.image ? <img src={getPropertyImageUrl(property.image)} alt={property.propertyName} /> : <div className="od-image-placeholder"><span>⌂</span><small>PROPERTY IMAGE</small></div>}
                      <span className={`od-availability ${property.isAvailable && Number(property.availableBeds) > 0 ? 'available' : 'full'}`}>
                        {property.isAvailable && Number(property.availableBeds) > 0 ? 'Available' : 'Fully booked'}
                      </span>
                    </div>
                    <div className="od-property-body">
                      <span className="od-property-type">{property.propertyType}</span>
                      <h3>{property.propertyName}</h3>
                      <p className="od-location">⌖ {property.location}</p>
                      <div className="od-property-price">₹{Number(property.monthlyRent).toLocaleString('en-IN')} <span>/ month</span></div>
                      <div className="od-property-meta"><span>🛏 {property.availableBeds} beds available</span><span>☎ {property.contactNumber}</span></div>
                      <p className="od-description">{property.description}</p>
                      <div className="od-card-actions">
                        <button type="button" className="od-primary-btn" onClick={() => handleEdit(property)}>✎ Edit</button>
                        <button type="button" className="od-delete-btn" disabled={deletingId === property._id} onClick={() => handleDelete(property._id)}>
                          {deletingId === property._id ? 'Deleting...' : 'Delete'}
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {activeSection === 'enquiries' && (
          <section className="od-panel">
            <div className="od-panel-heading">
              <div><span className="od-eyebrow">TENANT ACTIVITY</span><h2>Booking requests <span className="od-count">{bookings.length}</span></h2><p>Review and manage tenant booking enquiries.</p></div>
            </div>

            {bookings.length === 0 ? (
              <div className="od-empty"><div>✉</div><h3>No booking requests</h3><p>New tenant enquiries will appear here.</p></div>
            ) : (
              <div className="od-booking-list">
                {bookings.map((booking) => (
                  <article className="od-booking-card" key={booking._id}>
                    <div className="od-booking-top">
                      <div><span className="od-eyebrow">PROPERTY REQUEST</span><h3>{booking.property?.propertyName || 'Property'}</h3><p>⌖ {booking.property?.location || 'Location unavailable'}</p></div>
                      <span className={`od-booking-status ${booking.status?.toLowerCase()}`}>{booking.status}</span>
                    </div>
                    <div className="od-booking-details">
                      <div><span>Tenant</span><strong>{booking.tenant?.name || 'Tenant'}</strong></div>
                      <div><span>Email</span><strong>{booking.tenant?.email || 'Not available'}</strong></div>
                      <div><span>Monthly rent</span><strong>₹{booking.property?.monthlyRent || 0}</strong></div>
                      <div><span>Available beds</span><strong>{booking.property?.availableBeds ?? 0}</strong></div>
                      <div><span>Requested on</span><strong>{booking.createdAt ? new Date(booking.createdAt).toLocaleDateString() : 'Not available'}</strong></div>
                    </div>
                    <div className="od-tenant-message"><span>Tenant message</span><p>{booking.message || 'No message provided.'}</p></div>

                    {booking.status === 'Pending' ? (
                      <div className="od-booking-actions">
                        <button type="button" className="od-accept-btn" disabled={bookingActionId === booking._id} onClick={() => handleBookingStatus(booking._id, 'Accepted')}>
                          {bookingActionId === booking._id ? 'Please wait...' : '✓ Accept request'}
                        </button>
                        <button type="button" className="od-reject-btn" disabled={bookingActionId === booking._id} onClick={() => handleBookingStatus(booking._id, 'Rejected')}>✕ Reject</button>
                      </div>
                    ) : (
                      <p className="od-booking-note">
                        {booking.status === 'Accepted' ? '✓ This booking has been accepted.' : booking.status === 'Cancelled' ? 'This booking was cancelled by the tenant.' : 'This booking was rejected.'}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {activeSection === 'profile' && (
          <section className="od-panel">
            <div className="od-panel-heading"><div><span className="od-eyebrow">ACCOUNT SETTINGS</span><h2>My Profile</h2><p>Your CoLiving account information.</p></div></div>
            <div className="od-profile-card">
              <div className="od-profile-avatar">{user.name?.charAt(0)?.toUpperCase() || 'O'}</div>
              <h3>{user.name}</h3><span>Property Owner</span>
              <div className="od-profile-details">
                <div><span>Full name</span><strong>{user.name}</strong></div>
                <div><span>Email address</span><strong>{user.email}</strong></div>
                <div><span>Account type</span><strong>Property Owner</strong></div>
                <div><span>Total properties</span><strong>{properties.length}</strong></div>
                <div><span>Total booking requests</span><strong>{bookings.length}</strong></div>
              </div>
            </div>
          </section>
        )}

        <footer className="od-footer">© 2026 CoLiving. Made for better living.</footer>
      </main>
    </div>
  );
}

export default OwnerDashboard;
