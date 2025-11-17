import axios from 'axios';

// URL del backend
const API_URL = 'http://localhost:3000';

export const login = async (loginData) => {
    const response = await axios.post(`${API_URL}/auth/login`, {
        email: loginData.email,
        password: loginData.password
    });
    return {
        token: response.data.access_token,
        user: response.data.user
    };
}

export const register = async (registerData) => {
    const response = await axios.post(`${API_URL}/auth/register`, {
        email: registerData.email,
        password: registerData.password,
        fullName: registerData.fullName
    });
    return {
        token: response.data.access_token,
        user: response.data.user
    };
}

export const getMe = async (token) => {
    const response = await axios.get(`${API_URL}/auth/me`, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
    return response.data;
}

