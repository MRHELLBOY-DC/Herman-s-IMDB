import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Badge, Spinner, Alert, Button } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faStar, faFilm, faCalendar, faComments } from '@fortawesome/free-solid-svg-icons';
import { getMovieById } from '../services/MovieService';
import { getReviewsByMovie, createReview, deleteReview } from '../services/ReviewService';
import ReviewCard from '../components/ReviewCard';
import ReviewForm from '../components/ReviewForm';
import useAuthentication from '../hooks/useAuthentication';

const MovieDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuthentication();
  
  const [movie, setMovie] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [userHasReview, setUserHasReview] = useState(false);

  useEffect(() => {
    loadMovieData();
  }, [id]);

  const loadMovieData = async () => {
    try {
      setLoading(true);
      setError('');
      
      const [movieData, reviewsData] = await Promise.all([
        getMovieById(id),
        getReviewsByMovie(id)
      ]);
      
      console.log('Película recibida:', movieData); // Debug
      console.log('Reviews recibidas:', reviewsData); // Debug
      
      setMovie(movieData);
      setReviews(Array.isArray(reviewsData) ? reviewsData : []);
      
      // Verificar si el usuario ya tiene una review
      if (user && Array.isArray(reviewsData)) {
        const hasReview = reviewsData.some(
          review => review.user?.id === user.id || review.userId === user.id
        );
        setUserHasReview(hasReview);
      }
    } catch (err) {
      console.error('Error completo:', err); // Debug detallado
      const errorMessage = err.response?.data?.message 
        || err.message 
        || 'Error al cargar los datos de la película';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitReview = async (reviewData) => {
    try {
      await createReview(reviewData);
      // Recargar todo para actualizar el estado
      await loadMovieData();
    } catch (err) {
      throw err;
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm('¿Estás seguro de eliminar esta review?')) {
      return;
    }

    try {
      await deleteReview(reviewId);
      // Recargar todo para actualizar el estado
      await loadMovieData();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Error al eliminar la review');
    }
  };

  if (loading) {
    return (
      <div style={{ backgroundColor: '#000', minHeight: '100vh', paddingTop: '50px' }}>
        <Container className="text-center py-5">
          <Spinner animation="border" style={{ color: '#0d6efd' }} />
          <p className="mt-3 text-light">Cargando detalles...</p>
        </Container>
      </div>
    );
  }

  if (!movie) {
    return (
      <div style={{ backgroundColor: '#000', minHeight: '100vh', paddingTop: '50px' }}>
        <Container className="py-4">
          <Alert 
            variant="danger"
            style={{
              backgroundColor: 'rgba(220, 53, 69, 0.2)',
              border: '1px solid #dc3545',
              color: '#fff'
            }}
          >
            Película no encontrada
          </Alert>
          <Button 
            variant="primary" 
            onClick={() => navigate('/')}
            style={{ borderRadius: '25px' }}
          >
            <FontAwesomeIcon icon={faArrowLeft} className="me-2" />
            Volver al inicio
          </Button>
        </Container>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: '#000', minHeight: '100vh', paddingBottom: '50px' }}>
      <Container className="py-4">
        <Button 
          variant="outline-light"
          className="mb-4"
          onClick={() => navigate('/')}
          style={{
            borderRadius: '25px',
            padding: '10px 25px',
            fontWeight: '500',
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#0d6efd';
            e.currentTarget.style.borderColor = '#0d6efd';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
            e.currentTarget.style.borderColor = '#f8f9fa';
          }}
        >
          <FontAwesomeIcon icon={faArrowLeft} className="me-2" />
          Volver
        </Button>

        {error && (
          <Alert 
            variant="danger" 
            dismissible 
            onClose={() => setError('')}
            style={{
              backgroundColor: 'rgba(220, 53, 69, 0.2)',
              border: '1px solid #dc3545',
              color: '#fff',
              borderRadius: '10px'
            }}
          >
            {error}
          </Alert>
        )}

      <Row>
        {/* Columna izquierda: Imagen y detalles */}
        <Col lg={4} className="mb-4">
          <Card 
            style={{
              background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)',
              border: '2px solid #0d6efd',
              borderRadius: '15px',
              overflow: 'hidden',
              boxShadow: '0 10px 30px rgba(13, 110, 253, 0.3)'
            }}
          >
            {movie.imageUrl ? (
              <Card.Img 
                variant="top" 
                src={`http://localhost:3000${movie.imageUrl}`}
                alt={movie.title}
                style={{ height: '500px', objectFit: 'cover' }}
                onError={(e) => {
                  console.error('Error al cargar imagen:', e.target.src);
                  e.target.style.display = 'none';
                }}
              />
            ) : (
              <div 
                style={{ 
                  height: '500px', 
                  background: 'linear-gradient(135deg, #0d6efd 0%, #0a58ca 100%)',
                  display: 'flex', 
                  flexDirection: 'column',
                  alignItems: 'center', 
                  justifyContent: 'center',
                  color: 'white',
                  fontSize: '1.2rem'
                }}
              >
                <FontAwesomeIcon icon={faFilm} size="4x" className="mb-3" />
                <span>Sin imagen disponible</span>
              </div>
            )}
            <Card.Body style={{ background: '#1a1a1a', padding: '2rem' }}>
              <Card.Title className="h3 text-white fw-bold mb-3">{movie.title}</Card.Title>
              <div className="mb-4">
                <Badge 
                  bg="secondary" 
                  className="me-2"
                  style={{ 
                    fontSize: '1rem',
                    padding: '8px 15px',
                    borderRadius: '20px'
                  }}
                >
                  <FontAwesomeIcon icon={faCalendar} className="me-2" />
                  {movie.year}
                </Badge>
              </div>
              <div className="d-flex justify-content-between align-items-center p-3" style={{
                background: 'rgba(13, 110, 253, 0.1)',
                borderRadius: '10px',
                border: '1px solid #0d6efd'
              }}>
                <div>
                  <div className="text-light opacity-75 small mb-1">Calificación</div>
                  <Badge bg="warning" text="dark" className="fs-4">
                    <FontAwesomeIcon icon={faStar} /> {movie.averageRating ? movie.averageRating.toFixed(1) : '0.0'}
                  </Badge>
                </div>
                <div className="text-end">
                  <div className="text-light opacity-75 small mb-1">
                    <FontAwesomeIcon icon={faComments} className="me-1" />
                    Reviews
                  </div>
                  <div className="text-white fw-bold fs-4">
                    {reviews.length}
                  </div>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        {/* Columna derecha: Reviews */}
        <Col lg={8}>
          {/* Encabezado de reviews */}
          <div 
            className="mb-4 p-3"
            style={{
              background: 'linear-gradient(135deg, #0d6efd 0%, #0a58ca 100%)',
              borderRadius: '15px',
              boxShadow: '0 5px 20px rgba(13, 110, 253, 0.3)'
            }}
          >
            <h3 className="text-white mb-0 fw-bold">
              <FontAwesomeIcon icon={faComments} className="me-2" />
              Reviews de Usuarios ({reviews.length})
            </h3>
          </div>
          
          {reviews.length === 0 ? (
            <Card 
              style={{
                background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)',
                border: '2px solid #0d6efd',
                borderRadius: '15px',
                boxShadow: '0 10px 30px rgba(13, 110, 253, 0.2)'
              }}
            >
              <Card.Body className="text-center py-5">
                <FontAwesomeIcon 
                  icon={faComments} 
                  style={{ fontSize: '3rem', color: '#0d6efd', marginBottom: '1rem' }}
                />
                <h5 className="text-white mb-3">No hay reviews todavía</h5>
                <p className="text-light opacity-75">
                  {isAuthenticated() 
                    ? '¡Sé el primero en dejar una opinión sobre esta película!' 
                    : 'Inicia sesión para dejar la primera review.'}
                </p>
              </Card.Body>
            </Card>
          ) : (
            <div className="reviews-list">
              {reviews.map((review) => (
                <ReviewCard 
                  key={review.id} 
                  review={review}
                  onDelete={handleDeleteReview}
                  onUpdate={loadMovieData}
                />
              ))}
            </div>
          )}

          {/* Formulario de review (móvil - después de las reviews) */}
          <div className="d-lg-none mt-4">
            {isAuthenticated() ? (
              userHasReview ? (
                <Card 
                  style={{
                    background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)',
                    border: '2px solid #0d6efd',
                    borderRadius: '15px'
                  }}
                >
                  <Card.Body className="text-center">
                    <h5 className="text-white mb-3">Ya dejaste tu review</h5>
                    <p className="text-light opacity-75 mb-3">
                      Ya has escrito una reseña para esta película. Puedes editarla o eliminarla desde la sección "Mis Reviews".
                    </p>
                    <Button 
                      variant="primary" 
                      onClick={() => navigate('/my-reviews')}
                      style={{ borderRadius: '25px' }}
                    >
                      Ver Mis Reviews
                    </Button>
                  </Card.Body>
                </Card>
              ) : (
                <Card 
                  style={{
                    background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)',
                    border: '2px solid #0d6efd',
                    borderRadius: '15px'
                  }}
                >
                  <Card.Body>
                    <h4 className="text-white mb-3 fw-bold">Deja tu Review</h4>
                    <ReviewForm 
                      movieId={id} 
                      onSubmit={handleSubmitReview}
                    />
                  </Card.Body>
                </Card>
              )
            ) : (
              <Card 
                style={{
                  background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)',
                  border: '2px solid #ffc107',
                  borderRadius: '15px'
                }}
              >
                <Card.Body className="text-center">
                  <h5 className="text-white mb-3">¿Quieres dejar una review?</h5>
                  <p className="text-light opacity-75 mb-3">
                    Debes iniciar sesión para poder dejar tu opinión sobre esta película.
                  </p>
                  <Button 
                    variant="warning" 
                    onClick={() => navigate('/login')}
                    style={{ borderRadius: '25px', fontWeight: '600' }}
                  >
                    Iniciar Sesión
                  </Button>
                </Card.Body>
              </Card>
            )}
          </div>
        </Col>

        {/* Formulario de review (desktop - sticky sidebar) */}
        <Col lg={4} className="d-none d-lg-block">
          {isAuthenticated() ? (
            userHasReview ? (
              <div className="sticky-top" style={{ top: '20px' }}>
                <Card 
                  style={{
                    background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)',
                    border: '2px solid #0d6efd',
                    borderRadius: '15px',
                    boxShadow: '0 10px 30px rgba(13, 110, 253, 0.2)'
                  }}
                >
                  <Card.Body className="text-center p-4">
                    <FontAwesomeIcon 
                      icon={faStar} 
                      style={{ fontSize: '2.5rem', color: '#0d6efd', marginBottom: '1rem' }}
                    />
                    <h5 className="text-white mb-3 fw-bold">Ya dejaste tu review</h5>
                    <p className="text-light opacity-75 mb-3">
                      Ya has escrito una reseña para esta película. Puedes editarla o eliminarla desde "Mis Reviews".
                    </p>
                    <Button 
                      variant="primary" 
                      onClick={() => navigate('/my-reviews')}
                      className="w-100"
                      style={{ borderRadius: '25px', padding: '10px' }}
                    >
                      Ver Mis Reviews
                    </Button>
                  </Card.Body>
                </Card>
              </div>
            ) : (
              <div className="sticky-top" style={{ top: '20px' }}>
                <Card 
                  style={{
                    background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)',
                    border: '2px solid #0d6efd',
                    borderRadius: '15px',
                    boxShadow: '0 10px 30px rgba(13, 110, 253, 0.2)'
                  }}
                >
                  <Card.Body className="p-4">
                    <h4 className="text-white mb-3 fw-bold">
                      <FontAwesomeIcon icon={faStar} className="me-2" />
                      Deja tu Review
                    </h4>
                    <ReviewForm 
                      movieId={id} 
                      onSubmit={handleSubmitReview}
                    />
                  </Card.Body>
                </Card>
              </div>
            )
          ) : (
            <div className="sticky-top" style={{ top: '20px' }}>
              <Card 
                style={{
                  background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)',
                  border: '2px solid #ffc107',
                  borderRadius: '15px',
                  boxShadow: '0 10px 30px rgba(255, 193, 7, 0.2)'
                }}
              >
                <Card.Body className="text-center p-4">
                  <FontAwesomeIcon 
                    icon={faFilm} 
                    style={{ fontSize: '2.5rem', color: '#ffc107', marginBottom: '1rem' }}
                  />
                  <h5 className="text-white mb-3 fw-bold">¿Quieres dejar una review?</h5>
                  <p className="text-light opacity-75 mb-3">
                    Debes iniciar sesión para poder dejar tu opinión sobre esta película.
                  </p>
                  <Button 
                    variant="warning" 
                    onClick={() => navigate('/login')}
                    className="w-100"
                    style={{ borderRadius: '25px', padding: '10px', fontWeight: '600' }}
                  >
                    Iniciar Sesión
                  </Button>
                </Card.Body>
              </Card>
            </div>
          )}
        </Col>
      </Row>
    </Container>
    </div>
  );
};

export default MovieDetail;
