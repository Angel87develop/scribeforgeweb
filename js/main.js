/* ScribeForge, página de presentación. Sin dependencias.
 * La usan las dos versiones: index.html (inglés) y es/index.html (español). */
(() => {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calma = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ---- Textos que pone este archivo, en el idioma de la página ---- */

  const idioma = document.documentElement.lang === "es" ? "es" : "en";
  const TEXTOS = {
    en: {
      subir: (t) => `Move “${t}” up`,
      bajar: (t) => `Move “${t}” down`,
      movida: (t, n) => `“${t}” is now scene ${n}.`,
      copiar: "Copy",
      copiado: "Copied",
      aClaro: "Switch to the light theme",
      aOscuro: "Switch to the dark theme",
      escenas: [
        { titulo: "Twelve or Thirteen", resumen: "Tadea counts one stroke too many. The rope is still hanging in the kitchen.",
          texto: ["The night before they came to melt it down, the bell of Bajamar struck thirteen. Tadea counted from her bed.", "Bells don’t make mistakes. Whoever pulls the rope makes mistakes."] },
        { titulo: "Luque’s Cart", resumen: "The founder comes for the bell with three men and a receipt from the bishop.",
          texto: ["Baltasar Luque arrived with the first light, on the box of a cart reinforced to carry half a ton of bronze.", "“I’ve come for the deceased,” he said. Nobody laughed."] },
        { titulo: "What Abril Saw", resumen: "The girl knows who took the bell. She won’t tell for free.",
          texto: ["Abril had seen everything, which was why she wasn’t going to say so."] },
        { titulo: "Two Coffees", resumen: "Remedios buys Tadea a coffee that had already been poured.",
          texto: ["There was only one table left at the inn, and Remedios Luque was already sitting at it with two coffees.", "“One is for you,” she said."] },
      ],
    },
    es: {
      subir: (t) => `Subir «${t}»`,
      bajar: (t) => `Bajar «${t}»`,
      movida: (t, n) => `«${t}» es ahora la escena ${n}.`,
      copiar: "Copiar",
      copiado: "Copiado",
      aClaro: "Cambiar al tema claro",
      aOscuro: "Cambiar al tema oscuro",
      escenas: [
        { titulo: "Doce o trece", resumen: "Tadea cuenta un toque de más. La cuerda sigue colgada en la cocina.",
          texto: ["La noche antes de que vinieran a fundirla, la campana de Bajamar dio trece toques. Tadea los contó desde la cama.", "Las campanas no se equivocan. Se equivoca quien tira de la cuerda."] },
        { titulo: "El carro de Luque", resumen: "El fundidor llega a por la campana con tres hombres y un recibo del obispo.",
          texto: ["Baltasar Luque llegó con la primera luz, sentado en el pescante de un carro reforzado para cargar cuarenta arrobas de bronce.", "—Vengo por la difunta —dijo. Nadie le rio la gracia."] },
        { titulo: "Lo que vio Abril", resumen: "La niña sabe quién se llevó la campana. No va a contarlo gratis.",
          texto: ["Abril lo había visto todo, y por eso no pensaba decirlo."] },
        { titulo: "Dos cafés", resumen: "Remedios invita a Tadea a un café que ya estaba servido.",
          texto: ["En la fonda solo quedaba una mesa, y Remedios Luque ya estaba sentada en ella con dos cafés.", "—Uno es para usted —dijo."] },
      ],
    },
  }[idioma];

  // Al cambiar de idioma se sigue en la misma sección y la elección queda guardada.
  $$(".idioma").forEach((a) => a.addEventListener("click", () => {
    try { localStorage.setItem("lang", a.lang); } catch { /* Sin almacenamiento manda la dirección. */ }
    const seccion = $$("main > section[id]").filter((s) => s.getBoundingClientRect().top < innerHeight / 2).pop();
    a.hash = seccion && scrollY > 200 ? seccion.id : "";
  }));
  // La dirección queda limpia después de atender a ?lang=
  if (location.search.includes("lang=")) {
    try { history.replaceState(null, "", location.pathname + location.hash); } catch { /* Abierta como archivo. */ }
  }

  /* ---- Tema: oscuro de entrada; la elección queda guardada y se aplica en el <head> ---- */

  const raiz = document.documentElement, botonTema = $("#tema");
  const rotularTema = () => {
    const texto = raiz.dataset.theme === "dark" ? TEXTOS.aClaro : TEXTOS.aOscuro;
    botonTema.title = texto;
    botonTema.setAttribute("aria-label", texto);
  };
  botonTema.addEventListener("click", () => {
    const tema = raiz.dataset.theme === "dark" ? "light" : "dark";
    raiz.dataset.theme = tema;
    $('meta[name="theme-color"]').content = getComputedStyle(raiz).getPropertyValue("--papel").trim();
    try { localStorage.setItem("theme", tema); } catch { /* Sin almacenamiento dura lo que la visita. */ }
    rotularTema();
  });
  rotularTema();

  /* ---- Cabecera ---- */

  const cabecera = $(".cabecera");
  const menu = $("#menu");
  const menuBoton = $(".menu-boton");
  const alDesplazar = () => cabecera.classList.toggle("pegada", scrollY > 8);
  addEventListener("scroll", alDesplazar, { passive: true });
  alDesplazar();

  const abrirMenu = (si) => {
    menu.classList.toggle("abierto", si);
    menuBoton.setAttribute("aria-expanded", si);
  };
  menuBoton.addEventListener("click", () => abrirMenu(!menu.classList.contains("abierto")));
  menu.addEventListener("click", (e) => e.target.closest("a") && abrirMenu(false));
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("abierto")) { abrirMenu(false); menuBoton.focus(); }
  });

  // Subraya en el menú la sección que se está leyendo.
  const enlaces = new Map($$("a:not(.idioma)", menu).map((a) => [a.hash.slice(1), a]));
  const vigia = new IntersectionObserver((vistas) => {
    for (const v of vistas) if (v.isIntersecting) for (const [id, a] of enlaces) a.classList.toggle("aqui", id === v.target.id);
  }, { rootMargin: "-40% 0px -55% 0px" });
  $$("main > section[id]").forEach((s) => vigia.observe(s));

  /* ---- Titular: dos parejas de palabras llegan cambiadas de sitio y el
   *      lápiz las marca con el signo de trasponer y las ordena ---- */

  const lapiz = $(".lapiz");
  const nota = $(".nota-titular");

  async function corregirTitular() {
    const titular = $(".titular");
    const cuerpo = parseFloat(getComputedStyle(titular).fontSize);
    const parejas = $$(".par", titular).map((par) => {
      const [a, b] = $$(".voz", par);
      const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
      return { par, a, b, haciaDer: rb.right - ra.right, haciaIzq: ra.left - rb.left, corte: rb.width + (rb.left - ra.right) / 2, ancho: rb.right - ra.left };
    });
    for (const p of parejas) {
      p.a.style.transform = `translateX(${p.haciaDer}px)`;
      p.b.style.transform = `translateX(${p.haciaIzq}px)`;
      // La marca pasa por encima de la primera palabra y por debajo de la segunda.
      const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      const alto = cuerpo * .9, m = cuerpo * .07, medio = cuerpo * .52, arriba = 0, abajo = cuerpo * 1.02;
      s.setAttribute("class", "trazo");
      s.setAttribute("width", p.ancho);
      s.setAttribute("height", alto);
      s.style.cssText = "left:0;top:0";
      s.innerHTML = `<path d="M${-m} ${medio}C${-m} ${arriba} ${p.corte} ${arriba} ${p.corte} ${medio}S${p.ancho + m} ${abajo} ${p.ancho + m} ${medio}"/>`;
      p.par.append(s);
      p.trazo = s.firstChild;
      p.largo = p.trazo.getTotalLength();
      p.trazo.style.strokeDasharray = p.largo + 1;
      p.trazo.style.strokeDashoffset = p.largo + 1;
    }
    nota.style.opacity = 0;

    const ordenar = () => {
      for (const p of parejas) {
        for (const v of [p.a, p.b]) { v.getAnimations().forEach((n) => n.cancel()); v.style.transform = ""; }
        p.trazo.parentElement.remove();
      }
      nota.style.opacity = "";
    };
    // Si la ventana cambia de ancho a medias, las medidas ya no valen: se deja el titular corregido.
    const ancho = innerWidth;
    let cortada = false;
    const cortar = () => {
      if (innerWidth === ancho) return;
      cortada = true;
      removeEventListener("resize", cortar);
      lapiz.style.transform = "";
      ordenar();
    };
    addEventListener("resize", cortar);

    // Punto de descanso de la punta. Todo se mide desde la línea, para que desplazar la página no lo descoloque.
    const estilo = getComputedStyle(lapiz);
    const reposo = { x: parseFloat(estilo.left), y: parseFloat(estilo.top) + parseFloat(estilo.height) / 2 };
    const poner = (x, y, giro) => { lapiz.style.transform = `translate(${x - reposo.x}px, ${y - reposo.y}px) rotate(${giro}deg)`; };
    const mover = (ms, paso) => new Promise((fin) => {
      const t0 = performance.now();
      const cuadro = (t) => {
        if (cortada) return; // La corrección se abandona aquí.
        const k = Math.min(1, (t - t0) / ms);
        paso(k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2);
        k < 1 ? requestAnimationFrame(cuadro) : fin();
      };
      requestAnimationFrame(cuadro);
    });
    const enTrazo = (p, k) => {
      const linea = lapiz.parentElement.getBoundingClientRect();
      const r = p.par.getBoundingClientRect(), q = p.trazo.getPointAtLength(p.largo * k);
      return [r.left - linea.left + q.x, r.top - linea.top + q.y];
    };

    const giro = -32;
    let [x, y] = [reposo.x, reposo.y], g = -5;
    const ir = async (nx, ny, ng, ms) => {
      const [x0, y0, g0] = [x, y, g];
      await mover(ms, (k) => poner(x0 + (nx - x0) * k, y0 + (ny - y0) * k - Math.sin(Math.PI * k) * cuerpo * .12, g0 + (ng - g0) * k));
      [x, y, g] = [nx, ny, ng];
    };

    await espera(900);
    if (cortada) return;
    for (const p of parejas) {
      await ir(...enTrazo(p, 0), giro, 420);
      await mover(620, (k) => {
        p.trazo.style.strokeDashoffset = (p.largo + 1) * (1 - k);
        [x, y] = enTrazo(p, k);
        poner(x, y, giro);
      });
    }
    ir(reposo.x, reposo.y, -5, 700).then(() => { lapiz.style.transform = ""; });
    await espera(260);
    if (cortada) return;
    const salto = { duration: 620, easing: "cubic-bezier(.5,0,.2,1)", fill: "forwards" };
    await Promise.all(parejas.flatMap((p) => [
      p.a.animate([{ transform: `translateX(${p.haciaDer}px)` }, { transform: `translate(${p.haciaDer / 2}px, .16em)` }, { transform: "none" }], salto).finished,
      p.b.animate([{ transform: `translateX(${p.haciaIzq}px)` }, { transform: `translate(${p.haciaIzq / 2}px, -.16em)` }, { transform: "none" }], salto).finished,
      p.trazo.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, fill: "forwards" }).finished,
    ]));
    if (cortada) return;
    removeEventListener("resize", cortar);
    ordenar();
    nota.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 350 });
  }
  if (!calma && scrollY < 200) {
    // Con la letra definitiva cargada, o las medidas no valdrían. Si tarda, se queda el titular ya corregido.
    Promise.race([document.fonts.load("900 100px Piazzolla").then(() => document.fonts.ready), espera(2500).then(() => "tarde")])
      .then((r) => { if (r !== "tarde") return corregirTitular(); })
      .catch(() => {}); // Un salto cortado a medias rechaza su promesa; el titular ya está en orden.
  }

  /* ---- Fichas que reordenan el manuscrito ---- */

  const ESCENAS = TEXTOS.escenas;
  const flecha = (d) => `<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="${d}"/></svg>`;
  const fichas = $("#fichas"), manuscrito = $("#manuscrito"), avisoOrden = $("#aviso-orden");

  ESCENAS.forEach((e, i) => {
    const li = document.createElement("li");
    li.className = "ficha";
    li.dataset.i = i;
    li.innerHTML = `<b>${e.titulo}</b><span class="ficha-botones"><button type="button" data-d="-1" aria-label="${TEXTOS.subir(e.titulo)}">${flecha("M9 15V3M4 8l5-5 5 5")}</button><button type="button" data-d="1" aria-label="${TEXTOS.bajar(e.titulo)}">${flecha("M9 3v12M4 10l5 5 5-5")}</button></span><p>${e.resumen}</p>`;
    fichas.append(li);
    const s = document.createElement("div");
    s.className = "escena";
    s.dataset.i = i;
    s.innerHTML = e.texto.map((t) => `<p>${t}</p>`).join("");
    manuscrito.append(s);
  });

  /** Cambia el DOM y desliza cada elemento desde donde estaba. */
  const deslizar = (elementos, cambio, salvo) => {
    const antes = new Map(elementos.map((e) => [e, e.offsetTop]));
    cambio();
    if (calma) return;
    for (const e of elementos) {
      const d = antes.get(e) - e.offsetTop;
      if (d && e !== salvo) e.animate([{ transform: `translateY(${d}px)` }, { transform: "none" }], { duration: 320, easing: "cubic-bezier(.2,.7,.2,1)" });
    }
  };
  const botones = () => $$(".ficha", fichas).forEach((f, n, t) => {
    $("[data-d='-1']", f).disabled = n === 0;
    $("[data-d='1']", f).disabled = n === t.length - 1;
  });
  const ordenarManuscrito = (movida) => {
    const orden = $$(".ficha", fichas).map((f) => f.dataset.i);
    if (orden.join() === $$(".escena", manuscrito).map((s) => s.dataset.i).join()) return;
    deslizar($$(".escena", manuscrito), () => orden.forEach((i) => manuscrito.append($(`.escena[data-i="${i}"]`, manuscrito))));
    const s = $(`.escena[data-i="${movida}"]`, manuscrito);
    $$(".movida", manuscrito).forEach((m) => m.classList.remove("movida"));
    void s.offsetWidth;
    s.classList.add("movida");
    botones();
  };
  const colocar = (ficha, antesDe, salvo) => deslizar($$(".ficha", fichas), () => fichas.insertBefore(ficha, antesDe), salvo);

  fichas.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const f = b.closest(".ficha"), d = +b.dataset.d;
    colocar(f, d < 0 ? f.previousElementSibling : f.nextElementSibling.nextElementSibling);
    ordenarManuscrito(f.dataset.i);
    avisoOrden.textContent = TEXTOS.movida(ESCENAS[f.dataset.i].titulo, $$(".ficha", fichas).indexOf(f) + 1);
    if (b.disabled) $("button:not(:disabled)", f).focus();
  });

  // Arrastrar con el ratón o el lápiz; en pantallas táctiles quedan las flechas, para no pelear con el desplazamiento.
  fichas.addEventListener("pointerdown", (e) => {
    const f = e.target.closest(".ficha");
    if (!f || e.target.closest("button") || e.button || e.pointerType === "touch") return;
    e.preventDefault();
    let agarre = e.clientY, base = f.offsetTop;
    // La lista captura el puntero: la tarjeta lo perdería al cambiar de sitio.
    fichas.setPointerCapture(e.pointerId);
    f.classList.add("cogida");
    const mover = (v) => {
      // En un tirón rápido puede saltar varios puestos con un solo aviso del ratón.
      for (;;) {
        const centro = f.offsetTop + v.clientY - agarre + f.offsetHeight / 2;
        const ant = f.previousElementSibling, sig = f.nextElementSibling;
        if (ant && centro < ant.offsetTop + ant.offsetHeight / 2) colocar(f, ant, f);
        else if (sig && centro > sig.offsetTop + sig.offsetHeight / 2) colocar(f, sig.nextElementSibling, f);
        else break;
        agarre += f.offsetTop - base;
        base = f.offsetTop;
      }
      ordenarManuscrito(f.dataset.i);
      f.style.transform = `translateY(${v.clientY - agarre}px) rotate(-1deg)`;
    };
    const soltar = () => {
      const desde = f.style.transform;
      f.classList.remove("cogida");
      f.style.transform = "";
      if (!calma) f.animate([{ transform: desde }, { transform: "none" }], { duration: 200, easing: "ease-out" });
      fichas.removeEventListener("pointermove", mover);
      fichas.removeEventListener("pointerup", soltar);
      fichas.removeEventListener("pointercancel", soltar);
    };
    fichas.addEventListener("pointermove", mover);
    fichas.addEventListener("pointerup", soltar);
    fichas.addEventListener("pointercancel", soltar);
  });
  botones();

  /* ---- Grupos de opciones: flechas del teclado y una sola elegida ---- */

  const opciones = (grupo, atributo, alElegir) => {
    const items = $$("button", grupo);
    const elegir = (b) => {
      for (const i of items) { i.setAttribute(atributo, i === b); i.tabIndex = i === b ? 0 : -1; }
      alElegir(b);
    };
    items.forEach((b, n) => {
      b.addEventListener("click", () => elegir(b));
      b.addEventListener("keydown", (e) => {
        const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (!d) return;
        e.preventDefault();
        const otro = items[(n + d + items.length) % items.length];
        otro.focus();
        elegir(otro);
      });
    });
  };

  const vista = $("#vista"), vistaImg = $("img", vista);
  const vistas = $(".vistas-lista");
  opciones(vistas, "aria-selected", (b) => {
    vistaImg.src = b.dataset.img;
    vistaImg.alt = b.dataset.alt;
    vista.setAttribute("aria-labelledby", b.id);
  });
  // Trae las otras vistas cuando se acerca la sección, para que el cambio sea inmediato.
  new IntersectionObserver((v, o) => {
    if (!v[0].isIntersecting) return;
    o.disconnect();
    $$("button", vistas).forEach((b) => { new Image().src = b.dataset.img; });
  }, { rootMargin: "400px" }).observe(vista);

  opciones($("#versiones"), "aria-checked", (b) => { $("#diff").dataset.version = b.dataset.version; });
  opciones($("#preajustes"), "aria-checked", (b) => { $("#hoja").dataset.formato = b.dataset.formato; });

  /* ---- Personajes: contar los nombres y resaltarlos ---- */

  const REPARTO = [
    ["tadea", "Tadea", "#c2475a"], ["remedios", "Remedios", "#8b3fb0"], ["nicanor", "Don Nicanor", "#4d9447"], ["luque", "Luque", "#a37c12"],
  ];
  const folio = $("#reparto-folio"), reparto = $("#reparto");
  let fijo = null;
  const resaltar = (id) => {
    folio.classList.toggle("filtrado", !!id);
    $$("mark", folio).forEach((m) => m.classList.toggle("suyo", m.dataset.p === id));
  };
  for (const [id, nombre, color] of REPARTO) {
    const marcas = $$(`mark[data-p="${id}"]`, folio);
    marcas.forEach((m) => m.style.setProperty("--c", color));
    const li = document.createElement("li");
    li.innerHTML = `<button type="button" aria-pressed="false" style="--c:${color}"><i aria-hidden="true">${nombre[0]}</i>${nombre} <span>x${marcas.length}</span></button>`;
    const b = li.firstChild;
    b.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && resaltar(id));
    b.addEventListener("pointerleave", () => resaltar(fijo));
    b.addEventListener("click", () => {
      fijo = fijo === id ? null : id;
      $$("button", reparto).forEach((o) => o.setAttribute("aria-pressed", o === b && !!fijo));
      resaltar(fijo);
    });
    reparto.append(li);
  }

  /* ---- Tipografía automática: las mismas reglas que el editor de la app ---- */

  const ABRE_TRAS = /[\s([{«“‘—–\-/]/;
  const comilla = (tecla, antes) => {
    const previo = antes.slice(-1), abre = !previo || ABRE_TRAS.test(previo);
    if (tecla === "'") return abre ? "‘" : "’";
    if (idioma === "en") return abre ? "“" : "”";
    const pila = [];
    for (const c of antes) {
      if (c === "«" || c === "“") pila.push(c);
      else if ((c === "»" || c === "”") && pila.length) pila.pop();
    }
    const ultima = pila[pila.length - 1];
    return abre ? (ultima === "«" ? "“" : "«") : (ultima === "“" ? "”" : "»");
  };
  const caja = $("#dialogo");
  const usada = (regla) => {
    const li = $(`[data-regla="${regla}"]`);
    li.classList.add("usada");
    clearTimeout(li.reloj);
    li.reloj = setTimeout(() => li.classList.remove("usada"), 1600);
  };
  // Repasa letra a letra lo recién escrito: los teclados de móvil pueden meter varias de una vez.
  caja.addEventListener("input", (e) => {
    if (!e.data || e.isComposing || !/^insert(Text|CompositionText)$/.test(e.inputType)) return;
    const fin = caja.selectionStart, desde = fin - e.data.length;
    const inicio = caja.value.slice(0, desde).lastIndexOf("\n") + 1;
    let linea = caja.value.slice(inicio, desde);
    for (const c of e.data) {
      const cambio = c === '"' || c === "'" ? [comilla(c, linea), 0, "comillas"]
        : c === "." && linea.endsWith("..") ? ["…", 2, "puntos"]
        : c === " " && linea === "-" ? ["—", 1, "raya"]
        : c === "-" && linea.endsWith("-") ? ["—", 1, "guiones"]
        : [c, 0];
      linea = linea.slice(0, linea.length - cambio[1]) + cambio[0];
      if (cambio[2]) usada(cambio[2]);
    }
    if (linea !== caja.value.slice(inicio, fin)) caja.setRangeText(linea, inicio, fin, "end");
  });

  /* ---- Muestrario de separadores ---- */

  const { grupos, dibujos } = window.SEPARADORES;
  const EM = 400;
  const dibujar = ({ w, h, partes }) => `<svg viewBox="0 0 ${w} ${h}" style="width:${(w / EM).toFixed(2)}em;height:auto;max-width:100%" aria-hidden="true">${partes.map(({ d, s, e }) =>
    s ? `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${s}" stroke-linecap="round" stroke-linejoin="round"/>`
      : `<path d="${d}" fill="currentColor"${e ? ' fill-rule="evenodd"' : ""}/>`).join("")}</svg>`;
  // En el muestrario cada dibujo llena su casilla sin que los pequeños parezcan enormes.
  const cuerpoDe = ({ w, h }) => Math.min(84 * EM / w, 38 * EM / h, 24).toFixed(1);
  const porId = new Map(dibujos.map((d) => [d.id, d]));
  const muestrario = $("#muestrario");
  muestrario.innerHTML = grupos.map((g) => `<h3>${g.nombre[idioma]}</h3><div class="muestrario-fila">${dibujos.filter((d) => d.grupo === g.id)
    .map((d) => `<button type="button" data-id="${d.id}" aria-pressed="false" title="${d.nombre[idioma]}" aria-label="${d.nombre[idioma]}" style="font-size:${cuerpoDe(d)}px">${dibujar(d)}</button>`).join("")}</div>`).join("");
  $("#cuantos").textContent = dibujos.length;
  const ponerCorte = (id) => {
    const d = porId.get(id);
    $("#corte").innerHTML = dibujar(d);
    $("#corte-nombre").textContent = d.nombre[idioma];
    $$("[aria-pressed='true']", muestrario).forEach((b) => b.setAttribute("aria-pressed", "false"));
    $(`[data-id="${id}"]`, muestrario).setAttribute("aria-pressed", "true");
  };
  muestrario.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) ponerCorte(b.dataset.id);
  });
  ponerCorte("old-key");
  $("#corte-colofon").innerHTML = dibujar(porId.get("printers-flower"));

  /* ---- Copiar la huella del instalador ---- */

  const copiar = $("#copiar");
  copiar.addEventListener("click", async () => {
    const huella = $("#huella");
    try {
      await navigator.clipboard.writeText(huella.textContent);
      copiar.textContent = TEXTOS.copiado;
    } catch {
      getSelection().selectAllChildren(huella);
      copiar.textContent = "Ctrl+C";
    }
    setTimeout(() => { copiar.textContent = TEXTOS.copiar; }, 1800);
  });
})();
