package com.levelupgamer.backend.config;

import com.levelupgamer.backend.model.Categoria;
import com.levelupgamer.backend.model.Producto;
import com.levelupgamer.backend.model.Rol;
import com.levelupgamer.backend.model.Usuario;
import com.levelupgamer.backend.repository.CategoriaRepository;
import com.levelupgamer.backend.repository.ProductoRepository;
import com.levelupgamer.backend.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

// CommandLineRunner: Spring ejecuta el metodo run() una vez, justo después de arrancar.
// Se puede desactivar con app.seed.enabled=false en application.properties.
@Slf4j
@Component
@RequiredArgsConstructor
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true", matchIfMissing = true)
public class DataInitializer implements CommandLineRunner {

    private final CategoriaRepository categoriaRepository;
    private final ProductoRepository productoRepository;
    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        cargarUsuarios();
        cargarCatalogo();
    }

    // Usuarios de demostración
    private void cargarUsuarios() {
        crearUsuarioSiNoExiste("111111111", "Admin", "Level Up", "admin@duoc.cl", "admin1234", Rol.Administrador);
        crearUsuarioSiNoExiste("222222222", "Vendedor", "Level Up", "vendedor@duoc.cl", "vend1234", Rol.Vendedor);
        crearUsuarioSiNoExiste("333333333", "Cliente", "Demo", "cliente@duoc.cl", "cli1234", Rol.Cliente);
    }

    private void crearUsuarioSiNoExiste(String run, String nombre, String apellidos,
                                        String correo, String password, Rol rol) {
        // Si ya existe (por correo o RUN) no se hace nada: así reiniciar no duplica.
        if (usuarioRepository.existsByCorreo(correo) || usuarioRepository.existsByRun(run)) {
            return;
        }
        Usuario u = new Usuario();
        u.setRun(run);
        u.setNombre(nombre);
        u.setApellidos(apellidos);
        u.setCorreo(correo);
        // La contraseña se guarda encriptada, igual que en el registro normal.
        u.setPassword(passwordEncoder.encode(password));
        u.setTipoUsuario(rol);
        u.setRegion("Región Metropolitana de Santiago");
        u.setComuna("Santiago");
        u.setDireccion("Av. Siempre Viva 123");
        usuarioRepository.save(u);
        log.info("Usuario inicial creado: {} ({})", correo, rol);
    }

    //Categorías y productos de ejemplo
    private void cargarCatalogo() {
        Categoria videojuegos = obtenerOCrearCategoria("Videojuegos");
        Categoria perifericos = obtenerOCrearCategoria("Periféricos");

        // producto(código, nombre, descripción, precio, stock, stock crítico, plataforma, oferta, categoría)
        // Algunos quedan con stock igual o bajo el crítico para probar la alerta, y otros en oferta.
        crearProductoSiNoExiste("VJ001", "The Legend of Zelda: Tears of the Kingdom",
                "Aventura de mundo abierto para Nintendo Switch", 54990, 12, 3, "Nintendo Switch", false, videojuegos);
        crearProductoSiNoExiste("VJ002", "God of War Ragnarök",
                "Acción y mitología nórdica para PlayStation 5", 49990, 8, 3, "PlayStation 5", true, videojuegos);
        crearProductoSiNoExiste("VJ003", "Forza Horizon 5",
                "Carreras de mundo abierto para Xbox", 39990, 10, 3, "Xbox", false, videojuegos);
        crearProductoSiNoExiste("VJ004", "Elden Ring",
                "RPG de acción de mundo abierto para PC", 34990, 15, 5, "PC", true, videojuegos);
        crearProductoSiNoExiste("VJ005", "Mario Kart 8 Deluxe",
                "Carreras multijugador para Nintendo Switch", 49990, 2, 3, "Nintendo Switch", false, videojuegos);
        crearProductoSiNoExiste("VJ006", "Hogwarts Legacy",
                "RPG de aventura en el mundo mágico para PlayStation 5", 44990, 9, 3, "PlayStation 5", false, videojuegos);
        crearProductoSiNoExiste("VJ007", "Minecraft",
                "Construcción y supervivencia en un mundo de bloques para PC", 24990, 20, 5, "PC", false, videojuegos);
        crearProductoSiNoExiste("VJ008", "Halo Infinite",
                "Disparos en primera persona para Xbox", 29990, 6, 2, "Xbox", true, videojuegos);

        crearProductoSiNoExiste("PE001", "Teclado mecánico RGB",
                "Teclado mecánico con iluminación RGB y switches rojos", 39990, 20, 5, "PC", false, perifericos);
        crearProductoSiNoExiste("PE002", "Mouse gamer 16000 DPI",
                "Mouse ergonómico con sensor óptico de alta precisión", 24990, 25, 5, "PC", true, perifericos);
        crearProductoSiNoExiste("PE003", "Audífonos gamer 7.1",
                "Audífonos con sonido envolvente 7.1 y micrófono", 49990, 14, 4, "Multiplataforma", false, perifericos);
        crearProductoSiNoExiste("PE004", "Monitor gamer 24\" 144Hz",
                "Monitor Full HD con tasa de refresco de 144Hz", 129990, 6, 2, "PC", false, perifericos);
        crearProductoSiNoExiste("PE005", "Control inalámbrico",
                "Control inalámbrico con vibración para consola", 59990, 10, 3, "PlayStation 5", false, perifericos);
        crearProductoSiNoExiste("PE006", "Mousepad XL",
                "Alfombrilla extendida antideslizante", 12990, 30, 8, "PC", false, perifericos);
        crearProductoSiNoExiste("PE007", "Silla gamer ergonómica",
                "Silla reclinable con soporte lumbar", 189990, 4, 2, "Multiplataforma", false, perifericos);
        crearProductoSiNoExiste("PE008", "Micrófono USB",
                "Micrófono de condensador para streaming", 44990, 3, 3, "Multiplataforma", false, perifericos);
    }

    // Busca la categoría por nombre y, si no existe, la crea.
    private Categoria obtenerOCrearCategoria(String nombre) {
        return categoriaRepository.findByNombre(nombre)
                .orElseGet(() -> categoriaRepository.save(new Categoria(null, nombre)));
    }

    private void crearProductoSiNoExiste(String codigo, String nombre, String descripcion,
                                         int precio, int stock, int stockCritico,
                                         String plataforma, boolean enOferta, Categoria categoria) {
        if (productoRepository.existsByCodigo(codigo)) {
            return;
        }
        Producto p = new Producto();
        p.setCodigo(codigo);
        p.setNombre(nombre);
        p.setDescripcion(descripcion);
        p.setPrecio(BigDecimal.valueOf(precio));
        p.setStock(stock);
        p.setStockCritico(stockCritico);
        // Ruta de la imagen dentro del frontend (carpeta public/img de React).
        // [FRONTEND] Guardar las imágenes como /img/vj001.jpg, /img/pe001.jpg, etc.
        p.setImagen("/img/" + codigo.toLowerCase() + ".jpg");
        p.setPlataforma(plataforma);
        p.setEnOferta(enOferta);
        p.setCategoria(categoria);
        productoRepository.save(p);
    }
}