
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import './MyProperties.css';
import API_BASE_URL from '../config/api';

function MyProperties() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProperties = async () => {
      try {
        const token = localStorage.getItem('userToken');

        const response = await fetch(
          `${API_BASE_URL}/properties/my-properties`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        if (!response.ok) {
          throw new Error('Unable to load properties');
        }

        const data = await response.json();

        setProperties(Array.isArray(data) ? data : data.properties || []);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchProperties();
  }, []);

  return (
    <div className="my-properties-page">
      <nav className="property-navbar">
        <Link to="/owner-dashboard">⌂ CoLiving</Link>
        <Link to="/owner-dashboard">← Dashboard</Link>
      </nav>

      <div className="properties-container">
        <div className="properties-header">
          <div>
            <p className="property-label">PROPERTY MANAGEMENT</p>
            <h1>My Properties 🏠</h1>
            <p>Manage all your listed properties in one place.</p>
          </div>

          <Link to="/add-property" className="add-property-btn">
            + Add Property
          </Link>
        </div>

        {loading ? (
          <p>Loading properties...</p>
        ) : properties.length === 0 ? (
          <div className="empty-properties">
            <h2>No Properties Listed Yet</h2>
            <p>Start by adding your first room or shared flat.</p>
            <Link to="/add-property" className="add-property-btn">
              + Add Your First Property
            </Link>
          </div>
        ) : (
          <div className="properties-grid">
            {properties.map((property) => (
              <div className="property-card" key={property._id}>
                <div className="property-image">
                  🏠
                </div>

                <div className="property-details">
                  <h2>{property.title || property.name}</h2>
                  <p>📍 {property.location}</p>
                  <h3>₹{property.rent} / month</h3>
                  <p>Type: {property.type || property.roomType}</p>
                  <span className="property-status">
                    {property.status || 'Available'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default MyProperties;
