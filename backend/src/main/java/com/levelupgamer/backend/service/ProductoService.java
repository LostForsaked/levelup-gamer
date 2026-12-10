package com.levelupgamer.backend.service;

import com.levelupgamer.backend.exception.RecursoNoEncontradoException;
import com.levelupgamer.backend.exception.ReglaNegocioException;
import com.levelupgamer.backend.model.Categoria;
import com.levelupgamer.backend.model.Producto;
import com.levelupgamer.backend.repository.CategoriaRepository;
import com.levelupgamer.backend.repository.ProductoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProductoService {

    private final ProductoRepository productoRepository;
    private final CategoriaService categoriaService;

    @Transactional(readOnly = true)
    public List<Producto> listar() {
        return productoRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Producto obtenerPorId(Long id){
        return productoRepository.findById(id).orElseThrow(() -> new RecursoNoEncontradoException("Producto no encontrado: " + id));
    }

    @Transactional(readOnly = true)
    public List<Producto> listarPorCategoria(Long idCategoria){
        return productoRepository.findByCategoriaId(idCategoria);
    }

    @Transactional(readOnly = true)
    public List<Producto> listarOfertas(){
        return productoRepository.findByEnOfertaTrue();
    }

    @Transactional(readOnly = true)
    public List<Producto> buscarPorNombre(String texto){
        return productoRepository.findByNombreContainingIgnoreCase(texto);
    }

    //productos criticos
    @Transactional(readOnly = true)
    public List<Producto> listarCriticos(){
        return productoRepository.findCriticos();
    }

    @Transactional
    public Producto crear(Producto producto){
        if(productoRepository.existsByCodigo(producto.getCodigo())){
            throw new ReglaNegocioException("Ya existe un producto con el codigo: " + producto.getCodigo());
        }
        Categoria categoria = categoriaService.obtenerPorId(producto.getCategoria().getId());
        producto.setId(null);
        producto.setCategoria(categoria);
        return productoRepository.save(producto);
    }

    @Transactional
    public Producto actualizar(Long id, Producto datos){
        Producto existente = obtenerPorId(id);

        if(!existente.getCodigo().equals(datos.getCodigo())
        && productoRepository.existsByCodigo(datos.getCodigo())){
            throw new ReglaNegocioException("Ya existe un producto con el codigo: " + datos.getId());
        }

        existente.setCodigo(datos.getCodigo());
        existente.setNombre(datos.getNombre());
        existente.setDescripcion(datos.getDescripcion());
        existente.setPrecio(datos.getPrecio());
        existente.setStock(datos.getStock());
        existente.setStockCritico(datos.getStockCritico());
        existente.setImagen(datos.getImagen());
        existente.setPlataforma(datos.getPlataforma());
        existente.setEnOferta(datos.getEnOferta());
        existente.setCategoria(existente.getCategoria());

        return productoRepository.save(existente);
    }

    @Transactional
    public void eliminar(Long id){
        productoRepository.delete(obtenerPorId(id));
    }
}
