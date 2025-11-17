import { useState, useEffect } from 'react';
import { Container, Row, Col, Spinner, Alert, Button, Modal, Form, Card, Badge } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faFilm, faStar, faEdit, faTrash } from '@fortawesome/free-solid-svg-icons';
import ReviewCard from '../components/ReviewCard';
import { getMyReviews, deleteReview, createReview } from '../services/ReviewService';
import { getAllMovies, createMovie, uploadMovieImage } from '../services/MovieService';
import useAuthentication from '../hooks/useAuthentication';

const MyReviews = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuthentication();
  
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Estados para modal de crear review
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [movies, setMovies] = useState([]);
  const [reviewData, setReviewData] = useState({
    movieId: '',
    rating: 5,
    text: ''
  });
  
  // Estados para modal de crear película
  const [showMovieModal, setShowMovieModal] = useState(false);
  const [movieData, setMovieData] = useState({
    title: '',
    year: new Date().getFullYear(),
    imageUrl: ''
  });
  const [movieImage, setMovieImage] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    // ProtectedRoute ya validó la autenticación, solo cargamos datos
    loadMyReviews();
    loadMovies();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Array vacío: solo se ejecuta una vez al montar

  const loadMovies = async () => {
    try {
      const data = await getAllMovies();
      setMovies(data);
    } catch (err) {
      console.error('Error loading movies:', err);
    }
  };

  const loadMyReviews = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await getMyReviews();
      // Ordenar por fecha de creación, más reciente primero
      const sortedReviews = data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setReviews(sortedReviews);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Error al cargar tus reviews');
      console.error('Error loading my reviews:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm('¿Estás seguro de eliminar esta review?')) {
      return;
    }

    try {
      await deleteReview(reviewId);
      // Recargar las reviews
      await loadMyReviews();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Error al eliminar la review');
    }
  };

  const handleCreateReview = async (e) => {
    e.preventDefault();
    setError('');

    if (!reviewData.movieId) {
      setError('Por favor selecciona una película');
      return;
    }

    if (!reviewData.text.trim()) {
      setError('Por favor escribe un comentario');
      return;
    }

    setSubmitting(true);
    try {
      await createReview(reviewData);
      setShowReviewModal(false);
      setReviewData({ movieId: '', rating: 5, text: '' });
      await loadMyReviews();
    } catch (err) {
      setError(err.response?.data?.message || 'Error al crear la review');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateMovie = async (e) => {
    e.preventDefault();
    setError('');

    if (!movieData.title.trim()) {
      setError('El título es requerido');
      return;
    }

    setSubmitting(true);
    try {
      // Crear película - No enviar imageUrl vacío
      const movieToCreate = {
        title: movieData.title,
        year: movieData.year
      };
      
      const newMovie = await createMovie(movieToCreate);
      console.log('Película creada:', newMovie);
      console.log('ID de la película:', newMovie.id);
      
      // Si hay imagen, subirla
      if (movieImage) {
        console.log('Subiendo imagen para película ID:', newMovie.id);
        const uploadResponse = await uploadMovieImage(newMovie.id, movieImage);
        console.log('Respuesta del upload:', uploadResponse);
      }

      // Recargar películas
      await loadMovies();
      
      // Seleccionar automáticamente la película creada
      setReviewData({ ...reviewData, movieId: newMovie.id });
      
      // Cerrar modal de película
      setShowMovieModal(false);
      setMovieData({ title: '', year: new Date().getFullYear(), imageUrl: '' });
      setMovieImage(null);
      
      alert('Película creada exitosamente. Ahora puedes escribir tu review.');
    } catch (err) {
      setError(err.response?.data?.message || 'Error al crear la película');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ backgroundColor: '#000', minHeight: '100vh', paddingTop: '50px' }}>
        <Container className="text-center py-5">
          <Spinner animation="border" style={{ color: '#0d6efd' }} />
          <p className="mt-3 text-light">Cargando tus reviews...</p>
        </Container>
      </div>
    );
  }

  return (
    <>
    <div style={{ backgroundColor: '#000', minHeight: '100vh', paddingBottom: '50px' }}>
      <Container className="py-5">
        {/* Header con gradiente */}
        <div 
          className="mb-5 p-4"
          style={{
            background: 'linear-gradient(135deg, #0d6efd 0%, #0a58ca 100%)',
            borderRadius: '15px',
            boxShadow: '0 10px 30px rgba(13, 110, 253, 0.3)',
          }}
        >
          <div className="d-flex justify-content-between align-items-center flex-wrap">
            <div>
              <h1 className="text-white mb-2 fw-bold">
                <FontAwesomeIcon icon={faStar} className="me-3" />
                Mis Reviews
              </h1>
              <p className="text-white mb-0" style={{ opacity: 0.9 }}>
                Administra todas tus reseñas de películas
              </p>
            </div>
            <div className="d-flex gap-2 mt-3 mt-md-0">
              <Button 
                variant="light"
                onClick={() => setShowReviewModal(true)}
                style={{
                  borderRadius: '25px',
                  padding: '10px 25px',
                  fontWeight: '600',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'scale(1.05)';
                  e.currentTarget.style.boxShadow = '0 5px 15px rgba(255, 255, 255, 0.3)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'scale(1)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                <FontAwesomeIcon icon={faPlus} className="me-2" />
                Agregar Review
              </Button>
              <Button 
                variant="outline-light"
                onClick={() => navigate('/')}
                style={{
                  borderRadius: '25px',
                  padding: '10px 25px',
                  fontWeight: '600',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'scale(1.05)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'scale(1)';
                }}
              >
                Ver Películas
              </Button>
            </div>
          </div>
        </div>

        {error && (
          <Alert 
            variant="danger" 
            dismissible 
            onClose={() => setError('')}
            style={{
              borderRadius: '10px',
              border: '1px solid #dc3545',
              backgroundColor: 'rgba(220, 53, 69, 0.1)',
              color: '#fff'
            }}
          >
            {error}
          </Alert>
        )}

        {reviews.length === 0 ? (
          <Card 
            style={{
              background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)',
              border: '2px solid #0d6efd',
              borderRadius: '15px',
              boxShadow: '0 10px 30px rgba(13, 110, 253, 0.2)',
            }}
          >
            <Card.Body className="text-center py-5">
              <FontAwesomeIcon 
                icon={faFilm} 
                style={{ fontSize: '4rem', color: '#0d6efd', marginBottom: '1rem' }}
              />
              <h3 className="text-white mb-3">No tienes reviews todavía</h3>
              <p className="text-light opacity-75 mb-4">
                Haz clic en "Agregar Review" para escribir tu primera reseña.
              </p>
              <Button 
                variant="primary"
                size="lg"
                onClick={() => setShowReviewModal(true)}
                style={{ borderRadius: '25px', padding: '12px 30px' }}
              >
                <FontAwesomeIcon icon={faPlus} className="me-2" />
                Escribir mi primera review
              </Button>
            </Card.Body>
          </Card>
        ) : (
          <div>
            <div className="mb-4">
              <h3 className="text-white fw-bold mb-3" style={{ 
                fontSize: '2rem',
                textShadow: '2px 2px 4px rgba(13, 110, 253, 0.5)'
              }}>
                Películas que has revieweado
              </h3>
              <p className="text-light opacity-75">
                Total: {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
              </p>
            </div>
            <Row>
            {reviews.map((review) => (
              <Col key={review.id} md={6} lg={4} className="mb-4">
                <Card 
                  className="h-100"
                  style={{ 
                    cursor: 'pointer',
                    background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)',
                    border: '2px solid #333',
                    borderRadius: '15px',
                    overflow: 'hidden',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-10px)';
                    e.currentTarget.style.boxShadow = '0 15px 40px rgba(13, 110, 253, 0.4)';
                    e.currentTarget.style.borderColor = '#0d6efd';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                    e.currentTarget.style.borderColor = '#333';
                  }}
                >
                  {/* Imagen de la película */}
                  {review.movie?.imageUrl ? (
                    <Card.Img 
                      variant="top" 
                      src={`http://localhost:3000${review.movie.imageUrl}`}
                      alt={review.movie?.title}
                      style={{ height: '250px', objectFit: 'cover' }}
                      onClick={() => navigate(`/movie/${review.movie.id}`)}
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                  ) : (
                    <div 
                      style={{ 
                        height: '250px', 
                        background: 'linear-gradient(135deg, #0d6efd 0%, #0a58ca 100%)',
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        color: 'white',
                        fontSize: '3rem'
                      }}
                      onClick={() => navigate(`/movie/${review.movie.id}`)}
                    >
                      <FontAwesomeIcon icon={faFilm} size="3x" />
                    </div>
                  )}
                  
                  <Card.Body style={{ background: '#1a1a1a' }}>
                    <Card.Title 
                      className="h5 mb-2 text-white fw-bold"
                      onClick={() => navigate(`/movie/${review.movie.id}`)}
                      style={{ cursor: 'pointer' }}
                    >
                      {review.movie?.title || 'Película sin título'}
                    </Card.Title>
                    
                    <div className="mb-3">
                      <div className="mb-1">
                        {Array(5).fill(0).map((_, i) => (
                          <FontAwesomeIcon 
                            key={i}
                            icon={faStar} 
                            className={i < review.rating ? 'text-warning' : 'text-muted'}
                          />
                        ))}
                      </div>
                      <Badge bg="primary" className="me-2">
                        {review.rating}/5
                      </Badge>
                      <small className="text-muted">
                        {new Date(review.createdAt).toLocaleDateString('es-ES')}
                      </small>
                    </div>
                    
                    <Card.Text className="text-light opacity-75 small" style={{ 
                      overflow: 'hidden', 
                      textOverflow: 'ellipsis', 
                      display: '-webkit-box',
                      WebkitLineClamp: 3,
                      WebkitBoxOrient: 'vertical'
                    }}>
                      {review.text}
                    </Card.Text>
                    
                    <div className="mt-3">
                      <Button 
                        variant="primary" 
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/movie/${review.movie.id}`);
                        }}
                        className="w-100"
                        style={{
                          borderRadius: '20px',
                          fontWeight: '500',
                          transition: 'all 0.3s ease'
                        }}
                      >
                        Ver Detalles de la Película
                      </Button>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </div>
      )}
      </Container>
    </div>

      {/* Modal para crear review */}
      <Modal 
        show={showReviewModal} 
        onHide={() => setShowReviewModal(false)} 
        size="lg"
        contentClassName="bg-dark text-light"
      >
        <Modal.Header closeButton className="border-secondary">
          <Modal.Title>
            <FontAwesomeIcon icon={faPlus} className="me-2 text-primary" />
            Crear Nueva Review
          </Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ backgroundColor: '#1a1a1a' }}>
          <Form onSubmit={handleCreateReview}>
            {error && (
              <Alert 
                variant="danger"
                style={{
                  backgroundColor: 'rgba(220, 53, 69, 0.2)',
                  border: '1px solid #dc3545',
                  color: '#fff'
                }}
              >
                {error}
              </Alert>
            )}
            
            <Form.Group className="mb-3">
              <Form.Label className="text-light">Película</Form.Label>
              <div className="d-flex gap-2">
                <Form.Select
                  value={reviewData.movieId}
                  onChange={(e) => setReviewData({ ...reviewData, movieId: parseInt(e.target.value) })}
                  style={{ 
                    flex: 1,
                    backgroundColor: '#2d2d2d',
                    color: '#fff',
                    border: '1px solid #0d6efd'
                  }}
                >
                  <option value="">Selecciona una película...</option>
                  {movies.map((movie) => (
                    <option key={movie.id} value={movie.id}>
                      {movie.title} ({movie.year})
                    </option>
                  ))}
                </Form.Select>
                <Button 
                  variant="success" 
                  onClick={() => setShowMovieModal(true)}
                >
                  <FontAwesomeIcon icon={faFilm} /> Nueva Película
                </Button>
              </div>
              <Form.Text className="text-light opacity-75">
                ¿No encuentras la película? Haz clic en "Nueva Película" para agregarla.
              </Form.Text>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label className="text-light">Calificación</Form.Label>
              <Form.Select
                value={reviewData.rating}
                onChange={(e) => setReviewData({ ...reviewData, rating: parseInt(e.target.value) })}
                style={{
                  backgroundColor: '#2d2d2d',
                  color: '#fff',
                  border: '1px solid #0d6efd'
                }}
              >
                <option value={1}>★ 1 - Muy mala</option>
                <option value={2}>★★ 2 - Mala</option>
                <option value={3}>★★★ 3 - Regular</option>
                <option value={4}>★★★★ 4 - Buena</option>
                <option value={5}>★★★★★ 5 - Excelente</option>
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label className="text-light">Tu opinión</Form.Label>
              <Form.Control
                as="textarea"
                rows={5}
                value={reviewData.text}
                onChange={(e) => setReviewData({ ...reviewData, text: e.target.value })}
                placeholder="Escribe tu opinión sobre la película..."
                style={{
                  backgroundColor: '#2d2d2d',
                  color: '#fff',
                  border: '1px solid #0d6efd'
                }}
              />
            </Form.Group>

            <div className="d-flex justify-content-end gap-2">
              <Button 
                variant="secondary" 
                onClick={() => setShowReviewModal(false)}
                style={{ borderRadius: '20px' }}
              >
                Cancelar
              </Button>
              <Button 
                variant="primary" 
                type="submit" 
                disabled={submitting}
                style={{ borderRadius: '20px' }}
              >
                {submitting ? 'Guardando...' : 'Guardar Review'}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>

      {/* Modal para crear película */}
      <Modal 
        show={showMovieModal} 
        onHide={() => setShowMovieModal(false)}
        contentClassName="bg-dark text-light"
      >
        <Modal.Header closeButton className="border-secondary">
          <Modal.Title>
            <FontAwesomeIcon icon={faFilm} className="me-2 text-primary" />
            Agregar Nueva Película
          </Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ backgroundColor: '#1a1a1a' }}>
          <Form onSubmit={handleCreateMovie}>
            {error && (
              <Alert 
                variant="danger"
                style={{
                  backgroundColor: 'rgba(220, 53, 69, 0.2)',
                  border: '1px solid #dc3545',
                  color: '#fff'
                }}
              >
                {error}
              </Alert>
            )}
            
            <Form.Group className="mb-3">
              <Form.Label className="text-light">Título *</Form.Label>
              <Form.Control
                type="text"
                value={movieData.title}
                onChange={(e) => setMovieData({ ...movieData, title: e.target.value })}
                placeholder="Ej: The Matrix"
                style={{
                  backgroundColor: '#2d2d2d',
                  color: '#fff',
                  border: '1px solid #0d6efd'
                }}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label className="text-light">Año *</Form.Label>
              <Form.Control
                type="number"
                value={movieData.year}
                onChange={(e) => setMovieData({ ...movieData, year: parseInt(e.target.value) })}
                min={1900}
                max={new Date().getFullYear() + 5}
                style={{
                  backgroundColor: '#2d2d2d',
                  color: '#fff',
                  border: '1px solid #0d6efd'
                }}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label className="text-light">Imagen (opcional)</Form.Label>
              <Form.Control
                type="file"
                accept="image/*"
                onChange={(e) => setMovieImage(e.target.files[0])}
                style={{
                  backgroundColor: '#2d2d2d',
                  color: '#fff',
                  border: '1px solid #0d6efd'
                }}
              />
              <Form.Text className="text-light opacity-75">
                Puedes subir una imagen de portada para la película.
              </Form.Text>
            </Form.Group>

            <div className="d-flex justify-content-end gap-2">
              <Button 
                variant="secondary" 
                onClick={() => setShowMovieModal(false)}
                style={{ borderRadius: '20px' }}
              >
                Cancelar
              </Button>
              <Button 
                variant="success" 
                type="submit" 
                disabled={submitting}
                style={{ borderRadius: '20px' }}
              >
                {submitting ? 'Creando...' : 'Crear Película'}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </>
  );
};

export default MyReviews;
