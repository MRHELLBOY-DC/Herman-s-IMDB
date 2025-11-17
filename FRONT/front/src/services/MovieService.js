import axios from 'axios';
import { getAccessToken } from '../utils/TokenUtilities';

// URL del backend
const API_URL = 'http://localhost:3000';

export const getTop20Movies = async () => {
    const response = await axios.get(`${API_URL}/movies/top`);
    return response.data;
}

export const getMovieById = async (id) => {
    const response = await axios.get(`${API_URL}/movies/${id}`);
    return response.data;
}

export const getAllMovies = async () => {
    const response = await axios.get(`${API_URL}/movies`);
    return response.data;
}

export const createMovie = async (movieData) => {
    const token = getAccessToken();
    console.log('Creando película con datos:', movieData);
    const response = await axios.post(`${API_URL}/movies`, movieData, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
    console.log('Respuesta del backend:', response.data);
    return response.data;
}

export const uploadMovieImage = async (movieId, file) => {
    const token = getAccessToken();
    console.log('Subiendo imagen para película ID:', movieId);
    console.log('Archivo:', file);
    
    const formData = new FormData();
    formData.append('foto', file);
    
    console.log('URL de upload:', `${API_URL}/uploads/movie/${movieId}`);
    
    const response = await axios.post(`${API_URL}/uploads/movie/${movieId}`, formData, {
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
        }
    });
    console.log('Respuesta del upload:', response.data);
    return response.data;
}

