package com.levelupgamer.backend.controller;

import com.levelupgamer.backend.dto.ProductoRequest;
import com.levelupgamer.backend.dto.ProductoResponse;
import com.levelupgamer.backend.service.ProductoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/productos")
@RequiredArgsConstructor
public class ProductoController {

    private final ProductoService productoService;

    //Lista todos los productos o los busca por nombre
    @GetMapping
    public List<ProductoResponse> listar(@RequestParam(required = false) String q){
        var productos = (q == null || q.isBlank())
                ? productoService.listar()
                : productoService.buscarPorNombre(q);
        return productos.stream().map(ProductoResponse::from).toList();
    }

    //Esto dirige al detalle del producto
    @GetMapping("/{id}")
    public ProductoResponse obtener(@PathVariable Long id){
        return ProductoResponse.from(productoService.obtenerPorId(id));
    }

    //Muestra los productos de una categoria
    @GetMapping("/categoria/{idCategoria}")
    public List<ProductoResponse> obtenerPorCategoria(@PathVariable Long idCategoria){
        return productoService.listarPorCategoria(idCategoria).stream().map(ProductoResponse::from).toList();
    }

    //Lista los productos en oferta
    @GetMapping("/ofertas")
    public List<ProductoResponse> ofertas(){
        return productoService.listarOfertas().stream().map(ProductoResponse::from).toList();
    }

    //Lista los productos con stock critico
    @GetMapping("/criticos")
    public List<ProductoResponse> criticos(){
        return productoService.listarCriticos().stream().map(ProductoResponse::from).toList();
    }

    //Crear productos con el formato de ProductoRequest
    @PostMapping
    public ResponseEntity<ProductoResponse> crear (@Valid @RequestBody ProductoRequest request){
        var creado = productoService.crear(request.toEntity());
        return ResponseEntity.status(HttpStatus.CREATED).body(ProductoResponse.from(creado));
    }

    //edita un producto con el mismo json que al crear
    @PutMapping("/{id}")
    public ProductoResponse actualizar(@PathVariable Long id, @Valid @RequestBody ProductoRequest request){
        return ProductoResponse.from(productoService.actualizar(id,request.toEntity()));
    }

    //Elimina un producto por el id
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id){
        productoService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}
