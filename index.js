import express from "express";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

// ======================================
// CONFIGURACIÓN INICIAL DEL SERVIDOR
// ======================================
const app = express();
const puerto = 3000;

const __dirname = dirname(fileURLToPath(import.meta.url));

// Configuración de EJS y Archivos Estáticos
app.set("view engine", "ejs");
app.set("views", join(__dirname, "views"));
app.use(express.static(join(__dirname, "public")));

// Configuración de Body Parser para manejar datos del formulario
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Array global para guardar las notas (Base de datos temporal)
let notas = [
  //{id: 1, titulo: "Nota de Ejemplo", contenido: "Esta es la primera nota de ejemplo que puedes ver.", fecha: "15/10/2024"}
];

// Middleware para pasar el año a todas las plantillas
function getYear(req, res, next) {
  var year = new Date().getFullYear();
  res.locals.year = year;
  next();
}

app.use(getYear);

// ======================================
// RUTAS DE LECTURA (GET) - Leer y Desplegar
// ======================================

app.get("/", (req, res) => {
  // Usamos try/catch para debug en caso de que una plantilla EJS falle
  try {
    res.render("index.ejs", {
      notas: notas,
      bandera: "home", // Muestra la libreta animada
      notaAEditar: undefined,
    });
  } catch (error) {
    console.error("CRASH EN RENDERING:", error.message);
    res.status(500).send("Error interno. Revisa la consola para el error de EJS.");
  }
});

app.get("/crear", (req, res) => {
  res.render("index.ejs", {
    notas: notas,
    bandera: "crear", // Muestra el formulario vacío
    notaAEditar: undefined,
  });
});

app.get("/editar/:id", (req, res) => {
  const idBuscador = parseInt(req.params.id);
  const notaEncontrada = notas.find((n) => n.id === idBuscador);

  if (notaEncontrada) {
    res.render("index.ejs", {
      notas: notas,
      bandera: "editar", // Muestra el formulario pre-rellenado
      notaAEditar: notaEncontrada,
    });
  } else {
    res.redirect("/");
  }
});

// ======================================
// RUTAS DE ESCRITURA (POST) - Crear, Actualizar y Eliminar
// ======================================

// 1. Crear Nueva Nota (POST /guardar)
app.post("/guardar", (req, res) => {
  const nuevoTitulo = req.body.titulo;
  const nuevoContenido = req.body.contenido;

  const nuevafecha = new Date().toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

  // Lógica para asignar un ID único y secuencial
  const ultimoId = notas.length > 0 ? notas[notas.length - 1].id : 0;
  const nuevoId = ultimoId + 1;
  
  const nuevaNota = {
    id: nuevoId,
    titulo: nuevoTitulo,
    contenido: nuevoContenido,
    fecha: nuevafecha,
  };

  notas.push(nuevaNota);
  return res.redirect("/");
});

// 2. Actualizar Nota Existente (POST /actualizar/:id)
app.post("/actualizar/:id", (req, res) => {
  const idAActualizar = parseInt(req.params.id);
  const nuevoTitulo = req.body.titulo;
  const nuevoContenido = req.body.contenido;

  const indiceNota = notas.findIndex((n) => n.id === idAActualizar);

  if (indiceNota !== -1) {
    // Reemplazamos el objeto en su posición, manteniendo el ID y la fecha original
    notas[indiceNota] = {
      id: idAActualizar,
      titulo: nuevoTitulo,
      contenido: nuevoContenido,
      fecha: notas[indiceNota].fecha,
    };

    return res.redirect("/");
  } else {
    return res.redirect("/");
  }
});

// 3. Eliminar Nota (POST /eliminar/:id)
app.post("/eliminar/:id", (req, res) => {
    const idAEliminar = parseInt(req.params.id);
    
    // Si la nota existe, el filtro crea un nuevo array sin ella.
    notas = notas.filter(nota => nota.id !== idAEliminar);
    
    // IMPORTANTE: Debemos asegurarnos de que la URL /eliminar/5 no nos cause un error 404
    console.log(`Eliminada nota con ID: ${idAEliminar}`);
    return res.redirect("/");
});


// ======================================
// INICIO DEL SERVIDOR
// ======================================
app.listen(puerto, () => {
  console.log(`Hola a todos !! estamos escuchando al puerto ${puerto} :P`);
});