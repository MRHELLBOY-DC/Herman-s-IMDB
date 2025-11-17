import { useState } from 'react';
import { Form, Button, Alert } from 'react-bootstrap';

const ReviewForm = ({ movieId, onSubmit, onSuccess }) => {
  const [formData, setFormData] = useState({
    rating: 5,
    text: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'rating' ? parseInt(value) : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.text.trim()) {
      setError('Por favor ingrese un comentario');
      return;
    }

    if (formData.rating < 1 || formData.rating > 5) {
      setError('La calificación debe estar entre 1 y 5');
      return;
    }

    setLoading(true);
    try {
      await onSubmit({
        movieId: parseInt(movieId),
        rating: formData.rating,
        text: formData.text.trim()
      });
      
      // Limpiar formulario
      setFormData({
        rating: 5,
        text: '',
      });
      
      // Callback de éxito si existe
      if (onSuccess) {
        onSuccess();
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Error al enviar la review');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form onSubmit={handleSubmit} className="mb-4">
      {error && <Alert variant="danger">{error}</Alert>}
      
      <Form.Group className="mb-3">
        <Form.Label>Calificación</Form.Label>
        <Form.Range
          name="rating"
          min="1"
          max="5"
          value={formData.rating}
          onChange={handleChange}
        />
        <div className="text-center mt-2">
          <span className="text-warning fs-4">
            {'★'.repeat(formData.rating)}{'☆'.repeat(5 - formData.rating)}
          </span>
          <div className="text-muted">{formData.rating}/5</div>
        </div>
      </Form.Group>

      <Form.Group className="mb-3">
        <Form.Label>Comentario</Form.Label>
        <Form.Control
          as="textarea"
          rows={4}
          name="text"
          value={formData.text}
          onChange={handleChange}
          placeholder="Escribe tu opinión sobre la película..."
          required
        />
      </Form.Group>

      <Button variant="primary" type="submit" disabled={loading} className="w-100">
        {loading ? 'Enviando...' : 'Publicar Review'}
      </Button>
    </Form>
  );
};

export default ReviewForm;
