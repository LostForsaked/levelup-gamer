package com.levelupgamer.backend.controller;

import com.levelupgamer.backend.dto.UsuarioRequest;
import com.levelupgamer.backend.dto.UsuarioResponse;
import com.levelupgamer.backend.service.EmailService;
import com.levelupgamer.backend.service.UsuarioService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/usuarios")
@RequiredArgsConstructor
public class UsuarioController {

    private final UsuarioService usuarioService;
    private final EmailService emailService;

    //Registro desde la vista de los clientes
    @PostMapping("/registro")
    public ResponseEntity<UsuarioResponse> registrar(@Valid @RequestBody UsuarioRequest request) {
        var creado = usuarioService.registrar(request.toEntity());
        // Correo de bienvenida. Solo en el registro público; los usuarios que crea
        // el administrador desde el panel no reciben este correo.
        emailService.enviarBienvenida(creado);
        return ResponseEntity.status(HttpStatus.CREATED).body(UsuarioResponse.from(creado));
    }

    //Lista a los usuarios *Solo admin
    @GetMapping
    public List<UsuarioResponse> listar(){
        return usuarioService.listar().stream().map(UsuarioResponse::from).toList();
    }

    //Busca a un usuario por el id *Solo admin
    @GetMapping("/{id}")
    public UsuarioResponse obtener(@PathVariable Long id){
        return UsuarioResponse.from(usuarioService.obtenerPorId(id));
    }

    //Creacion de usuario *Solo admin
    @PostMapping
    public ResponseEntity<UsuarioResponse> crear(@Valid @RequestBody UsuarioRequest request){
        var creado = usuarioService.crear(request.toEntity());
        return ResponseEntity.status(HttpStatus.CREATED).body(UsuarioResponse.from(creado));
    }

    //Edita a un usuario y si la passoword está vacía en el formulario no se cambia *Solo admin
    @PutMapping("/{id}")
    public UsuarioResponse actualizar(@PathVariable Long id, @Valid @RequestBody UsuarioRequest request){
        return UsuarioResponse.from(usuarioService.actualizar(id,request.toEntity()));
    }

    //Elimina a un usuario *Solo admin
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id){
        usuarioService.eliminar(id);
        return ResponseEntity.noContent().build();
    }


}
