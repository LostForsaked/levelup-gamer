package com.levelupgamer.backend.service;

import com.levelupgamer.backend.dto.ResumenResponse;
import com.levelupgamer.backend.repository.BoletaRepository;
import com.levelupgamer.backend.repository.DetalleBoletaRepository;
import com.levelupgamer.backend.repository.ProductoRepository;
import com.levelupgamer.backend.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ReporteService {

    private final ProductoRepository productoRepository;
    private final UsuarioRepository usuarioRepository;
    private final BoletaRepository boletaRepository;
    private final DetalleBoletaRepository detalleBoletaRepository;

    @Transactional(readOnly = true)
    public ResumenResponse resumen() {
        BigDecimal ventas = boletaRepository.sumarVentasPagadas();

        // Las 5 filas con más unidades vendidas; cada fila es [nombre, unidades].
        List<ResumenResponse.ProductoVendido> masVendidos =
                detalleBoletaRepository.topProductos(PageRequest.of(0, 5)).stream()
                        .map(fila -> new ResumenResponse.ProductoVendido(
                                (String) fila[0], ((Number) fila[1]).longValue()))
                        .toList();

        return new ResumenResponse(
                productoRepository.count(),
                productoRepository.findCriticos().size(),
                usuarioRepository.count(),
                boletaRepository.count(),
                // Si aún no hay ventas pagadas, la suma es null y se informa 0.
                ventas != null ? ventas : BigDecimal.ZERO,
                masVendidos);
    }
}