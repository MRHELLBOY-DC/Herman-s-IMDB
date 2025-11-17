import { Link, useNavigate } from 'react-router-dom';
import useAuthentication from '../hooks/useAuthentication';
import { Navbar as BootstrapNavbar, Nav, Container, Button } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUser, faRightFromBracket } from '@fortawesome/free-solid-svg-icons';

const Navbar = () => {
  const { user, isAuthenticated, doLogout } = useAuthentication();
  const navigate = useNavigate();

  const handleLogout = () => {
    doLogout();
  };

  return (
    <BootstrapNavbar 
      expand="lg" 
      className="mb-0"
      style={{
        background: 'linear-gradient(135deg, #000000 0%, #1a1a1a 100%)',
        borderBottom: '2px solid #0d6efd',
        boxShadow: '0 4px 20px rgba(13, 110, 253, 0.3)',
        padding: '1rem 0'
      }}
    >
      <Container>
        <BootstrapNavbar.Brand 
          as={Link} 
          to="/" 
          className="d-flex align-items-center"
          style={{ transition: 'all 0.3s ease' }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'scale(1.05)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'scale(1)';
          }}
        >
          <img 
            src="/imagenes/logo.jpeg" 
            alt="Herman's IMDB" 
            height="40"
            className="me-2"
            style={{ borderRadius: '5px' }}
          />
          <span style={{ 
            fontFamily: 'Impact, Arial Black, sans-serif', 
            fontSize: '1.5rem',
            background: 'linear-gradient(135deg, #0d6efd 0%, #0dcaf0 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text'
          }}>
            Herman's IMDB
          </span>
        </BootstrapNavbar.Brand>
        <BootstrapNavbar.Toggle 
          aria-controls="basic-navbar-nav"
          style={{ borderColor: '#0d6efd' }}
        />
        <BootstrapNavbar.Collapse id="basic-navbar-nav">
          <Nav className="ms-auto align-items-center">
            <Nav.Link 
              as={Link} 
              to="/"
              className="text-light mx-2"
              style={{ 
                transition: 'all 0.3s ease',
                fontWeight: '500'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = '#0d6efd';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = '#f8f9fa';
              }}
            >
              Inicio
            </Nav.Link>
            {isAuthenticated() ? (
              <>
                <Nav.Link 
                  as={Link} 
                  to="/my-reviews"
                  className="text-light mx-2"
                  style={{ 
                    transition: 'all 0.3s ease',
                    fontWeight: '500'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = '#0d6efd';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = '#f8f9fa';
                  }}
                >
                  Mis Reviews
                </Nav.Link>
                <div className="d-flex align-items-center ms-3">
                  <span className="text-light me-3" style={{ 
                    padding: '8px 12px',
                    background: 'rgba(13, 110, 253, 0.2)',
                    borderRadius: '20px',
                    border: '1px solid #0d6efd'
                  }}>
                    <FontAwesomeIcon icon={faUser} className="me-2" style={{ color: '#0d6efd' }} />
                    {user?.fullName || user?.email}
                  </span>
                  <Button 
                    variant="danger" 
                    size="sm" 
                    onClick={handleLogout}
                    style={{
                      borderRadius: '20px',
                      padding: '6px 16px',
                      fontWeight: '500',
                      transition: 'all 0.3s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'scale(1.05)';
                      e.currentTarget.style.boxShadow = '0 4px 12px rgba(220, 53, 69, 0.4)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'scale(1)';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  >
                    <FontAwesomeIcon icon={faRightFromBracket} className="me-1" />
                    Cerrar Sesión
                  </Button>
                </div>
              </>
            ) : (
              <>
                <Nav.Link 
                  as={Link} 
                  to="/login"
                  className="text-light mx-2"
                  style={{ 
                    transition: 'all 0.3s ease',
                    fontWeight: '500'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = '#0d6efd';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = '#f8f9fa';
                  }}
                >
                  Iniciar Sesión
                </Nav.Link>
                <Nav.Link 
                  as={Link} 
                  to="/register"
                  style={{
                    background: 'linear-gradient(135deg, #0d6efd 0%, #0a58ca 100%)',
                    color: 'white',
                    padding: '8px 20px',
                    borderRadius: '20px',
                    fontWeight: '500',
                    marginLeft: '10px',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'scale(1.05)';
                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(13, 110, 253, 0.4)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'scale(1)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  Registrarse
                </Nav.Link>
              </>
            )}
          </Nav>
        </BootstrapNavbar.Collapse>
      </Container>
    </BootstrapNavbar>
  );
};

export default Navbar;
