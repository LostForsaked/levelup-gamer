import { Navigate, Outlet} from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

//sin sesion manda al login. Con sesion pero sin el rol necesario al inicio
export default function ProtectedRoute({roles}) {
    const {usuario, rol} = useAuth();
    if (!usuario) return <Navigate to="/login" replace />;
    if (roles && !roles.includes(rol)) return <Navigate to= "/" replace />;
    return <Outlet/>;
}