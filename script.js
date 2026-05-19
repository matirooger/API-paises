// VARIABLES GLOBALES 
let pais = document.querySelector("#pais");
let buscar = document.querySelector("#buscar");
let resultado = document.querySelector("#resultado");
let btnContinente = document.querySelectorAll(".botonContinente");
let contador = document.querySelector("#contador");
let copiaApi;
// Variable para cargar todos los continentes.
let paisesGuardados = [];
// Local storage
let paisesFavoritos = JSON.parse(localStorage.getItem("favoritos")) || [];

//---------------------------------------------------------------------------------------
// SECCION DE CONTINENTES.

btnContinente.forEach(b => b.disabled = true);

async function cargarPaises() {
    try {
        let res = await fetch("https://restcountries.com/v3.1/all?fields=name,flags,continents,population,area,capital");

        if (!res.ok) {
            throw new Error("Error en la API");
        }

        let data = await res.json();

        if (!Array.isArray(data)) {
            throw new Error("La API no devolvió un array");
        }

        paisesGuardados = data;

        btnContinente.forEach(b => b.disabled = false);

    } catch (error) {
        console.error(error);
        resultado.textContent = "Error cargando países";
    }
}
cargarPaises();
// Agrego el evento "click" a todos los botones de continente.
btnContinente.forEach(boton => {
    boton.addEventListener("click", () => {
        let continente = boton.id;

        filtrarPorContinente(continente);
    });
});

// Funcion para filtar por continente SEGUN SU BOTON.
function filtrarPorContinente(nombre) {

    if (paisesGuardados.length === 0) {
        resultado.textContent = "Cargando países...";
        return;
    }

    let filtrados;

    // Junto los paises de america del sur y del norte.
    if (nombre === "America") {
        filtrados = paisesGuardados.filter(pais =>
            pais.continents.includes("South America") ||
            pais.continents.includes("North America")
        );
    } else {
        filtrados = paisesGuardados.filter(pais =>
            pais.continents.includes(nombre)
        );
    }

    renderizar(filtrados);
}
//---------------------------------------------------------------------------------------
// SECCION PARA BUSCAR POR PAIS

//  EVENTO BUSCAR PAIS
buscar.addEventListener("click", async () =>{

    let nombre = pais.value;
    if(nombre.trim() === ""){
        resultado.textContent = "Ingrese un pais";
        return;
    }
    try{
        let res = await fetch(`https://restcountries.com/v3.1/name/${nombre}`);

        if(!res.ok){
            resultado.textContent = "Pais no encontrado";
            return;
        }

        let data = await res.json();
        renderizar(data);
        copiaApi = [ ...data ];
    }catch(error){
        resultado.textContent = "Error al conectar con la API";
    }
    
    pais.value = "";
    
});
// FUNCION PARA RENDERIZAR()
function renderizar(api){
    resultado.innerHTML = "";
    let total = 0;

    // ORDENA A LOS PAISES POR ORDEN ALFABETICO
    api.sort((a, b) => 
        a.name.common.localeCompare(b.name.common)
    );

    api.forEach(nacion => {
        let div = document.createElement("div");
        div.innerHTML = `
        <h2>${nacion.name.common.toUpperCase()}</h2>
        <img src="${nacion.flags.png}" width = "150";>
        <button class="detalle">DETALLES</button>
        <button class="fav">FAVORITOS</button>
        `;
        let detalle = div.querySelector(".detalle");
        let btnFav = div.querySelector(".fav");

        // Agrega el evento de ver favoritos.
        btnFav.addEventListener("click", () => {
            agregarFavorito(nacion);
            alert("Agregado a favoritos");
        });
        // Agrega evento al boton detalles.
        detalle.addEventListener("click", () => {
            mostrarDetalles(nacion);
        })
        resultado.appendChild(div);
        total++;
    });
    contador.textContent = total;
}

// Funcion para mostar detalles del pais
function mostrarDetalles(pais){
    resultado.innerHTML = "";

    let div = document.createElement("div");
    div.innerHTML = `
    <h2>${pais.name.common.toUpperCase()}</h2>
    <img src="${pais.flags.png}" width = "500";>
    <p><strong>Nombre oficial: </strong>${pais.name.official}</p>
    <p><strong>Capital: </strong>${pais.capital}</p>
    <p><strong>Poblacion: </strong>${pais.population.toLocaleString('es-AR')}</p>
    <p><strong>Continente: </strong>${pais.continents}</p>
    <p><strong>Superficie en m2: </strong>${pais.area.toLocaleString('es-AR')}m2</p>
    <button id="volver">VOLVER</button>
    `;

    let btnVolver = div.querySelector("#volver");

    // Evento para volver
    btnVolver.addEventListener("click", () => {
        volver();
    })
    resultado.appendChild(div);
}

// agrega el evento al boton de ver favoritos.
document.querySelector("#verFav").addEventListener("click", () => {
    renderizarFavoritos();
});

// Funcion para mostrar los paises favoritos.
function renderizarFavoritos(){
    resultado.innerHTML = "";

    paisesFavoritos.forEach((pais, index)=> {
        let div = document.createElement("div");

        div.innerHTML = `
            <h2>${pais.name.common.toUpperCase()}</h2>
            <img src="${pais.flags.png}" width="150">
            <button class="detalle">DETALLES</button>
            <button class="eliminar">❌</button>
        `;
        
        let detalle = div.querySelector(".detalle");
        let btnEliminar = div.querySelector(".eliminar");

        // Agrega evento al boton detalles.
        detalle.addEventListener("click", () => {
            mostrarDetalles(pais);
        })

        // Agrega el boton de eliminar de la seccion de favoritos. 
        btnEliminar.addEventListener("click", () => {
            paisesFavoritos.splice(index, 1);
            guardarFavoritos();
            renderizarFavoritos();
        });

        resultado.appendChild(div);
    });
    contador.textContent = paisesFavoritos.length;
}

// Funcion para agregar favoritos
function agregarFavorito(pais){

    let existe = paisesFavoritos.some(f => f.nombre === pais.name.common);
    if (existe) return;

    paisesFavoritos.push(pais);

    guardarFavoritos();
}

// funcion para volver 
function volver(){
    contador.textContent = 0;
    renderizar(copiaApi);
}

// funcion para guardar favoritos
function guardarFavoritos(){
    localStorage.setItem("favoritos", JSON.stringify(paisesFavoritos));
}