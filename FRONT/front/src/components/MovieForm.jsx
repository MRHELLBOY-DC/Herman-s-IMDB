import { useState } from 'react';
import { Form, Button, Alert } from 'react-bootstrap';

const MovieForm = ({ onSubmit, initialData = null }) => {
  const [formData, setFormData] = useState({
    title: initialData?.title || '',
    director: initialData?.director || '',
    year: initialData?.year || '',
    genre: initialData?.genre || '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validaciones
    if (!formData.title || !formData.director || !formData.year || !formData.genre) {
      setError('Todos los campos son requeridos');
      return;
    }

    const yearNum = parseInt(formData.year);
    if (isNaN(yearNum) || yearNum < 1800 || yearNum > new Date().getFullYear() + 5) {
      setError('Por favor ingrese un año válido');
      return;
    }

    setLoading(true);
    try {
      await onSubmit({ ...formData, year: yearNum });
      // Limpiar formulario si es nuevo (no tiene initialData)
      if (!initialData) {
        setFormData({
          title: '',
          director: '',
          year: '',
          genre: '',
        });
      }
    } catch (err) {
      setError(err.message || 'Error al guardar la película');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form onSubmit={handleSubmit}>
      {error && <Alert variant="danger">{error}</Alert>}
      
      <Form.Group className="mb-3">
        <Form.Label>Título</Form.Label>
        <Form.Control
          type="text"
          name="title"
          value={formData.title}
          onChange={handleChange}
          placeholder="Ingrese el título de la película"
          required
        />
      </Form.Group>

      <Form.Group className="mb-3">
        <Form.Label>Director</Form.Label>
        <Form.Control
          type="text"
          name="director"
          value={formData.director}
          onChange={handleChange}
          placeholder="Ingrese el nombre del director"
          required
        />
      </Form.Group>

      <Form.Group className="mb-3">
        <Form.Label>Año</Form.Label>
        <Form.Control
          type="number"
          name="year"
          value={formData.year}
          onChange={handleChange}
          placeholder="Ingrese el año de la película"
          required
        />
      </Form.Group>

      <Form.Group className="mb-3">
        <Form.Label>Género</Form.Label>
        <Form.Control
          type="text"
          name="genre"
          value={formData.genre}
          onChange={handleChange}
          placeholder="Ingrese el género de la película"
          required
        />
      </Form.Group>

      <Button variant="primary" type="submit" disabled={loading}>
        {loading ? 'Guardando...' : initialData ? 'Actualizar Película' : 'Agregar Película'}
      </Button>
    </Form>
  );
};

export default MovieForm;
