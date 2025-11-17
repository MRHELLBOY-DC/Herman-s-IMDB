import { useNavigate } from "react-router-dom";
import { getAccessToken, removeAccessToken, saveAccessToken, saveUser, getUser, removeUser } from "../utils/TokenUtilities";
import { useEffect } from "react";
import { login, register } from "../services/AuthService";

const useAuthentication = (checkOnload = false) => {
    const navigate = useNavigate();
    const user = getUser();
    const userEmail = user?.email || "";
    
    // Debug: ver qué usuario tenemos
    console.log('Usuario actual en useAuthentication:', user);

    const validateLogin = () => {
        const token = getAccessToken();
        if (!token) {
            navigate("/login");
            return;
        }
    }

    const doLogin = async (loginData) => {
        try {
            const response = await login(loginData);
            console.log('Respuesta de login:', response);
            saveAccessToken(response.token);
            saveUser(response.user);
            console.log('Usuario guardado:', response.user);
            // Redirigir a Home después de login
            navigate("/");
        } catch (error) {
            console.error('Error al iniciar sesión:', error);
            throw error; // Propagar el error para que lo maneje el componente
        }
    }

    const doRegister = async (registerData) => {
        try {
            const response = await register(registerData);
            console.log('Respuesta de registro:', response);
            // No guardamos el token ni el usuario, solo retornamos la respuesta
            // El componente Register redirigirá al login
            return response;
        } catch (error) {
            console.error('Error al registrarse:', error);
            throw error; // Propagar el error para que lo maneje el componente
        }
    }

    const doLogout = () => {
        removeAccessToken();
        removeUser();
        navigate("/login");
    }

    const isAuthenticated = () => {
        return !!getAccessToken();
    }

    useEffect(() => {
        if (!checkOnload) {
            return;
        }
        validateLogin();
        // eslint-disable-next-line
    }, [navigate]);

    return { 
        doLogout, 
        doLogin, 
        doRegister,
        userEmail, 
        user,
        isAuthenticated,
        validateLogin 
    }
}

export default useAuthentication;

