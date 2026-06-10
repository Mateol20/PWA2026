import { createContext, useContext, useState, useEffect, useMemo } from "react";

const ContextoFavoritos = createContext();

const API_URL = "https://69e65c86ce4e908a155f6c79.mockapi.io/api/v1/peliculas";
const SERVER_URL = "http://localhost:3000/api/peliculas"

export const useFavoritos = () => {
  const contexto = useContext(ContextoFavoritos);
  if (!contexto) {
    throw new Error("useFavoritos debe usarse dentro de ProveedorFavoritos");
  }
  return contexto;
};

export const ProveedorFavoritos = ({ children }) => {
  const [favoritos, setFavoritos] = useState([]);

  useEffect(() => {
    const cargarFavoritos = async () => {
      try {
        const respuesta = await fetch(`${SERVER_URL}/favoritas`);
        if (respuesta.ok) {
          const resultado = await respuesta.json();
          setFavoritos(resultado.data || []); 
        }
      } catch (error) {
        console.error("Error cargando favoritos de la BD:", error);
      }
    };
    cargarFavoritos();
  }, []);

  const valor = useMemo(() => {

    const esFavorito = (id) => favoritos.some((p) => p.Id === id);

    const alternarFavorito = async (pelicula) => {
      console.log("pelicula recibida:", pelicula)
      const yaExiste = esFavorito(pelicula.Id);
      const nuevoEstado = !yaExiste;


      setFavoritos((prev) =>
        yaExiste ? prev.filter((p) => p.Id !== pelicula.Id) : [...prev, pelicula]
      );

      try {
        const respuesta = await fetch(`${SERVER_URL}/${pelicula.Id}/favorito`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ favorito: nuevoEstado })
        });

        if (!respuesta.ok) throw new Error("Error en servidor");
      } catch (error) {
        console.error("No se pudo guardar el favorito:", error);
        // Si el servidor falla, revertimos el cambio visual
        setFavoritos((prev) =>
          nuevoEstado ? prev.filter((p) => p.Id !== pelicula.Id) : [...prev, pelicula]
        );
      }
    };

    return { favoritos, alternarFavorito, esFavorito };
  }, [favoritos]);

  return (
    <ContextoFavoritos.Provider value={valor}>
      {children}
    </ContextoFavoritos.Provider>
  );
};