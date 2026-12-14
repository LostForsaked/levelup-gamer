package com.levelupgamer.backend.service;

import com.levelupgamer.backend.exception.RecursoNoEncontradoException;
import com.levelupgamer.backend.exception.ReglaNegocioException;
import com.levelupgamer.backend.model.Categoria;
import com.levelupgamer.backend.model.Producto;
import com.levelupgamer.backend.repository.ProductoRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProductoServiceTest {

    @Mock ProductoRepository productoRepository;
    @Mock CategoriaService categoriaService;
    @InjectMocks ProductoService productoService;

    private Producto producto(String codigo) {
        Producto p = new Producto();
        p.setCodigo(codigo);
        p.setNombre("The Legend of Zelda");
        p.setPrecio(BigDecimal.valueOf(54990));
        p.setStock(10);
        p.setCategoria(new Categoria(1L, "Videojuegos"));
        return p;
    }

    @Test
    void noPermiteUnCodigoRepetido() {
        when(productoRepository.existsByCodigo("VJ001")).thenReturn(true);

        assertThatThrownBy(() -> productoService.crear(producto("VJ001")))
                .isInstanceOf(ReglaNegocioException.class);
        verify(productoRepository, never()).save(any());
    }

    @Test
    void creaElProductoConLaCategoriaDeLaBaseDeDatos() {
        Categoria real = new Categoria(1L, "Videojuegos");
        when(categoriaService.obtenerPorId(1L)).thenReturn(real);
        when(productoRepository.save(any(Producto.class))).thenAnswer(i -> i.getArgument(0));

        Producto creado = productoService.crear(producto("VJ100"));

        assertThat(creado.getCategoria()).isSameAs(real);
        verify(productoRepository).save(creado);
    }

    @Test
    void fallaSiLaCategoriaNoExiste() {
        when(categoriaService.obtenerPorId(1L))
                .thenThrow(new RecursoNoEncontradoException("Categoría no encontrada: 1"));

        assertThatThrownBy(() -> productoService.crear(producto("VJ100")))
                .isInstanceOf(RecursoNoEncontradoException.class);
        verify(productoRepository, never()).save(any());
    }

    @Test
    void unProductoInexistenteLanzaNoEncontrado() {
        when(productoRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> productoService.obtenerPorId(99L))
                .isInstanceOf(RecursoNoEncontradoException.class);
    }
}