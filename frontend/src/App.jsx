
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  Navigate,
  useNavigate
} from 'react-router-dom';

import './App.css';
import './Home.css';

import Login from './Login';
import Register from './Register';
import TenantDashboard from './pages/TenantDashboard';
import OwnerDashboard from './pages/OwnerDashboard';
import MyProperties from './pages/MyProperties';

// Protected Route
function ProtectedRoute({ children, allowedRole }) {
  const token = localStorage.getItem('userToken');

  let user = null;

  try {
    user = JSON.parse(localStorage.getItem('user') || 'null');
  } catch {
    user = null;
  }

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && user.role !== allowedRole) {
    return (
      <Navigate
        to={
          user.role === 'owner'
            ? '/owner-dashboard'
            : '/tenant-dashboard'
        }
        replace
      />
    );
  }

  return children;
}

// Home Page
function Home() {
  const navigate = useNavigate();

  const goToTenant = () => {
    const token = localStorage.getItem('userToken');

    try {
      const user = JSON.parse(localStorage.getItem('user') || 'null');

      if (token && user?.role === 'tenant') {
        navigate('/tenant-dashboard');
        return;
      }

      if (token && user?.role === 'owner') {
        navigate('/owner-dashboard');
        return;
      }
    } catch {
      // Continue to login
    }

    navigate('/login');
  };

  const goToOwner = () => {
    const token = localStorage.getItem('userToken');

    try {
      const user = JSON.parse(localStorage.getItem('user') || 'null');

      if (token && user?.role === 'owner') {
        navigate('/owner-dashboard');
        return;
      }
    } catch {
      // Continue to registration
    }

    navigate('/register');
  };

  return (
    <div className="home-page">
      <nav className="home-navbar">
        <Link className="home-brand" to="/">
          <span className="home-brand-icon">⌂</span>
          <span>Co<span className="brand-highlight">Living</span></span>
        </Link>

        <div className="home-nav-links">
          <a href="#home">Home</a>
          <a href="#rooms">Why CoLiving</a>
          <a href="#how">How It Works</a>
        </div>

        <div className="home-nav-actions">
          <Link className="home-login-btn" to="/login">Log In</Link>
          <Link className="home-signup-btn" to="/register">
            Get Started <span>→</span>
          </Link>
        </div>
      </nav>

      <main>
        <section className="home-hero" id="home">
          <div className="home-hero-content">
            <div className="home-eyebrow">
              <span>✦</span>
              A BETTER WAY TO FIND YOUR SPACE
            </div>

            <h1>
              Find a place
              <br />
              to call <span>your home.</span>
            </h1>

            <p className="home-hero-description">
              Discover comfortable rooms, explore shared living
              spaces and connect directly with property owners.
              Your next home is waiting for you.
            </p>

            <div className="home-hero-actions">
              <button className="home-main-btn" onClick={goToTenant}>
                Explore Rooms <span>→</span>
              </button>

              <Link className="home-outline-btn" to="/register">
                Create Account
              </Link>
            </div>

            <div className="home-trust-points">
              <div><span>✓</span> Room Discovery</div>
              <div><span>✓</span> Easy Booking Requests</div>
              <div><span>✓</span> Direct Owner Contact</div>
            </div>
          </div>

          <div className="home-hero-visual">
            <div className="home-visual-glow"></div>

            <div className="home-room-scene">
              <div className="home-room-wall">
                <div className="home-room-window">
                  <div className="home-window-sun"></div>
                  <div className="home-window-divider"></div>
                </div>

                <div className="home-room-art"><span>⌂</span></div>
                <div className="home-room-plant">
                  <span>♣</span>
                  <div></div>
                </div>

                <div className="home-room-sofa">
                  <div className="home-sofa-back"></div>
                  <div className="home-sofa-seat"></div>
                  <div className="home-sofa-cushion"></div>
                  <div className="home-sofa-arm"></div>
                </div>

                <div className="home-room-table"><div></div></div>

                <div className="home-room-lamp">
                  <span></span>
                  <div></div>
                </div>

                <div className="home-room-floor"></div>
              </div>
            </div>

            <div className="home-floating-card home-floating-top">
              <span className="home-floating-icon">🏡</span>
              <div>
                <strong>Your space, your comfort</strong>
                <small>Find a place that feels like home</small>
              </div>
            </div>

            <div className="home-floating-card home-floating-bottom">
              <span className="home-floating-check">✓</span>
              <div>
                <strong>Simple Booking</strong>
                <small>Send requests with ease</small>
              </div>
            </div>
          </div>
        </section>

        <section className="home-features-section" id="rooms">
          <div className="home-section-heading">
            <span className="home-section-label">WHY CHOOSE COLIVING</span>
            <h2>A smarter way to <span> live together.</span></h2>
            <p>
              Everything you need to discover a room and manage
              your living experience in one place.
            </p>
          </div>

          <div className="home-feature-grid">
            <article className="home-feature-card">
              <div className="home-feature-icon icon-purple"><span>⌕</span></div>
              <h3>Find Your Space</h3>
              <p>
                Explore available rooms, shared accommodation
                and flats according to your needs and budget.
              </p>
            </article>

            <article className="home-feature-card">
              <div className="home-feature-icon icon-pink"><span>♡</span></div>
              <h3>Save Your Favorites</h3>
              <p>
                Save the rooms you like and access your
                favorite properties whenever you need them.
              </p>
            </article>

            <article className="home-feature-card">
              <div className="home-feature-icon icon-green"><span>✓</span></div>
              <h3>Easy Booking Requests</h3>
              <p>
                Send booking requests to owners and track
                your booking status from your dashboard.
              </p>
            </article>
          </div>
        </section>

        <section className="home-how-section" id="how">
          <div className="home-section-heading">
            <span className="home-section-label">SIMPLE AND CONVENIENT</span>
            <h2>Your journey to a new home <span> in 3 steps.</span></h2>
            <p>Getting started with CoLiving is simple.</p>
          </div>

          <div className="home-steps-grid">
            <div className="home-step-card">
              <span className="home-step-number">01</span>
              <div className="home-step-icon">👤</div>
              <h3>Create Your Account</h3>
              <p>Register as a tenant or property owner and get started.</p>
            </div>

            <div className="home-step-card">
              <span className="home-step-number">02</span>
              <div className="home-step-icon">🏠</div>
              <h3>Explore Properties</h3>
              <p>Browse properties, compare details and save your favorite rooms.</p>
            </div>

            <div className="home-step-card">
              <span className="home-step-number">03</span>
              <div className="home-step-icon">🤝</div>
              <h3>Connect and Book</h3>
              <p>Send a booking request and track its status through your dashboard.</p>
            </div>
          </div>
        </section>

        <section className="home-owner-banner">
          <div className="home-owner-content">
            <span>FOR PROPERTY OWNERS</span>
            <h2>Have a room to share?<br />List it on CoLiving.</h2>
            <p>
              Showcase your property, receive tenant enquiries
              and manage booking requests from one dashboard.
            </p>
            <button className="home-owner-btn" onClick={goToOwner}>
              List Your Property <span>→</span>
            </button>
          </div>

          <div className="home-owner-visual">
            <span>🏡</span>
            <div className="home-owner-circle circle-one"></div>
            <div className="home-owner-circle circle-two"></div>
          </div>
        </section>
      </main>

      <footer className="home-footer">
        <div className="home-footer-top">
          <div>
            <Link className="home-brand" to="/">
              <span className="home-brand-icon">⌂</span>
              <span>Co<span className="brand-highlight">Living</span></span>
            </Link>
            <p>Find your space. Make it feel like home.</p>
          </div>

          <div className="home-footer-links">
            <Link to="/">Home</Link>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </div>
        </div>

        <div className="home-footer-bottom">
          <span>© 2026 CoLiving Space Platform</span>
          <span>Designed for better shared living.</span>
        </div>
      </footer>
    </div>
  );
}

// Main App
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/tenant-dashboard"
          element={
            <ProtectedRoute allowedRole="tenant">
              <TenantDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/owner-dashboard"
          element={
            <ProtectedRoute allowedRole="owner">
              <OwnerDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/my-properties"
          element={
            <ProtectedRoute allowedRole="owner">
              <MyProperties />
            </ProtectedRoute>
          }
        />

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
