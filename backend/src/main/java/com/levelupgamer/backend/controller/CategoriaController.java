package com.levelupgamer.backend.controller;

import com.levelupgamer.backend.model.Categoria;
import com.levelupgamer.backend.service.CategoriaService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

//Rest controller atiende peticiones http por si se me olvida
@RestController
@RequestMapping("/api/v1/categorias")
@RequiredArgsConstructor
public class CategoriaController {
    private final CategoriaService categoriaService;

    //Lista todas las categorias
    @GetMapping
    public List<Categoria> listar(){
        return categoriaService.listar();
    }

    //Muestra una categoria por id
    @GetMapping("/{id}")
    public Categoria obtener(@PathVariable Long id){
        return categoriaService.obtenerPorId(id);
    }

    //Crea una categoria desde el formulario del admin
    @PostMapping
    public ResponseEntity<Categoria> crear(@Valid @RequestBody Categoria categoria){
        return ResponseEntity.status(HttpStatus.CREATED).body(categoriaService.crear(categoria));
    }

    //actualiza y guarda los cambios al editar una categoria
    @PutMapping("/{id}")
    public Categoria actualizar(@PathVariable Long id, @Valid @RequestBody Categoria categoria){
        return categoriaService.actualizar(id, categoria);
    }

    //Este elimina una categoria
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id){
        categoriaService.eliminar(id);
        return ResponseEntity.noContent().build();
    }

}
