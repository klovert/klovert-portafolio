// Portadas de habilidades y proyectos. El vídeo se activa al añadir el MP4.
const habilidades = ['Filmmaking', 'Fotografía', 'Diseño Gráfico', 'Maquetación Web']
// Habilidades conserva sus propios archivos.
const fotos = ['foto1', 'foto2', 'foto3', 'foto4']
const pelicula = 'videos/video1.mp4'

// Proyectos: un nombre por posición, sin extensión.
// Los reels usan solo su MP4. La miniatura se toma del propio vídeo.
const catalogo = {
  Reels: ['reel1', 'reel2', 'reel3', 'reel4', 'reel5', 'reel6'],
  'Diseño': ['diseño1', 'diseño2', 'diseño3', 'diseño4', 'diseño5', 'diseño6'],
  'Fotografía': ['fotografia1', 'fotografia2', 'fotografia3', 'fotografia4', 'fotografia5', 'fotografia6'],
  Web: ['web1', 'web2', 'web3']
}

// Probar primero la extensión de las copias entregadas y después la alternativa.
// Conserva una única imagen con cada nombre.
const pngInicial = new Set()
function cargarImagen(imagen, nombre, alFallar) {
  const extensiones = pngInicial.has(nombre) ? ['png','jpg'] : ['jpg','png']
  let indice = 0
  function intentar() {
    if (indice < extensiones.length) {
      imagen.src = 'imagenes/' + nombre + '.' + extensiones[indice++]
    } else {
      imagen.onerror = null
      if (alFallar) alFallar()
    }
  }
  imagen.onerror = intentar
  intentar()
}

// Ocho destacados, en orden de lectura. El número empieza en 1 dentro de cada categoría.
const destacados = [
  ['Diseño',1], ['Diseño',2], ['Fotografía',1], ['Web',1],
  ['Reels',1], ['Fotografía',2], ['Diseño',3], ['Web',2]
]

const visor = document.querySelector('#visor')
const media = document.querySelector('#media')
const reels = document.querySelector('#reels')
const gallery = document.querySelector('#gallery')
const filters = document.querySelector('#filters')
const flecha = '<svg width="18" height="18" viewBox="0 0 16 16" style="filter:drop-shadow(0 1px 3px #333)"><path d="M2 14L14 2M4 2h10v10" stroke="white" stroke-width="2.2" fill="none"/></svg>'
const play = '<svg width="23" height="23" viewBox="0 0 20 20" fill="white" style="filter:drop-shadow(0 1px 3px #333)"><path d="M3 1L19 10L3 19Z"/></svg>'

// Solo las capturas web muy largas usan el visor con desplazamiento.
function capturaLarga(ancho, alto) {
  return ancho > 0 && alto > 2.2 * ancho
}

function ajustar(ancho, alto) {
  visor.style.setProperty('--ratio', ancho && alto ? ancho / alto : 9 / 16)
}

function abrir(titulo, categoria, foto, videoURL = '') {
  visor.classList.remove('larga')
  const habilidad = categoria === 'Habilidades'
  const esWeb = categoria === 'Web' || (habilidad && titulo === 'Maquetación Web')
  const grupo = visor.querySelector('#grupo')
  grupo.style.display = habilidad ? '' : 'none'
  grupo.textContent = habilidad ? categoria : ''
  visor.querySelector('#titulo').textContent = habilidad ? titulo : categoria
  const imagen = new Image()
  imagen.alt = titulo
  if (foto) imagen.src = foto.src
  function mostrarImagen() {
    if (!foto) { visor.close(); return }
    function escalar() {
      if (!media.contains(imagen)) return
      const ancho = imagen.naturalWidth || foto.naturalWidth
      const alto = imagen.naturalHeight || foto.naturalHeight
      ajustar(ancho, alto)
      visor.classList.toggle('larga', esWeb && capturaLarga(ancho, alto))
    }
    imagen.onload = escalar
    media.replaceChildren(imagen)
    escalar()
  }
  if (videoURL) {
    ajustar(9,16)
    const player = document.createElement('video')
    player.controls = true
    player.playsInline = true
    if (foto) player.poster = foto.src
    player.setAttribute('aria-label', titulo)
    player.onloadedmetadata = () => {
      if (media.contains(player)) ajustar(player.videoWidth, player.videoHeight)
    }
    player.onerror = () => {
      if (media.contains(player)) mostrarImagen()
    }
    media.replaceChildren(player)
    player.src = videoURL
  } else mostrarImagen()
  visor.showModal()
  media.scrollTop = 0
  const activo = media.querySelector('video')
  if (activo) activo.play().catch(() => {}) // Si se bloquea el inicio, quedan los controles.
}

visor.querySelector('#cerrar').onclick = () => visor.close()
visor.addEventListener('click', event => {
  if (event.target === visor) visor.close()
})
visor.addEventListener('close', () => {
  if (visor.open) return
  const player = media.querySelector('video')
  if (player) {
    player.pause()
    player.onerror = null
    player.removeAttribute('src')
    player.load()
  }
  media.replaceChildren()
})

function tarjeta(i) {
  const titulo = habilidades[i]
  const boton = document.createElement('button')
  boton.setAttribute('aria-haspopup', 'dialog')
  if (i < 4) boton.className = 'vertical'
  boton.innerHTML = '<span class="art"><img alt=""><b aria-hidden="true">'+flecha+'</b></span>'
  const foto = boton.querySelector('img')
  if (titulo === 'Maquetación Web') {
    foto.onload = () => boton.classList.toggle('captura-larga', capturaLarga(foto.naturalWidth, foto.naturalHeight))
  }
  cargarImagen(foto, fotos[i])
  boton.append(titulo)
  const esVideo = i === 0
  boton.onclick = () => abrir(titulo, 'Habilidades', foto, esVideo ? pelicula : '')
  return boton
}

habilidades.forEach((_, i) => reels.append(tarjeta(i)))
// Comprobar solo metadatos. Sin el archivo vertical, mantener la portada.
const pista = document.createElement('video')
pista.preload = 'metadata'
pista.muted = true
pista.playsInline = true

pista.onloadedmetadata = () => {

  document.querySelectorAll('#reels button:first-child b')
    .forEach(icono => icono.innerHTML = play)
  const boton = reels.firstElementChild
  if (!matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches) return
  pista.loop = true
  boton.onmouseenter = () => {
    if (visor.open) return
    boton.querySelector('.art').insertBefore(pista,boton.querySelector('b'))
    pista.play().catch(() => pista.remove())
  }
  boton.onmouseleave = () => {pista.pause(); pista.remove()}
  boton.addEventListener('click', boton.onmouseleave)
}
pista.src = pelicula

// Cada pieza tiene un único botón que se reutiliza en Todo y en su categoría.
const tarjetas = new Map()
function proyecto(categoria, numero) {
  const clave = categoria + numero
  if (tarjetas.has(clave)) return tarjetas.get(clave)
  const archivo = catalogo[categoria][numero - 1]
  const mp4 = categoria === 'Reels' ? archivo + '.mp4' : ''
  const titulo = categoria + ' ' + numero
  const boton = document.createElement('button')
  boton.type = 'button'
  boton.disabled = true
  boton.className = 'pieza'
  boton.dataset.tipo = categoria
  boton.setAttribute('aria-haspopup','dialog')
  const marco = document.createElement('span')
  marco.className = 'art'
  const icono = document.createElement('b')
  icono.setAttribute('aria-hidden','true')
  marco.style.marginBottom = '0'
  boton.append(marco)
  boton.setAttribute('aria-label', titulo)
  if (mp4) {
    // Miniatura en pausa al inicio. El visor usa otro reproductor desde el segundo cero.
    const ruta = 'videos/' + mp4
    const clip = document.createElement('video')
    clip.preload = 'metadata'
    clip.muted = true
    clip.playsInline = true
    clip.setAttribute('aria-hidden', 'true')
    clip.onloadedmetadata = () => {
      clip.currentTime = Math.min(0.1, clip.duration / 2)
      boton.disabled = false
      icono.innerHTML = play
    }
    marco.append(clip, icono)
    clip.src = ruta
    boton.onclick = () => abrir(titulo, categoria, null, ruta)
  } else {
    const foto = new Image()
    foto.alt = ''
    marco.append(foto, icono)
    foto.onload = () => {
      if (categoria === 'Web' && capturaLarga(foto.naturalWidth, foto.naturalHeight)) {
        boton.classList.add('captura-larga')
      }
      boton.disabled = false
      icono.innerHTML = flecha
    }
    cargarImagen(foto, archivo, () => foto.remove())
    boton.onclick = () => abrir(titulo, categoria, foto)
  }
  tarjetas.set(clave, boton)
  return boton
}

filters.setAttribute('role','group')
filters.setAttribute('aria-label','Filtrar proyectos')
for (const categoria of ['Todo', ...Object.keys(catalogo)]) {
  const boton = document.createElement('button')
  boton.textContent = categoria
  boton.setAttribute('aria-controls','gallery')
  filters.append(boton)
  boton.onclick = () => {
    for (const item of filters.children) item.setAttribute('aria-pressed', item === boton)
    gallery.dataset.filtro = categoria
    const lista = categoria === 'Todo' ? destacados : catalogo[categoria].map((_, i) => [categoria, i+1])
    gallery.replaceChildren(...lista.map(([tipo, numero]) => proyecto(tipo, numero)))
  }
}
filters.firstElementChild.click()
