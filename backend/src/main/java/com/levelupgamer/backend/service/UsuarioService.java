package com.levelupgamer.backend.service;

import com.levelupgamer.backend.exception.RecursoNoEncontradoException;
import com.levelupgamer.backend.exception.ReglaNegocioException;
import com.levelupgamer.backend.model.Rol;
import com.levelupgamer.backend.model.Usuario;
import com.levelupgamer.backend.repository.UsuarioRepository;
import com.levelupgamer.backend.util.RunUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional(readOnly = true)
    public List<Usuario> listar() {
        return usuarioRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Usuario obtenerPorId(Long id) {
        return usuarioRepository.findById(id).orElseThrow(() -> new RecursoNoEncontradoException("Usuario no encontrado: "+id));
    }

    //Este es el registro publico donde todos deben ser creados como cliente
    @Transactional
    public Usuario registrar(Usuario usuario) {
        usuario.setTipoUsuario(Rol.Cliente);
        return crear(usuario);
    }

    @Transactional
    public Usuario crear(Usuario usuario) {
        normalizar(usuario);
        validarRun(usuario.getRun());

        if (usuario.getPassword() == null || usuario.getPassword().isBlank()) {
            throw new ReglaNegocioException("La contraseña es obligatoria");
        }
        if (usuarioRepository.existsByRun(usuario.getRun())) {
            throw new ReglaNegocioException("Ya existe un usuario con ese RUN");
        }
        if (usuarioRepository.existsByCorreo(usuario.getCorreo())) {
            throw new ReglaNegocioException("Ya existe un usuario con ese Correo");
        }
        usuario.setId(null);
        usuario.setPassword(passwordEncoder.encode(usuario.getPassword()));
        return usuarioRepository.save(usuario);
    }

    @Transactional
    public Usuario actualizar(Long id, Usuario datos) {
        Usuario existente = obtenerPorId(id);
        normalizar(datos);
        validarRun(datos.getRun());

        //Run y correo no deben estar en uso por otro usuario
        usuarioRepository.findByCorreo(datos.getCorreo()).filter(otro ->
                !otro.getId().equals(id)).ifPresent(otro ->
            {throw new ReglaNegocioException("Ya existe un usuario con ese Correo");
            });
        if (!existente.getRun().equals(datos.getRun()) && usuarioRepository.existsByRun(datos.getRun())) {
        throw new ReglaNegocioException("Ya existe un usuario con ese RUN");}

        existente.setRun(datos.getRun());
        existente.setNombre(datos.getNombre());
        existente.setApellidos(datos.getApellidos());
        existente.setCorreo(datos.getCorreo());
        existente.setFechaNacimiento(datos.getFechaNacimiento());
        existente.setTipoUsuario(datos.getTipoUsuario());
        existente.setRegion(datos.getRegion());
        existente.setComuna(datos.getComuna());
        existente.setDireccion(datos.getDireccion());

        if (datos.getPassword() != null && !datos.getPassword().isBlank()) {
            existente.setPassword(passwordEncoder.encode(datos.getPassword()));
        }
        return usuarioRepository.save(existente);
    }

    @Transactional
    public void eliminar(Long id) {
        usuarioRepository.delete(obtenerPorId(id));
    }

    //Se normalizar el run en mayusculas y el correo en minusculas
    private void normalizar(Usuario u) {
        u.setRun(u.getRun().trim().toUpperCase());
        u.setCorreo(u.getCorreo().trim().toLowerCase());
    }

    //Acá solo se valida el dv, el resto es validado en el dto
    private void validarRun(String run) {
        if(!RunUtil.esValido(run)){
            throw new ReglaNegocioException("El RUN no es valido (revise el dígito verificador)");
        }
    }

}
