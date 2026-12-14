package com.levelupgamer.backend.service;

import com.levelupgamer.backend.dto.BoletaRequest;
import com.levelupgamer.backend.dto.BoletaResponse;
import com.levelupgamer.backend.exception.ReglaNegocioException;
import com.levelupgamer.backend.model.Boleta;
import com.levelupgamer.backend.model.DetalleBoleta;
import com.levelupgamer.backend.model.Producto;
import com.levelupgamer.backend.repository.BoletaRepository;
import com.levelupgamer.backend.repository.ProductoRepository;
import com.levelupgamer.backend.repository.UsuarioRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class BoletaServiceTest {

    @Mock BoletaRepository boletaRepository;
    @Mock ProductoRepository productoRepository;
    @Mock UsuarioRepository usuarioRepository;
    @InjectMocks BoletaService boletaService;

    private Producto producto(int precio, int stock) {
        Producto p = new Producto();
        p.setId(1L);
        p.setNombre("Mouse gamer");
        p.setPrecio(BigDecimal.valueOf(precio));
        p.setStock(stock);
        return p;
    }

    private BoletaRequest pedido(int cantidad) {
        return new BoletaRequest("Ana Pérez", "ana@gmail.com", "Calle Falsa 123",
                List.of(new BoletaRequest.Item(1L, cantidad)));
    }

    @Test
    void creaUnaBoletaPendienteDescuentaStockYCalculaElTotal() {
        Producto p = producto(10000, 5);
        when(productoRepository.findById(1L)).thenReturn(Optional.of(p));
        when(boletaRepository.save(any(Boleta.class))).thenAnswer(i -> i.getArgument(0));

        BoletaResponse r = boletaService.crear(pedido(2), null);

        assertThat(r.estado()).isEqualTo("PENDIENTE");
        assertThat(r.total()).isEqualByComparingTo("20000");
        assertThat(p.getStock()).isEqualTo(3);                              // 5 - 2
        assertThat(r.neto().add(r.iva())).isEqualByComparingTo(r.total()); // neto + IVA = total
    }

    @Test
    void rechazaLaCompraSiNoHayStockSuficiente() {
        Producto p = producto(10000, 1);
        when(productoRepository.findById(1L)).thenReturn(Optional.of(p));

        assertThatThrownBy(() -> boletaService.crear(pedido(2), null))
                .isInstanceOf(ReglaNegocioException.class)
                .hasMessageContaining("Stock insuficiente");

        assertThat(p.getStock()).isEqualTo(1);                // el stock no se tocó
        verify(boletaRepository, never()).save(any());        // y no se guardó ninguna boleta
    }

    @Test
    void unPagoFallidoDevuelveElStockUnaSolaVez() {
        Producto p = producto(10000, 3);
        Boleta boleta = new Boleta();
        boleta.setTotal(BigDecimal.valueOf(20000));
        boleta.setEstado("PENDIENTE");
        DetalleBoleta detalle = new DetalleBoleta();
        detalle.setBoleta(boleta);
        detalle.setProducto(p);
        detalle.setCantidad(2);
        detalle.setPrecioUnitario(p.getPrecio());
        boleta.getDetalles().add(detalle);

        when(boletaRepository.findById(10L)).thenReturn(Optional.of(boleta));
        when(boletaRepository.save(any(Boleta.class))).thenAnswer(i -> i.getArgument(0));

        boletaService.marcarFallida(10L, "RECHAZADA");
        assertThat(p.getStock()).isEqualTo(5);                    // 3 + 2 devueltos
        assertThat(boleta.getEstado()).isEqualTo("RECHAZADA");

        // Llamarlo otra vez (por ejemplo, al recargar la página) no devuelve el stock de nuevo.
        boletaService.marcarFallida(10L, "RECHAZADA");
        assertThat(p.getStock()).isEqualTo(5);
        verify(productoRepository, times(1)).save(p);
    }

    @Test
    void marcarPagadaGuardaElCodigoDeAutorizacion() {
        Boleta boleta = new Boleta();
        boleta.setTotal(BigDecimal.valueOf(11900));
        when(boletaRepository.findById(5L)).thenReturn(Optional.of(boleta));
        when(boletaRepository.save(any(Boleta.class))).thenAnswer(i -> i.getArgument(0));

        boletaService.marcarPagada(5L, "1213");

        assertThat(boleta.getEstado()).isEqualTo("PAGADA");
        assertThat(boleta.getCodigoAutorizacion()).isEqualTo("1213");
    }

    @Test
    void desglosaElIvaDelDiecinueveDeUnTotalConIvaIncluido() {
        Boleta boleta = new Boleta();
        boleta.setTotal(BigDecimal.valueOf(11900));

        BoletaResponse r = BoletaResponse.from(boleta);

        assertThat(r.neto()).isEqualByComparingTo("10000");
        assertThat(r.iva()).isEqualByComparingTo("1900");
    }
}