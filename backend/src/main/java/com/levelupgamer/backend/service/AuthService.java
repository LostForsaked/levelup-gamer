package com.levelupgamer.backend.service;

import com.levelupgamer.backend.dto.LoginRequest;
import com.levelupgamer.backend.dto.LoginResponse;
import com.levelupgamer.backend.dto.UsuarioResponse;
import com.levelupgamer.backend.exception.CredencialesInvalidasException;
import com.levelupgamer.backend.exception.ReglaNegocioException;
import com.levelupgamer.backend.model.Rol;
import com.levelupgamer.backend.model.Usuario;
import com.levelupgamer.backend.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
public class AuthService {

    // Mismos dominios permitidos que en el login y el registro.
    private static final Pattern CORREO_PERMITIDO =
            Pattern.compile("^[\\w.+-]+@(duoc\\.cl|profesor\\.duoc\\.cl|gmail\\.com)$");

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final GoogleTokenService googleTokenService;
    private final EmailService emailService;

    @Transactional(readOnly = true)
    public LoginResponse login(LoginRequest request) {
        // Se busca por correo y se compara la contraseña con el hash BCrypt.
        // Si falla cualquiera de las dos cosas, se lanza el MISMO error,
        // para no revelar si el correo existe o no.
        Usuario usuario = usuarioRepository.findByCorreo(request.correo().trim().toLowerCase())
                .filter(u -> passwordEncoder.matches(request.password(), u.getPassword()))
                .orElseThrow(CredencialesInvalidasException::new);

        String token = jwtService.generarToken(usuario);
        return new LoginResponse(token, "Bearer", UsuarioResponse.from(usuario));
    }

    // Inicio de sesión con Google. No lleva @Transactional a propósito: el usuario nuevo se
    // guarda (y se confirma) antes de enviar el correo de bienvenida.
    public LoginResponse loginConGoogle(String idToken) {
        // 1) Google verifica el token; si es falso o venció, lanza 401.
        GoogleTokenService.GoogleUsuario google = googleTokenService.verificar(idToken);
        String correo = google.correo().trim().toLowerCase();

        // 2) Mismas reglas de correo que el resto del sistema.
        if (!CORREO_PERMITIDO.matcher(correo).matches()) {
            throw new ReglaNegocioException("Solo correos @duoc.cl, @profesor.duoc.cl o @gmail.com");
        }

        // 3) Si ya existe la cuenta, se usa; si no, se crea como CLIENTE.
        Usuario usuario = usuarioRepository.findByCorreo(correo).orElse(null);
        boolean esNuevo = (usuario == null);

        if (esNuevo) {
            usuario = crearUsuarioGoogle(google, correo);
            // Correo de bienvenida, igual que en el registro normal.
            emailService.enviarBienvenida(usuario);
        } else if (usuario.getTipoUsuario() != Rol.Cliente) {
            // Las cuentas de personal solo entran con contraseña.
            throw new ReglaNegocioException(
                    "Las cuentas de personal deben iniciar sesión con correo y contraseña");
        }

        String token = jwtService.generarToken(usuario);
        return new LoginResponse(token, "Bearer", UsuarioResponse.from(usuario));
    }

    private Usuario crearUsuarioGoogle(GoogleTokenService.GoogleUsuario google, String correo) {
        Usuario u = new Usuario();
        // Se recorta para respetar los largos máximos de la tabla (50 y 100).
        u.setNombre(recortar(google.nombre(), 50));
        u.setApellidos(recortar(google.apellidos(), 100));
        u.setCorreo(correo);
        // Contraseña aleatoria que nadie conoce: esta cuenta solo entra por Google.
        u.setPassword(passwordEncoder.encode(UUID.randomUUID().toString()));
        u.setTipoUsuario(Rol.Cliente);
        u.setProveedor("GOOGLE");
        return usuarioRepository.save(u);
    }

    private String recortar(String texto, int max) {
        return texto.length() > max ? texto.substring(0, max) : texto;
    }
}