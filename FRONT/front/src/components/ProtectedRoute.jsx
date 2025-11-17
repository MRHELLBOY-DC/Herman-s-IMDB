import { Navigate } from 'react-router-dom';
import { getAccessToken } from '../utils/TokenUtilities';

const ProtectedRoute = ({ children }) => {
    const token = getAccessToken();
    
    if (!token) {
        // Si no hay token, redirigir a login
        return <Navigate to="/login" replace />;
    }
    
    // Si hay token, mostrar la página
    return children;
};

export default ProtectedRoute;
