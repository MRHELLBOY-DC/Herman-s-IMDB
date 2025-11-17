import { useState } from 'react';
import { Card, Badge, Button, Modal, Form } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEdit, faTrash, faStar, faUser } from '@fortawesome/free-solid-svg-icons';
import useAuthentication from '../hooks/useAuthentication';
import { updateReview } from '../services/ReviewService';

const ReviewCard = ({ review, onDelete, onUpdate, showMovieInfo = false }) => {
  const { user } = useAuthentication();
  const [showEditModal, setShowEditModal] = useState(false);
  const [editData, setEditData] = useState({
    rating: review.rating,
    text: review.text || review.comment || ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const formatDate = (dateString) => {
    if (!dateString) return 'Fecha desconocida';
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('es-ES', options);
  };

  const renderStars = (rating) => {
    return Array(5).fill(0).map((_, index) => (
      <FontAwesomeIcon 
        key={index}
        icon={faStar} 
        className={index < rating ? 'text-warning' : 'text-muted'}
      />
    ));
  };

  // Verificar si el usuario actual es el dueño de la review
  const canModify = user && (user.id === review.user?.id || user.id === review.userId);

  const handleEdit = async (e) => {
    e.preventDefault();
    setError('');

    if (!editData.text.trim()) {
      setError('El comentario no puede estar vacío');
      return;
    }

    setLoading(true);
    try {
      await updateReview(review.id, editData);
      setShowEditModal(false);
      if (onUpdate) {
        onUpdate();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error al actualizar la review');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Card className="mb-3 shadow-sm">
        <Card.Body>
          <div className="d-flex justify-content-between align-items-start mb-2">
            <div className="d-flex align-items-start gap-2">
              {/* Avatar del usuario */}
              <div 
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  backgroundColor: '#e9ecef',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
              >
                {review.user?.imageUrl ? (
                  <img 
                    src={`http://localhost:3000${review.user.imageUrl}`} 
                    alt={review.user?.fullName || 'Usuario'}
                    style={{
                      width: '100%',
                      height: '100%',
                      borderRadius: '50%',
                      objectFit: 'cover'
                    }}
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.parentElement.innerHTML = '<i class="fas fa-user"></i>';
                    }}
                  />
                ) : (
                  <FontAwesomeIcon icon={faUser} className="text-secondary" />
                )}
              </div>
              
              {/* Información del usuario */}
              <div>
                <Card.Title className="h6 mb-1">
                  {review.user?.fullName || review.user?.email || user?.fullName || user?.email || 'Usuario'}
                </Card.Title>
                {review.movie?.title && (
                  <small className="text-primary d-block mb-1">
                    <strong>Película:</strong> {review.movie.title}
                  </small>
                )}
                <small className="text-muted">
                  {formatDate(review.createdAt)}
                </small>
              </div>
            </div>
            <div className="text-end">
              <div className="mb-1">
                {renderStars(review.rating)}
              </div>
              <Badge bg="primary" className="fs-6">
                {review.rating}/5
              </Badge>
            </div>
          </div>
          <Card.Text className="mt-3">
            {review.text || review.comment}
          </Card.Text>
          {canModify && (
            <div className="mt-3 d-flex gap-2">
              <Button 
                variant="outline-primary" 
                size="sm" 
                onClick={() => setShowEditModal(true)}
              >
                <FontAwesomeIcon icon={faEdit} /> Editar
              </Button>
              {onDelete && (
                <Button 
                  variant="outline-danger" 
                  size="sm" 
                  onClick={() => onDelete(review.id)}
                >
                  <FontAwesomeIcon icon={faTrash} /> Eliminar
                </Button>
              )}
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Modal de edición */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Editar Review</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleEdit}>
            {error && <div className="alert alert-danger">{error}</div>}
            
            <Form.Group className="mb-3">
              <Form.Label>Calificación</Form.Label>
              <Form.Select
                value={editData.rating}
                onChange={(e) => setEditData({ ...editData, rating: parseInt(e.target.value) })}
              >
                <option value={1}>1 - Muy mala</option>
                <option value={2}>2 - Mala</option>
                <option value={3}>3 - Regular</option>
                <option value={4}>4 - Buena</option>
                <option value={5}>5 - Excelente</option>
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Comentario</Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                value={editData.text}
                onChange={(e) => setEditData({ ...editData, text: e.target.value })}
                placeholder="Escribe tu opinión sobre la película..."
              />
            </Form.Group>

            <div className="d-flex justify-content-end gap-2">
              <Button variant="secondary" onClick={() => setShowEditModal(false)}>
                Cancelar
              </Button>
              <Button variant="primary" type="submit" disabled={loading}>
                {loading ? 'Guardando...' : 'Guardar Cambios'}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </>
  );
};

export default ReviewCard;
