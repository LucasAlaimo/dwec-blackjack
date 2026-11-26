class Participante {
  constructor(nombre) {
    this.nombre = nombre;
    this.mano = [];
  }

  recibirCarta(carta) {
    this.mano.push(carta);
  }

  calcularPuntos() {
    let total = 0;

    for (const carta of this.mano) {
      total += carta.valor;
    }

    return total;
  }
}

// DOM
const estado = document.getElementById("estado");
const nombreJugador = document.getElementById("nombre-jugador");

const manoBanca = document.getElementById("mano-banca");
const manoJugador = document.getElementById("mano-jugador");

const puntosBanca = document.getElementById("puntos-banca");
const puntosJugador = document.getElementById("puntos-jugador");

const botonPedir = document.getElementById("pedir");
const botonPlantarse = document.getElementById("plantarse");
const botonReiniciar = document.getElementById("reiniciar");
const botonCambiarJugador = document.getElementById("cambiar-jugador");
const banca = new Participante("Banca");

let jugador;
let mazo = [];
let fase = "inicio";

function crearMazo() {
  const palos = ["♠", "♥", "♦", "♣"];
  const figuras = ["A", "2", "3", "4", "5", "6", "7",
                   "8", "9", "10", "J", "Q", "K"];
  const cartas = [];

  for (const palo of palos) {
    for (const figura of figuras) {
      let valor = Number(figura);

      if (figura === "A") {
        valor = 1;
      } else if (["J", "Q", "K"].includes(figura)) {
        valor = 11;
      }

      cartas.push({ figura, palo, valor });
    }
  }

  // Mezclar las cartas.
  for (let i = cartas.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cartas[i], cartas[j]] = [cartas[j], cartas[i]];
  }

  return cartas;
}

function pedirNombre() {
  let mensaje = "Nombre del jugador:";

  while (true) {
    const entrada = window.prompt(mensaje);

    if (entrada === null) {
      return null;
    }

    const nombre = entrada.trim();

    if (nombre.length > 0) {
      return nombre;
    }

    mensaje = "El nombre está vacío. Escribí tu nombre para jugar.";
  }
}

function activarBotones(activos) {
  botonPedir.disabled = !activos;
  botonPlantarse.disabled = !activos;
}

function repartirCarta(participante, contenedor, contador) {
  const carta = mazo.pop();
  participante.recibirCarta(carta);

  const nodo = document.createElement("span");
  nodo.classList.add("carta");
  nodo.textContent = `${carta.figura} ${carta.palo}`;

  if (carta.palo === "♥" || carta.palo === "♦") {
    nodo.classList.add("roja");
  }

  contenedor.appendChild(nodo);

  const puntos = participante.calcularPuntos();
  contador.textContent = puntos;
  return puntos;
}

function terminarPartida(mensaje) {
  fase = "fin";
  activarBotones(false);
  estado.textContent = mensaje;
  botonReiniciar.hidden = false;
  botonCambiarJugador.hidden = false;
}

function jugarBanca() {
  if (fase !== "banca") return;

  const puntos = repartirCarta(banca, manoBanca, puntosBanca);

  if (puntos > 21) {
    terminarPartida(
      `La banca se pasó con ${puntos} puntos. Ganaste, ${jugador.nombre}.`
    );
  } else if (puntos >= 17) {
    fase = "jugador";
    activarBotones(true);
    estado.textContent =
      `La banca se planta con ${puntos}. ${jugador.nombre}, es tu turno.`;
  } else {
    window.setTimeout(jugarBanca, 800);
  }
}

function pedirCartaJugador() {
  if (fase !== "jugador") return;

  const puntos = repartirCarta(jugador, manoJugador, puntosJugador);

  if (puntos > 21) {
        terminarPartida("Te pasaste con ");
        const numero = document.createElement("span");
        numero.classList.add("puntos-excedidos");
        numero.textContent = puntos;
        estado.append(numero, " puntos. Gana la banca.");
  } else if (puntos === 21 && banca.calcularPuntos() === 21) {
    terminarPartida("Empate. Ambos consiguieron 21 puntos.");
  } else {
    estado.textContent = `Tenés ${puntos} puntos. Podés pedir carta o plantarte.`;
  }
}

function plantarse() {
  if (fase !== "jugador") return;

  const tuyos = jugador.calcularPuntos();
  const suyos = banca.calcularPuntos();

  if (tuyos > suyos) {
    terminarPartida(`Ganaste, ${jugador.nombre}. ${tuyos} contra ${suyos}.`);
  } else if (tuyos < suyos) {
    terminarPartida(`Gana la banca con ${suyos} puntos frente a tus ${tuyos}.`);
  } else {
    terminarPartida(`Empate a ${tuyos} puntos.`);
  }
}

function iniciarPartida() {
  banca.mano = [];
  jugador.mano = [];
  mazo = crearMazo();

  manoBanca.replaceChildren();
  manoJugador.replaceChildren();
  puntosBanca.textContent = "0";
  puntosJugador.textContent = "0";
  nombreJugador.textContent = jugador.nombre;

  botonReiniciar.hidden = true;
  botonCambiarJugador.hidden = true;
  activarBotones(false);

  fase = "banca";
  estado.textContent = "Turno de la banca.";
  jugarBanca();
}

function cambiarJugador() {
  const nombre = pedirNombre();

  if (nombre === null) {
    if (!jugador) {
      estado.textContent = "Pulsá «Elegir jugador» para empezar.";
      botonCambiarJugador.textContent = "Elegir jugador";
      botonCambiarJugador.hidden = false;
    }

    // Si ya había un jugador, conservar su nombre y el resultado.
    return;
  }

  jugador = new Participante(nombre);
  botonCambiarJugador.textContent = "Cambiar de jugador";
  iniciarPartida();
}

botonPedir.addEventListener("click", pedirCartaJugador);
botonPlantarse.addEventListener("click", plantarse);
botonReiniciar.addEventListener("click", iniciarPartida);
botonCambiarJugador.addEventListener("click", cambiarJugador);

// Ingresar nombre de nuevo jugador.
cambiarJugador();