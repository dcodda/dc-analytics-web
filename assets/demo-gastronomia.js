/* Demo Gastronomía: costo de cada producto según recetas e insumos (datos ficticios) */
(function () {
  var tabla = document.getElementById("g-tabla");
  if (!tabla) return;

  // Insumos: precio de compra y unidad
  var insumos = [
    { id: "cafe",  nombre: "Café en grano", unidad: "kg",     precio: 28000 },
    { id: "leche", nombre: "Leche",         unidad: "litro",  precio: 1400 },
    { id: "med",   nombre: "Medialuna (a panadería)", unidad: "unidad", precio: 450 },
    { id: "pan",   nombre: "Pan de miga",   unidad: "kg",     precio: 3200 },
    { id: "jyq",   nombre: "Jamón y queso", unidad: "kg",     precio: 13000 },
    { id: "nar",   nombre: "Naranjas",      unidad: "kg",     precio: 1500 }
  ];

  // Recetas: cantidad de cada insumo en su unidad
  var productos = [
    { nombre: "Café espresso", corto: "Espresso",        receta: { cafe: 0.009 },                         precio: 2200, detalle: "9 g de café" },
    { nombre: "Café con leche", corto: "Café con leche",       receta: { cafe: 0.009, leche: 0.18 },            precio: 3200, detalle: "9 g de café · 180 ml de leche" },
    { nombre: "Desayuno con 2 medialunas", corto: "Desayuno", receta: { cafe: 0.009, leche: 0.18, med: 2 }, precio: 4600, detalle: "Café con leche + 2 medialunas" },
    { nombre: "Tostado de jamón y queso", corto: "Tostado", receta: { pan: 0.12, jyq: 0.11 },            precio: 6500, detalle: "120 g de pan · 110 g de jamón y queso" },
    { nombre: "Jugo de naranja", corto: "Jugo",      receta: { nar: 0.6 },                            precio: 3200, detalle: "600 g de naranjas" }
  ];

  // Aumentos simulables
  var sims = [
    { id: "leche", nombre: "Leche" },
    { id: "cafe",  nombre: "Café" },
    { id: "med",   nombre: "Medialunas" }
  ];

  var boxIns = document.getElementById("g-insumos");
  insumos.forEach(function (i) {
    var l = document.createElement("label");
    l.innerHTML = "<span>" + i.nombre + " <small style='color:var(--soft)'>· $ por " + i.unidad + "</small></span>" +
      "<span class='money' data-pre='$'><input inputmode='decimal' data-ins='" + i.id + "' value='" + i.precio.toLocaleString("es-AR") + "'></span>";
    boxIns.appendChild(l);
  });

  var boxSim = document.getElementById("g-sim");
  sims.forEach(function (s) {
    var l = document.createElement("label");
    l.innerHTML = "<span class='row'><span>" + s.nombre + "</span><b data-simv='" + s.id + "'>+0%</b></span>" +
      "<input type='range' min='0' max='60' step='5' value='0' data-sim='" + s.id + "' aria-label='Aumento de " + s.nombre + "'>";
    boxSim.appendChild(l);
  });

  productos.forEach(function (p, idx) {
    var tr = document.createElement("tr");
    tr.innerHTML = "<td>" + p.nombre + "<small>" + p.detalle + "</small></td>" +
      "<td class='n' data-label='Costo' data-c='" + idx + "'></td>" +
      "<td class='n' data-label='Precio de venta'><span class='money' data-pre='$'><input inputmode='decimal' data-pv='" + idx + "' value='" + p.precio.toLocaleString("es-AR") + "' aria-label='Precio de " + p.nombre + "'></span></td>" +
      "<td class='n' data-label='% costo' data-pc='" + idx + "'></td>" +
      "<td data-label='Estado' data-st='" + idx + "'></td>";
    tabla.appendChild(tr);
  });

  function redondear100(n) { return Math.ceil(n / 100) * 100; }

  function calcular() {
    var precioIns = {};
    insumos.forEach(function (i) {
      var base = numAR(document.querySelector("[data-ins='" + i.id + "']").value);
      var sim = document.querySelector("[data-sim='" + i.id + "']");
      var aum = sim ? +sim.value : 0;
      if (sim) document.querySelector("[data-simv='" + i.id + "']").textContent = "+" + aum + "%";
      precioIns[i.id] = base * (1 + aum / 100);
    });
    var obj = numAR(document.getElementById("g-obj").value) || 30;
    var malos = 0, sumaPct = 0, mejor = null, mejorGan = -Infinity;

    productos.forEach(function (p, idx) {
      var costo = 0;
      Object.keys(p.receta).forEach(function (k) { costo += p.receta[k] * precioIns[k]; });
      var pv = numAR(document.querySelector("[data-pv='" + idx + "']").value);
      var porc = pv ? costo / pv * 100 : 0;
      var ganancia = pv - costo;
      sumaPct += porc;
      if (ganancia > mejorGan) { mejorGan = ganancia; mejor = p.corto; }
      var tr = tabla.children[idx];
      tabla.querySelector("[data-c='" + idx + "']").textContent = pesos(costo);
      tabla.querySelector("[data-pc='" + idx + "']").textContent = pct(porc);
      var st = tabla.querySelector("[data-st='" + idx + "']");
      if (porc > obj) {
        malos++;
        tr.classList.add("bad");
        st.innerHTML = "<span class='pill-bad'>Revisar</span><small>Sugerido: " + pesos(redondear100(costo / (obj / 100))) + "</small>";
      } else {
        tr.classList.remove("bad");
        st.innerHTML = "<span class='pill-ok'>En objetivo</span>";
      }
    });

    document.getElementById("g-k1").textContent = malos + " de " + productos.length;
    document.getElementById("g-k2").textContent = pct(sumaPct / productos.length);
    document.getElementById("g-k3").textContent = mejor;
  }

  document.getElementById("demo").addEventListener("input", calcular);
  calcular();
})();
