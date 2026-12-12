package com.levelupgamer.backend.service;

import com.levelupgamer.backend.dto.LoginRequest;
import com.levelupgamer.backend.dto.LoginResponse;
import com.levelupgamer.backend.dto.UsuarioResponse;
import com.levelupgamer.backend.exception.CredencialesInvalidasException;
import com.levelupgamer.backend.model.Usuario;
import com.levelupgamer.backend.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    @Transactional
    public LoginResponse login(LoginRequest request) {

        Usuario usuario = usuarioRepository.findByCorreo(request.correo().trim().toLowerCase())
                .filter(u -> passwordEncoder.matches(request.password(), u.getPassword()))
                .orElseThrow(CredencialesInvalidasException::new);
        String token = jwtService.generateToken(usuario);
        return new LoginResponse(token, "Bearer", UsuarioResponse.from(usuario));
    }
}
