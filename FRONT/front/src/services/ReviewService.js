import axios from 'axios';
import { getAccessToken } from '../utils/TokenUtilities';

// URL del backend
const API_URL = 'http://localhost:3000';

export const getReviewsByMovie = async (movieId) => {
    const response = await axios.get(`${API_URL}/reviews/movie/${movieId}`);
    return response.data;
}

export const getMyReviews = async () => {
    const token = getAccessToken();
    const response = await axios.get(`${API_URL}/reviews/my-reviews`, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
    return response.data;
}

export const createReview = async (reviewData) => {
    const token = getAccessToken();
    const response = await axios.post(`${API_URL}/reviews`, reviewData, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
    return response.data;
}

export const updateReview = async (id, reviewData) => {
    const token = getAccessToken();
    const response = await axios.patch(`${API_URL}/reviews/${id}`, reviewData, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
    return response.data;
}

export const deleteReview = async (id) => {
    const token = getAccessToken();
    const response = await axios.delete(`${API_URL}/reviews/${id}`, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
    return response.data;
}

