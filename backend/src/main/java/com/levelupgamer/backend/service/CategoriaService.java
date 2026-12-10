package com.levelupgamer.backend.service;

import com.levelupgamer.backend.exception.RecursoNoEncontradoException;
import com.levelupgamer.backend.exception.ReglaNegocioException;
import com.levelupgamer.backend.model.Categoria;
import com.levelupgamer.backend.repository.CategoriaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CategoriaService {

    private final CategoriaRepository categoriaRepository;

    @Transactional(readOnly = true)
    public List<Categoria> listar(){
        return  categoriaRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Categoria obtenerPorId(Long id){
        return  categoriaRepository.findById(id).orElseThrow(() -> new RecursoNoEncontradoException("Categoria no encontrada: " + id));
    }

    //Transactional para que se deshagan los cambios en la bd en caso de error
    @Transactional
    public Categoria crear(Categoria categoria){
        if (categoriaRepository.existsByNombre(categoria.getNombre())){
            throw new ReglaNegocioException("Ya existe una categoria con este nombre");
        }
        categoria.setId(null);
        return categoriaRepository.save(categoria);
    }

    @Transactional
    public Categoria actualizar(Long id, Categoria datos){
        Categoria existente = obtenerPorId(id);
        existente.setNombre(datos.getNombre());
        return categoriaRepository.save(existente);
    }

    @Transactional
    public void eliminar(Long id){
        Categoria existente = obtenerPorId(id);
        categoriaRepository.delete(existente);
    }
}
