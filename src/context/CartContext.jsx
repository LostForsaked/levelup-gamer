import { createContext, useContext, useEffect, useState } from 'react';

const CartContext = createContext(null);
const CLAVE = 'carrito';


export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(CLAVE)) ?? [];
    } catch {
      return [];
    }
  });

  // Cada vez que cambia el carrito, se guarda.
  useEffect(() => {
    localStorage.setItem(CLAVE, JSON.stringify(items));
  }, [items]);

  const agregar = (producto, cantidad = 1) => {
    setItems((actual) => {
      const existente = actual.find((i) => i.id === producto.id);
      const nueva = Math.min((existente?.cantidad ?? 0) + cantidad, producto.stock);
      if (nueva <= 0) return actual; // sin stock: no se añade
      if (existente) {
        return actual.map((i) =>
          i.id === producto.id ? { ...i, cantidad: nueva, stock: producto.stock } : i
        );
      }
      return [
        ...actual,
        {
          id: producto.id,
          nombre: producto.nombre,
          precio: producto.precio,
          imagen: producto.imagen,
          stock: producto.stock,
          cantidad: nueva,
        },
      ];
    });
  };

  const cambiarCantidad = (id, cantidad) =>
    setItems((actual) =>
      actual.map((i) =>
        i.id === id ? { ...i, cantidad: Math.max(1, Math.min(cantidad, i.stock)) } : i
      )
    );

  const quitar = (id) => setItems((actual) => actual.filter((i) => i.id !== id));
  const vaciar = () => setItems([]);

  const total = items.reduce((suma, i) => suma + i.precio * i.cantidad, 0);
  const cantidadTotal = items.reduce((suma, i) => suma + i.cantidad, 0);

  return (
    <CartContext.Provider
      value={{ items, agregar, cambiarCantidad, quitar, vaciar, total, cantidadTotal }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);