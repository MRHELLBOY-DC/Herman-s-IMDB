import { useState, useEffect } from 'react';
import { Container, Row, Col, Spinner, Alert, Card, Badge, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faStar, faTrophy, faCalendar, faFilm, faEdit, faTrash } from '@fortawesome/free-solid-svg-icons';
import MovieCard from '../components/MovieCard';
import ReviewCard from '../components/ReviewCard';
import { getTop20Movies } from '../services/MovieService';
import { getMyReviews, deleteReview } from '../services/ReviewService';
import useAuthentication from '../hooks/useAuthentication';

const Home = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthentication();
  const [movies, setMovies] = useState([]);
  const [myReviews, setMyReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadTopMovies();
    if (isAuthenticated()) {
      loadMyReviews();
    }
  }, []);

  const loadTopMovies = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await getTop20Movies();
      console.log('Películas recibidas:', data); // Debug
      setMovies(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error completo:', err); // Debug detallado
      const errorMessage = err.response?.data?.message 
        || err.message 
        || 'Error al cargar las películas. Verifica que el servidor backend esté corriendo.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const loadMyReviews = async () => {
    try {
      const data = await getMyReviews();
      // Ordenar por fecha de creación, más reciente primero
      const sortedReviews = data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setMyReviews(sortedReviews);
    } catch (err) {
      console.error('Error loading my reviews:', err);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (window.confirm('¿Estás seguro de eliminar esta review?')) {
      try {
        await deleteReview(reviewId);
        await loadMyReviews();
        await loadTopMovies();
        alert('Review eliminada exitosamente');
      } catch (err) {
        alert('Error al eliminar la review: ' + (err.response?.data?.message || err.message));
        console.error(err);
      }
    }
  };

  const handleUpdateReview = async () => {
    await loadMyReviews();
    await loadTopMovies();
  };

  if (loading) {
    return (
      <Container className="text-center py-5">
        <Spinner animation="border" variant="primary" size="lg" />
        <p className="mt-3 text-muted">Cargando películas...</p>
      </Container>
    );
  }

  return (
    <div style={{ background: '#000000', minHeight: '100vh', paddingBottom: '3rem' }}>
      <Container className="py-4">
        {/* Hero Section */}
        <div className="text-center mb-5 py-5" style={{
          background: 'linear-gradient(135deg, #0d6efd 0%, #0a58ca 100%)',
          borderRadius: '20px',
          color: 'white',
          boxShadow: '0 10px 40px rgba(13, 110, 253, 0.4)'
        }}>
          <img 
            src="/imagenes/logo.jpeg" 
            alt="Herman's IMDB" 
            style={{ height: '120px', marginBottom: '1rem' }}
          />
          <h1 className="display-3 fw-bold mb-3">
            Herman's IMDB
          </h1>
          <p className="lead mb-0">
            Descubre y comparte tus opiniones sobre las mejores películas
          </p>
        </div>
        
        {error && (
          <Alert variant="danger" dismissible onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        {/* Card de Mis Reviews (solo si está autenticado) */}
        {isAuthenticated() && myReviews.length > 0 && (
          <Card className="mb-5 border-0" style={{
            background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)',
            borderRadius: '20px',
            boxShadow: '0 10px 30px rgba(13, 110, 253, 0.3)',
            border: '2px solid #0d6efd'
          }}>
            <Card.Header className="bg-transparent border-0 text-white pt-4">
              <h3 className="mb-0 fw-bold" style={{ color: '#0d6efd' }}>
                <FontAwesomeIcon icon={faStar} className="me-2" />
                Mis Reseñas
              </h3>
              <p className="mb-0 mt-2 text-light opacity-75">Todas tus reseñas publicadas</p>
            </Card.Header>
            <Card.Body className="px-4 pb-4">
              <Row className="g-3">
                {myReviews.map((review) => (
                  <Col key={review.id} xs={12}>
                    <ReviewCard 
                      review={review}
                      onDelete={handleDeleteReview}
                      onUpdate={handleUpdateReview}
                      showMovieInfo={true}
                    />
                  </Col>
                ))}
              </Row>
            </Card.Body>
          </Card>
        )}

        {/* Mensaje para usuarios sin reviews */}
        {isAuthenticated() && myReviews.length === 0 && (
          <Card 
            className="mb-5"
            style={{
              background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)',
              border: '2px solid #0d6efd',
              borderRadius: '20px',
              boxShadow: '0 10px 30px rgba(13, 110, 253, 0.3)',
            }}
          >
            <Card.Body className="text-center py-5">
              <FontAwesomeIcon 
                icon={faFilm} 
                style={{ fontSize: '4rem', color: '#0d6efd', marginBottom: '1.5rem' }}
              />
              <h3 className="text-white mb-3 fw-bold">No tienes reviews todavía</h3>
            </Card.Body>
          </Card>
        )}

        {/* Sección Top 20 */}
        <div className="mb-4">
          <h2 className="text-white fw-bold mb-4" style={{ 
            fontSize: '2.5rem',
            textShadow: '2px 2px 4px rgba(13, 110, 253, 0.5)'
          }}>
            <FontAwesomeIcon icon={faTrophy} className="me-3" />
            Top 20 Películas Mejor Calificadas
          </h2>
        </div>

        {movies.length === 0 ? (
          <Alert variant="info" className="text-center py-5">
            <h4>No hay películas disponibles en este momento.</h4>
            <p>¡Sé el primero en agregar una película!</p>
          </Alert>
        ) : (
          <Row xs={1} md={2} lg={3} xl={4} className="g-4">
            {movies.map((movie) => (
              <Col key={movie.id}>
                <MovieCard movie={movie} />
              </Col>
            ))}
          </Row>
        )}
      </Container>
    </div>
  );
};

export default Home;
