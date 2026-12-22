
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './TenantDashboard.css';
import API_BASE_URL from '../config/api';
import getPropertyImageUrl from '../utils/propertyImage';
const API = API_BASE_URL;

function TenantDashboard() {
  const navigate = useNavigate();
  const token = localStorage.getItem('userToken');

  const [user, setUser] = useState(null);
  const [properties, setProperties] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [savedProperties, setSavedProperties] = useState([]);
  const [storageKey, setStorageKey] = useState('');

  const [activeSection, setActiveSection] = useState('explore');
  const [search, setSearch] = useState('');
  const [maxBudget, setMaxBudget] = useState('');
  const [loading, setLoading] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [cancellingId, setCancellingId] = useState(null);

  const [bookingProperty, setBookingProperty] = useState(null);
  const [message, setMessage] = useState('');

  const [profile, setProfile] = useState(null);
  const [profileName, setProfileName] = useState('');
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);

  useEffect(() => {
    const savedUser = localStorage.getItem('user');

    if (!token || !savedUser) {
      navigate('/login');
      return;
    }

    try {
      const parsedUser = JSON.parse(savedUser);

      if (parsedUser.role !== 'tenant') {
        navigate('/login');
        return;
      }

      setUser(parsedUser);

      const userKey = `savedRooms_${
        parsedUser._id || parsedUser.id || parsedUser.email
      }`;

      setStorageKey(userKey);

      const savedRooms = JSON.parse(
        localStorage.getItem(userKey) || '[]'
      );

      setSavedProperties(
        Array.isArray(savedRooms) ? savedRooms : []
      );

      fetchProperties();
    } catch {
      localStorage.removeItem('user');
      localStorage.removeItem('userToken');
      navigate('/login');
    }
  }, []);

  const fetchProperties = async () => {
    try {
      setLoading(true);

      const response = await fetch(`${API}/properties`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to load properties');
      }

      setProperties(
        Array.isArray(data) ? data : data.properties || []
      );
    } catch (error) {
      alert(error.message || 'Unable to connect to server');
    } finally {
      setLoading(false);
    }
  };

  const fetchBookings = async () => {
    try {
      const response = await fetch(`${API}/bookings/my-bookings`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to load bookings');
      }

      setBookings(data.bookings || []);
    } catch (error) {
      alert(error.message || 'Unable to load bookings');
    }
  };

  const openBookings = () => {
    setActiveSection('bookings');
    fetchBookings();
  };

  const toggleSavedRoom = (property) => {
    if (!storageKey) return;

    const alreadySaved = savedProperties.some(
      (item) => item._id === property._id
    );

    const updated = alreadySaved
      ? savedProperties.filter((item) => item._id !== property._id)
      : [...savedProperties, property];

    setSavedProperties(updated);
    localStorage.setItem(storageKey, JSON.stringify(updated));
  };

  const isRoomSaved = (id) =>
    savedProperties.some((item) => item._id === id);

  const sendBookingRequest = async () => {
    if (!bookingProperty || bookingLoading) return;

    try {
      setBookingLoading(true);

      const response = await fetch(`${API}/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          propertyId: bookingProperty._id,
          message
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Booking request failed');
      }

      alert('Booking request sent successfully!');
      setBookingProperty(null);
      setMessage('');
      setActiveSection('bookings');
      await fetchBookings();
    } catch (error) {
      alert(error.message || 'Unable to send booking request');
    } finally {
      setBookingLoading(false);
    }
  };

  const cancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking request?')) {
      return;
    }

    try {
      setCancellingId(bookingId);

      const response = await fetch(
        `${API}/bookings/${bookingId}/cancel`,
        {
          method: 'PATCH',
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to cancel booking');
      }

      alert('Booking cancelled successfully!');
      await fetchBookings();
      await fetchProperties();
    } catch (error) {
      alert(error.message || 'Unable to cancel booking');
    } finally {
      setCancellingId(null);
    }
  };

  const fetchProfile = async () => {
    try {
      setProfileLoading(true);

      const response = await fetch(`${API}/profile/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to load profile');
      }

      const profileData = data.user || data;
      setProfile(profileData);
      setProfileName(profileData.name || '');
    } catch (error) {
      alert(error.message || 'Unable to load profile');
    } finally {
      setProfileLoading(false);
    }
  };

  const openProfile = () => {
    setActiveSection('profile');
    fetchProfile();
  };

  const saveProfile = async (event) => {
    event.preventDefault();

    const trimmedName = profileName.trim();

    if (trimmedName.length < 2 || trimmedName.length > 60) {
      alert('Name must be between 2 and 60 characters.');
      return;
    }

    try {
      setProfileSaving(true);

      const response = await fetch(`${API}/profile/me`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ name: trimmedName })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Profile update failed');
      }

      const updatedProfile = data.user || data;
      setProfile(updatedProfile);
      setProfileName(updatedProfile.name || '');

      const updatedUser = { ...user, ...updatedProfile };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));

      alert('Profile updated successfully!');
    } catch (error) {
      alert(error.message || 'Unable to update profile');
    } finally {
      setProfileSaving(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('userToken');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const filteredProperties = useMemo(() => {
    return properties.filter((property) => {
      const term = search.toLowerCase();

      const matchesSearch =
        property.propertyName?.toLowerCase().includes(term) ||
        property.location?.toLowerCase().includes(term) ||
        property.propertyType?.toLowerCase().includes(term);

      const matchesBudget =
        !maxBudget ||
        Number(property.monthlyRent) <= Number(maxBudget);

      return matchesSearch && matchesBudget;
    });
  }, [properties, search, maxBudget]);

  const getStatusClass = (status) => {
    switch (status) {
      case 'Accepted': return 'td-status accepted';
      case 'Rejected': return 'td-status rejected';
      case 'Cancelled': return 'td-status cancelled';
      default: return 'td-status pending';
    }
  };

  const pageTitles = {
    explore: 'Explore Rooms',
    bookings: 'My Bookings',
    saved: 'Saved Rooms',
    profile: 'My Profile'
  };

  const initials = (user?.name || 'Tenant')
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const renderPropertyCard = (property, savedView = false) => (
    <article className="td-property-card" key={property._id}>
      <div className="td-property-image">
        {property.image ? (
          <img src={getPropertyImageUrl(property.image)} alt={property.propertyName} />
        ) : (
          <div className="td-image-placeholder">
            <span>⌂</span>
            <small>CoLiving Space</small>
          </div>
        )}
        <span className="td-availability">
          {Number(property.availableBeds) > 0 ? 'Available' : 'Fully booked'}
        </span>
        <button
          className={`td-heart ${isRoomSaved(property._id) ? 'is-saved' : ''}`}
          onClick={() => toggleSavedRoom(property)}
          aria-label="Save room"
        >
          {isRoomSaved(property._id) ? '♥' : '♡'}
        </button>
      </div>

      <div className="td-property-body">
        <div className="td-property-heading">
          <div>
            <span className="td-property-type">{property.propertyType || 'Property'}</span>
            <h3>{property.propertyName}</h3>
          </div>
          <div className="td-price">
            <strong>₹{Number(property.monthlyRent || 0).toLocaleString('en-IN')}</strong>
            <small>/ month</small>
          </div>
        </div>

        <p className="td-location">⌖ {property.location}</p>
        <p className="td-description">
          {property.description || 'Comfortable living space with essential facilities.'}
        </p>

        <div className="td-property-meta">
          <span>🛏 {property.availableBeds} beds available</span>
          <span>♙ {property.owner?.name || 'Property Owner'}</span>
        </div>

        <div className="td-property-contact">
          <span>Contact owner</span>
          <strong>{property.contactNumber || 'Contact not available'}</strong>
        </div>

        <div className="td-card-actions">
          {savedView ? (
            <button
              className="td-button td-button-light"
              onClick={() => toggleSavedRoom(property)}
            >
              Remove Saved
            </button>
          ) : (
            <button
              className="td-button td-button-light"
              onClick={() => toggleSavedRoom(property)}
            >
              {isRoomSaved(property._id) ? '♥ Saved' : '♡ Save Room'}
            </button>
          )}

          {!savedView && (
            <button
              className="td-button td-button-primary"
              disabled={Number(property.availableBeds) < 1}
              onClick={() => {
                setBookingProperty(property);
                setMessage('');
              }}
            >
              {Number(property.availableBeds) < 1 ? 'Unavailable' : 'Book Now →'}
            </button>
          )}
        </div>
      </div>
    </article>
  );

  return (
    <div className="td-layout">
      <aside className="td-sidebar">
        <div className="td-brand">
          <div className="td-brand-icon">C</div>
          <div>
            <h2>CoLiving</h2>
            <span>SPACE MANAGEMENT</span>
          </div>
        </div>

        <div className="td-side-label">WORKSPACE</div>

        <nav className="td-navigation">
          <button
            className={activeSection === 'explore' ? 'active' : ''}
            onClick={() => setActiveSection('explore')}
          >
            <span>⌂</span> Explore Rooms
          </button>
          <button
            className={activeSection === 'bookings' ? 'active' : ''}
            onClick={openBookings}
          >
            <span>▤</span> My Bookings
          </button>
          <button
            className={activeSection === 'saved' ? 'active' : ''}
            onClick={() => setActiveSection('saved')}
          >
            <span>♡</span> Saved Rooms
            <em>{savedProperties.length}</em>
          </button>
          <button
            className={activeSection === 'profile' ? 'active' : ''}
            onClick={openProfile}
          >
            <span>♙</span> My Profile
          </button>
        </nav>

        <div className="td-sidebar-bottom">
          <div className="td-help-card">
            <span>✦</span>
            <strong>Find your next home</strong>
            <p>Explore spaces that fit your lifestyle.</p>
          </div>
          <button className="td-logout" onClick={logout}>
            ↗ Log out
          </button>
        </div>
      </aside>

      <main className="td-main">
        <header className="td-topbar">
          <div>
            <span className="td-top-eyebrow">TENANT WORKSPACE</span>
            <h1>{pageTitles[activeSection]}</h1>
          </div>
          <div className="td-user-info">
            <div className="td-avatar">{initials}</div>
            <div>
              <strong>{user?.name || 'Tenant'}</strong>
              <span>Tenant Account</span>
            </div>
          </div>
        </header>

        <section className="td-welcome">
          <div className="td-welcome-content">
            <span className="td-welcome-tag">WELCOME TO COLIVING</span>
            <h2>Find a place that feels like home.</h2>
            <p>Discover comfortable spaces, connect with owners and manage your bookings — all in one place.</p>
            <button
              className="td-welcome-button"
              onClick={() => setActiveSection('explore')}
            >
              Explore available rooms <span>→</span>
            </button>
          </div>
          <div className="td-welcome-art" aria-hidden="true">
            <div className="td-art-circle"></div>
            <div className="td-art-house">⌂</div>
            <div className="td-art-sparkle">✦</div>
          </div>
        </section>

        <section className="td-summary-grid">
          <div className="td-summary-card">
            <div className="td-summary-icon purple">⌂</div>
            <div><span>Available properties</span><strong>{properties.length}</strong></div>
          </div>
          <div className="td-summary-card">
            <div className="td-summary-icon blue">▤</div>
            <div><span>My bookings</span><strong>{bookings.length}</strong></div>
          </div>
          <div className="td-summary-card">
            <div className="td-summary-icon pink">♡</div>
            <div><span>Saved rooms</span><strong>{savedProperties.length}</strong></div>
          </div>
        </section>

        <section className="td-content-section">
          {activeSection === 'explore' && (
            <>
              <div className="td-section-heading">
                <div>
                  <span className="td-section-kicker">DISCOVER YOUR SPACE</span>
                  <h2>Available Properties</h2>
                  <p>Explore rooms and find the right space for you.</p>
                </div>
                <span className="td-result-count">{filteredProperties.length} properties</span>
              </div>

              <div className="td-filter-bar">
                <div className="td-search-box">
                  <span>⌕</span>
                  <input
                    type="text"
                    placeholder="Search by property, location or room type..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
                <div className="td-budget-box">
                  <span>₹</span>
                  <input
                    type="number"
                    min="0"
                    placeholder="Max monthly budget"
                    value={maxBudget}
                    onChange={(e) => setMaxBudget(e.target.value)}
                  />
                </div>
              </div>

              {loading ? (
                <div className="td-empty-state"><span>⌛</span><h3>Loading properties...</h3></div>
              ) : filteredProperties.length === 0 ? (
                <div className="td-empty-state">
                  <span>⌂</span>
                  <h3>No properties found</h3>
                  <p>Try changing your search or budget filter.</p>
                </div>
              ) : (
                <div className="td-property-grid">
                  {filteredProperties.map((property) => renderPropertyCard(property))}
                </div>
              )}
            </>
          )}

          {activeSection === 'bookings' && (
            <>
              <div className="td-section-heading">
                <div>
                  <span className="td-section-kicker">YOUR RENTAL ACTIVITY</span>
                  <h2>My Booking Requests</h2>
                  <p>Track the status of your property requests.</p>
                </div>
                <button className="td-refresh-button" onClick={fetchBookings}>↻ Refresh</button>
              </div>

              {bookings.length === 0 ? (
                <div className="td-empty-state">
                  <span>▤</span>
                  <h3>No booking requests yet</h3>
                  <p>When you book a room, your requests will appear here.</p>
                  <button className="td-button td-button-primary" onClick={() => setActiveSection('explore')}>Explore Rooms</button>
                </div>
              ) : (
                <div className="td-booking-list">
                  {bookings.map((booking) => (
                    <article className="td-booking-card" key={booking._id}>
                      <div className="td-booking-top">
                        <div>
                          <span className="td-property-type">PROPERTY REQUEST</span>
                          <h3>{booking.property?.propertyName || 'Property'}</h3>
                          <p className="td-location">⌖ {booking.property?.location || 'Location unavailable'}</p>
                        </div>
                        <span className={getStatusClass(booking.status)}>{booking.status}</span>
                      </div>

                      <div className="td-booking-details">
                        <div><span>Monthly rent</span><strong>₹{booking.property?.monthlyRent ?? 'N/A'}</strong></div>
                        <div><span>Owner</span><strong>{booking.owner?.name || 'Owner'}</strong></div>
                        <div><span>Owner email</span><strong>{booking.owner?.email || 'Not available'}</strong></div>
                        <div><span>Requested on</span><strong>{booking.createdAt ? new Date(booking.createdAt).toLocaleDateString() : 'N/A'}</strong></div>
                      </div>

                      <div className="td-message-box">
                        <span>Your message</span>
                        <p>{booking.message || 'No message added.'}</p>
                      </div>

                      {booking.status === 'Pending' && (
                        <button
                          className="td-button td-button-danger"
                          disabled={cancellingId === booking._id}
                          onClick={() => cancelBooking(booking._id)}
                        >
                          {cancellingId === booking._id ? 'Cancelling...' : 'Cancel Request'}
                        </button>
                      )}
                      {booking.status === 'Accepted' && (
                        <p className="td-booking-feedback success">✓ Your booking request has been accepted.</p>
                      )}
                      {booking.status === 'Rejected' && (
                        <p className="td-booking-feedback rejected">Your booking request was rejected.</p>
                      )}
                      {booking.status === 'Cancelled' && (
                        <p className="td-booking-feedback">This booking request was cancelled.</p>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </>
          )}

          {activeSection === 'saved' && (
            <>
              <div className="td-section-heading">
                <div>
                  <span className="td-section-kicker">YOUR SHORTLIST</span>
                  <h2>Saved Rooms</h2>
                  <p>Properties you have saved for later.</p>
                </div>
                <span className="td-result-count">{savedProperties.length} saved</span>
              </div>

              {savedProperties.length === 0 ? (
                <div className="td-empty-state">
                  <span>♡</span>
                  <h3>No saved rooms</h3>
                  <p>Save properties you like and find them here later.</p>
                  <button className="td-button td-button-primary" onClick={() => setActiveSection('explore')}>Browse Properties</button>
                </div>
              ) : (
                <div className="td-property-grid">
                  {savedProperties.map((property) => renderPropertyCard(property, true))}
                </div>
              )}
            </>
          )}

          {activeSection === 'profile' && (
            <>
              <div className="td-section-heading">
                <div>
                  <span className="td-section-kicker">ACCOUNT SETTINGS</span>
                  <h2>My Profile</h2>
                  <p>Manage your personal account information.</p>
                </div>
              </div>

              {profileLoading ? (
                <div className="td-empty-state"><span>⌛</span><h3>Loading profile...</h3></div>
              ) : profile ? (
                <div className="td-profile-card">
                  <div className="td-profile-banner">
                    <div className="td-profile-avatar">{initials}</div>
                    <div><h3>{profile.name || user?.name}</h3><span>Tenant Account</span></div>
                  </div>

                  <form className="td-profile-form" onSubmit={saveProfile}>
                    <div className="td-profile-form-heading">
                      <h3>Personal Information</h3>
                      <p>Update your name. Your email and account type are read-only.</p>
                    </div>

                    <label htmlFor="td-profile-name">Full name</label>
                    <input
                      id="td-profile-name"
                      type="text"
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      minLength="2"
                      maxLength="60"
                      required
                    />

                    <label htmlFor="td-profile-email">Email address</label>
                    <input id="td-profile-email" type="email" value={profile.email || ''} readOnly />

                    <label htmlFor="td-profile-role">Account type</label>
                    <input id="td-profile-role" type="text" value={profile.role || 'tenant'} readOnly />

                    <button className="td-button td-button-primary" type="submit" disabled={profileSaving}>
                      {profileSaving ? 'Saving...' : 'Save Changes'}
                    </button>
                  </form>
                </div>
              ) : (
                <div className="td-empty-state">
                  <h3>Profile information could not be loaded</h3>
                  <button className="td-button td-button-primary" onClick={fetchProfile}>Try Again</button>
                </div>
              )}
            </>
          )}
        </section>

        <footer className="td-footer">
          © 2026 CoLiving. Made for better living.
        </footer>
      </main>

      {bookingProperty && (
        <div className="td-modal-backdrop" onClick={() => !bookingLoading && setBookingProperty(null)}>
          <div className="td-booking-modal" onClick={(e) => e.stopPropagation()}>
            <button
              className="td-modal-close"
              onClick={() => setBookingProperty(null)}
              disabled={bookingLoading}
            >
              ×
            </button>
            <span className="td-section-kicker">BOOK YOUR SPACE</span>
            <h2>{bookingProperty.propertyName}</h2>
            <p className="td-location">⌖ {bookingProperty.location}</p>
            <div className="td-modal-price">
              ₹{Number(bookingProperty.monthlyRent || 0).toLocaleString('en-IN')}
              <span> / month</span>
            </div>
            <label htmlFor="td-booking-message">Message to owner (optional)</label>
            <textarea
              id="td-booking-message"
              rows="4"
              maxLength="500"
              placeholder="Introduce yourself or ask the owner a question..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            <button
              className="td-button td-button-primary td-modal-submit"
              onClick={sendBookingRequest}
              disabled={bookingLoading}
            >
              {bookingLoading ? 'Sending request...' : 'Send Booking Request'}
            </button>
            <button
              className="td-modal-cancel"
              onClick={() => setBookingProperty(null)}
              disabled={bookingLoading}
            >
              Go back
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default TenantDashboard;
