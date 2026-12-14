import { createContext, useContext, useState } from "react";
import api from "../api/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }){
    //Al abrir la pagina se recupera la sesion de existir una
    const [usuario, setUsuario] = useState(() => {
        const guardado = localStorage.getItem('usuario');
        return guardado ? JSON.parse(guardado) : null;
    });

    const guardarSesion = (datos) => {
        localStorage.setItem('token', datos.token);
        localStorage.setItem('usuario', JSON.stringify(datos.usuario));
        setUsuario(datos.usuario);
    };

    //POST /auth/login -> token, tipo, usuario
    const login = async (correo, password) => {
        const { data } = await api.post('/auth/login', {correo, password });
        guardarSesion(data);
        return data.usuario;
    };

    //POST /auth/google -> misma respuesta que el login normal
    const loginConGoogle = async (idToken) => {
        const { data } = await api.post('/auth/google', { idToken });
        guardarSesion(data);
        return data.usuario;
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');
        setUsuario(null);
    };

    //el backend devuelve el rol y se pasa a mayuscula para comparar siempre igual
    const rol = usuario?.tipoUsuario?.toUpperCase() ?? null;
    const esPersonal = rol === 'ADMINISTRADOR' || rol === 'VENDEDOR';

    return (
        <AuthContext.Provider value={{ usuario, rol, esPersonal, login, loginConGoogle, logout}}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);