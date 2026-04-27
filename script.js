// Referencias a elementos del DOM donde se pinta la info y el boton de accion.
const tarjeta = document.getElementById("card");
const botonAleatorio = document.getElementById("randomBtn");

// Colores por tipo de Pokemon para pintar las etiquetas visuales.
const coloresPorTipo = {
  normal: "#9ca3af",
  fire: "#f97316",
  water: "#3b82f6",
  electric: "#eab308",
  grass: "#22c55e",
  ice: "#67e8f9",
  fighting: "#b91c1c",
  poison: "#a855f7",
  ground: "#b45309",
  flying: "#60a5fa",
  psychic: "#ec4899",
  bug: "#65a30d",
  rock: "#78716c",
  ghost: "#6366f1",
  dragon: "#4f46e5",
  dark: "#374151",
  steel: "#64748b",
  fairy: "#fb7185"
};

// Devuelve un entero aleatorio entre 1 y max (incluidos).
function idAleatorio(max) {
  return Math.floor(Math.random() * max) + 1;
}

// Convierte "pikachu" en "Pikachu".
function capitalizar(texto) {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

// Traduce nombres de stats de la API a etiquetas mas legibles en espanol.
function etiquetaEstadistica(nombreEstadistica) {
  const mapa = {
    hp: "HP",
    attack: "Ataque",
    defense: "Defensa",
    "special-attack": "Atq. Esp",
    "special-defense": "Def. Esp",
    speed: "Velocidad"
  };
  return mapa[nombreEstadistica] || nombreEstadistica;
}

// Muestra estado de carga mientras se consulta la API.
function mostrarCarga() {
  tarjeta.className = "card loading";
  tarjeta.setAttribute("aria-busy", "true");
  tarjeta.innerHTML = '<p class="loading-text">Invocando Pokemon...</p>';
}

// Renderiza toda la tarjeta del Pokemon con tipos, datos base y barras de stats.
function renderizarPokemon(pokemon) {
  // Genera chips HTML para cada tipo del Pokemon (fuego, agua, etc.).
  const tiposHtml = pokemon.types
    .map((t) => {
      const tipo = t. type.name;
      const color = coloresPorTipo[tipo] || "#64748b";
      return `<span class="chip" style="background:${color}">${tipo}</span>`;
    })
    .join("");

  // Genera las barras de estadisticas y escala visualmente cada valor a porcentaje.
  const estadisticasHtml = pokemon.stats
    .map((s) => {
      const valor = s.base_stat;
      const ancho = Math.min(100, Math.round((valor / 180) * 100));
      return `
        <div class="stat">
          <label>${etiquetaEstadistica(s.stat.name)}</label>
          <div class="bar"><div class="fill" style="width:${ancho}%"></div></div>
          <span>${valor}</span>
        </div>
      `;
    })
    .join("");

  // Usa artwork oficial si existe; si no, recurre al sprite basico.
  const ilustracion =
    pokemon.sprites.other["official-artwork"].front_default ||
    pokemon.sprites.front_default;

  tarjeta.className = "card";
  tarjeta.setAttribute("aria-busy", "false");
  tarjeta.innerHTML = `
    <p class="poke-id">#${pokemon.id.toString().padStart(4, "0")}</p>
    <h2 class="poke-name">${capitalizar(pokemon.name)}</h2>

    <div class="poke-top">
      <div class="poke-image-wrap">
        <img class="poke-image" src="${ilustracion}" alt="${pokemon.name}" />
      </div>
      <div>
        <div class="meta">${tiposHtml}</div>
        <p><strong>Altura:</strong> ${(pokemon.height / 10).toFixed(1)} m</p>
        <p><strong>Peso:</strong> ${(pokemon.weight / 10).toFixed(1)} kg</p>
      </div>
    </div>

    <div class="stat-list">${estadisticasHtml}</div>
  `;
}

// Mensaje simple de error cuando falla la peticion.
function renderizarError() {
  tarjeta.className = "card";
  tarjeta.setAttribute("aria-busy", "false");
  tarjeta.innerHTML = '<p class="error">No se pudo cargar el Pokemon. Intenta de nuevo.</p>';
}

// Flujo principal: pide un Pokemon aleatorio a la API y pinta resultado o error.
async function obtenerPokemonAleatorio() {
  mostrarCarga();

  try {
    // 1025 es el total aproximado de Pokemon disponibles en esta generacion de la API.
    const id = idAleatorio(1025);
    const respuesta = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);

    if (!respuesta.ok) {
      throw new Error("Request failed");
    }

    const datos = await respuesta.json();
    renderizarPokemon(datos);
  } catch (error) {
    renderizarError();
    console.error(error);
  }
}

// Click en el boton => cargar otro Pokemon.
botonAleatorio.addEventListener("click", obtenerPokemonAleatorio);

// Primera carga automatica al abrir la pagina.
obtenerPokemonAleatorio();
