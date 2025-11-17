import { Card, Badge } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faStar } from '@fortawesome/free-solid-svg-icons';

const MovieCard = ({ movie }) => {
  const navigate = useNavigate();
  
  const { 
    id, 
    title = 'Sin título', 
    year = 'N/A', 
    imageUrl,
    averageRating = 0,
    reviewCount = 0,
  } = movie || {};

  // Debug: Ver qué URL se está usando
  console.log('Movie:', movie);
  console.log('Image URL construida:', imageUrl ? `http://localhost:3000${imageUrl}` : 'Sin imagen');

  return (
    <Card 
      className="h-100 shadow-sm movie-card" 
      style={{ cursor: 'pointer', transition: 'transform 0.2s' }}
      onClick={() => navigate(`/movie/${id}`)}
      onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
      onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
    >
      {imageUrl ? (
        <Card.Img 
          variant="top" 
          src={`http://localhost:3000${imageUrl}`}
          alt={title}
          style={{ height: '300px', objectFit: 'cover' }}
          onError={(e) => {
            console.error('Error al cargar imagen:', e.target.src);
            e.target.src = 'https://via.placeholder.com/300x400?text=Sin+Imagen';
          }}
        />
      ) : (
        <div 
          style={{ 
            height: '300px', 
            backgroundColor: '#f0f0f0', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            color: '#999'
          }}
        >
          Sin imagen
        </div>
      )}
      <Card.Body className="d-flex flex-column">
        <Card.Title className="mb-2">{title}</Card.Title>
        <Card.Subtitle className="mb-3 text-muted">
          {year}
        </Card.Subtitle>
        
        <div className="mt-auto">
          <div className="d-flex justify-content-between align-items-center">
            <Badge bg="warning" text="dark">
              <FontAwesomeIcon icon={faStar} /> {Number(averageRating).toFixed(1)}
            </Badge>
            <small className="text-muted">
              {reviewCount} {reviewCount === 1 ? 'review' : 'reviews'}
            </small>
          </div>
        </div>
      </Card.Body>
    </Card>
  );
};

export default MovieCard;
