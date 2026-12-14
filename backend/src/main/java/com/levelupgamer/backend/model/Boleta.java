package com.levelupgamer.backend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "boleta")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Boleta {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Fecha y hora de la compra
    @Column(nullable = false)
    private LocalDateTime fecha = LocalDateTime.now();

    // Total de la compra
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal total;

    @Column(nullable = false,length = 20)
    private String estado = "PENDIENTE";

    @Column(length = 300)
    private String direccionEnvio;

    @Column(length = 100)
    private String nombreCliente;

    @Column(length = 100)
    private String correoCliente;

    @Column(length = 100, unique = true)
    private String tokenWebpay;

    @Column(length = 26)
    private String ordenCompra;

    @Column(length = 20)
    private String codigoAutorizacion;

    @ManyToOne
    @JoinColumn(name = "id_usuario")
    private Usuario usuario;

    @OneToMany(mappedBy = "boleta", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<DetalleBoleta> detalles = new ArrayList<>();
}
