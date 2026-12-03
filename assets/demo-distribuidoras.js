/* Demo Distribuidoras: ganancia real por cliente (datos ficticios) */
(function () {
  var tabla = document.getElementById("d-tabla");
  if (!tabla) return;

  var clientes = [
    { nombre: "Supermercado Norte",      ventas: 9000000, desc: 8,  plazo: 45, entregas: 12, flete: 18000 },
    { nombre: "Almacén Don José",        ventas: 1800000, desc: 0,  plazo: 7,  entregas: 4,  flete: 9000 },
    { nombre: "Kiosco Centro",           ventas: 600000,  desc: 0,  plazo: 0,  entregas: 4,  flete: 9000 },
    { nombre: "Autoservicio La Esquina", ventas: 3500000, desc: 3,  plazo: 30, entregas: 8,  flete: 12000 },
    { nombre: "Mayorista Sur",           ventas: 6000000, desc: 10, plazo: 60, entregas: 4,  flete: 25000 }
  ];

  clientes.forEach(function (c, i) {
    var tr = document.createElement("tr");
    tr.innerHTML =
      "<td>" + c.nombre + "<small>" + c.entregas + " entregas por mes</small></td>" +
      "<td class='n' data-label='Compra por mes'>" + pesos(c.ventas) + "</td>" +
      "<td class='n' data-label='Descuento'><span class='money' data-suf='%'><input inputmode='decimal' data-d='" + i + "' value='" + c.desc + "' aria-label='Descuento de " + c.nombre + "' style='width:80px'></span></td>" +
      "<td class='n' data-label='Paga a'><span class='money' data-suf='días'><input inputmode='numeric' data-p='" + i + "' value='" + c.plazo + "' aria-label='Plazo de pago de " + c.nombre + "' style='width:96px;padding-right:46px'></span></td>" +
      "<td class='n' data-label='Ganancia real' data-g='" + i + "'></td>" +
      "<td data-label='Estado' data-st='" + i + "'></td>";
    tabla.appendChild(tr);
  });

  function calcular() {
    var mb = numAR(document.getElementById("d-mb").value) / 100;
    var obj = numAR(document.getElementById("d-obj").value);
    var tasa = +document.getElementById("d-tasa").value / 100;
    var aumF = +document.getElementById("d-flete").value / 100;
    document.getElementById("d-tv").textContent = (tasa * 100).toLocaleString("es-AR") + "%";
    document.getElementById("d-fv").textContent = "+" + Math.round(aumF * 100) + "%";

    var malos = 0, total = 0, mejor = null, mejorG = -Infinity;
    clientes.forEach(function (c, i) {
      var d = numAR(tabla.querySelector("[data-d='" + i + "']").value) / 100;
      var p = numAR(tabla.querySelector("[data-p='" + i + "']").value);
      var bruto = c.ventas * (mb - d);
      var financiero = c.ventas * tasa * (p / 30);
      var flete = c.entregas * c.flete * (1 + aumF);
      var g = bruto - financiero - flete;
      var porc = g / c.ventas * 100;
      total += g;
      if (porc > mejorG) { mejorG = porc; mejor = c.nombre; }
      var tr = tabla.children[i], st = tabla.querySelector("[data-st='" + i + "']");
      tabla.querySelector("[data-g='" + i + "']").innerHTML = pesos(g) + "<small>" + pct(porc) + " de lo que compra</small>";
      tr.classList.remove("bad", "warn");
      if (g < 0) {
        malos++; tr.classList.add("bad");
        st.innerHTML = "<span class='pill-bad'>Perdés plata</span><small>Renegociar condiciones</small>";
      } else if (porc < obj) {
        malos++; tr.classList.add("warn");
        st.innerHTML = "<span class='pill-warn'>Revisar</span><small>" + motivo(c, d, p, mb, tasa) + "</small>";
      } else {
        st.innerHTML = "<span class='pill-ok'>Rentable</span>";
      }
    });
    document.getElementById("d-k1").textContent = malos + " de " + clientes.length;
    document.getElementById("d-k2").textContent = pesos(total);
    document.getElementById("d-k3").textContent = mejor + " · " + pct(mejorG);
  }

  // Qué pesa más en la caída de margen de ese cliente
  function motivo(c, d, p, mb, tasa) {
    var pesoDesc = d, pesoPlazo = tasa * p / 30, pesoFlete = c.entregas * c.flete / c.ventas;
    var max = Math.max(pesoDesc, pesoPlazo, pesoFlete);
    if (max === pesoPlazo) return "El plazo de pago se come el margen";
    if (max === pesoDesc) return "El descuento es muy alto";
    return "El flete pesa mucho para lo que compra";
  }

  document.getElementById("demo").addEventListener("input", calcular);
  calcular();
})();
