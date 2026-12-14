package com.levelupgamer.backend.service;

import com.levelupgamer.backend.dto.BoletaRequest;
import com.levelupgamer.backend.dto.BoletaResponse;
import com.levelupgamer.backend.exception.RecursoNoEncontradoException;
import com.levelupgamer.backend.exception.ReglaNegocioException;
import com.levelupgamer.backend.model.Boleta;
import com.levelupgamer.backend.model.DetalleBoleta;
import com.levelupgamer.backend.model.Producto;
import com.levelupgamer.backend.repository.BoletaRepository;
import com.levelupgamer.backend.repository.ProductoRepository;
import com.levelupgamer.backend.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BoletaService {

    private final BoletaRepository boletaRepository;
    private final ProductoRepository productoRepository;
    private final UsuarioRepository usuarioRepository;

    //transactional para deshacer cambios si algo falla.
    @Transactional
    public BoletaResponse crear(BoletaRequest request, String correoAutenticado){
        Boleta boleta = new Boleta();
        boleta.setNombreCliente(request.nombreCliente().trim());
        boleta.setCorreoCliente(request.correoCliente().trim());
        boleta.setDireccionEnvio(request.direccionEnvio().trim());

        //si hay sesion la boleta se asocia al usuario
        if (correoAutenticado != null) {
            usuarioRepository.findByCorreo(correoAutenticado).ifPresent(boleta::setUsuario);
        }

        BigDecimal total = BigDecimal.ZERO;

        for (BoletaRequest.Item item : request.items()){
            Producto producto = productoRepository.findById(item.idProducto())
                    .orElseThrow(() -> new RecursoNoEncontradoException("Producto no encontrado" + item.idProducto()));


            //no vende mas de lo que hay en el inventario
            if (producto.getStock() < item.cantidad()) {
                throw new ReglaNegocioException("Stock insuficiente para \"" + producto.getNombre()
                    + "\" (disponible: " + producto.getStock() + ")");
            }
            producto.setStock(producto.getStock() - item.cantidad());
            productoRepository.save(producto);

            //El precio sale de la bd
            DetalleBoleta detalle = new DetalleBoleta();
            detalle.setBoleta(boleta);
            detalle.setProducto(producto);
            detalle.setCantidad(item.cantidad());
            detalle.setPrecioUnitario(producto.getPrecio());
            boleta.getDetalles().add(detalle);

            total  = total.add(producto.getPrecio().multiply(BigDecimal.valueOf(item.cantidad())));
        }

        //Total en pesos enteros
        boleta.setTotal(total.setScale(0, RoundingMode.HALF_UP));

        boleta.setEstado("PENDIENTE");

        return BoletaResponse.from(boletaRepository.save(boleta));
    }

    @Transactional(readOnly = true)
    public List<BoletaResponse> listar(){
        return boletaRepository.findAllByOrderByFechaDesc().stream().map(BoletaResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public BoletaResponse obtenerPorId(Long id) {
        return boletaRepository.findById(id)
                .map(BoletaResponse::from)
                .orElseThrow(() -> new RecursoNoEncontradoException("Boleta no encontrada: " + id));
    }

    // Flujo de pago con Webpay

    // Guarda el token y la orden de compra que entregó Transbank.
    @Transactional
    public void registrarToken(Long id, String token, String ordenCompra) {
        Boleta boleta = buscar(id);
        boleta.setTokenWebpay(token);
        boleta.setOrdenCompra(ordenCompra);
        boletaRepository.save(boleta);
    }

    // El banco aprobó el pago: la boleta queda PAGADA.
    @Transactional
    public BoletaResponse marcarPagada(Long id, String codigoAutorizacion) {
        Boleta boleta = buscar(id);
        boleta.setEstado("PAGADA");
        boleta.setCodigoAutorizacion(codigoAutorizacion);
        return BoletaResponse.from(boletaRepository.save(boleta));
    }

    // El pago falló, se canceló o venció: la boleta pasa a RECHAZADA o EXPIRADA
    // y se DEVUELVE el stock que se había reservado.
    // Solo actúa si sigue PENDIENTE, así llamarlo dos veces no devuelve el stock dos veces.
    @Transactional
    public BoletaResponse marcarFallida(Long id, String estadoFinal) {
        Boleta boleta = buscar(id);
        if (!"PENDIENTE".equals(boleta.getEstado())) {
            return BoletaResponse.from(boleta);
        }
        for (DetalleBoleta d : boleta.getDetalles()) {
            Producto p = d.getProducto();
            p.setStock(p.getStock() + d.getCantidad());
            productoRepository.save(p);
        }
        boleta.setEstado(estadoFinal);
        return BoletaResponse.from(boletaRepository.save(boleta));
    }

    // Busca una boleta por el token de Webpay (para el resumen de compra exitosa o fallida).
    @Transactional(readOnly = true)
    public BoletaResponse obtenerPorToken(String token) {
        return boletaRepository.findByTokenWebpay(token)
                .map(BoletaResponse::from)
                .orElseThrow(() -> new RecursoNoEncontradoException("Pago no encontrado"));
    }

    private Boleta buscar(Long id) {
        return boletaRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Boleta no encontrada: " + id));
    }
}
