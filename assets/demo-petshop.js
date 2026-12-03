/* Demo Pet shop: recompra de alimento y suelto vs. bolsa (datos ficticios) */
(function () {
  var tabla = document.getElementById("p-tabla");
  if (tabla) {
    var clientes = [
      { cliente: "Laura",  mascota: "Toby",   tipo: "perro grande",  kg: 15,  precio: 58000, g: 400, hace: 35 },
      { cliente: "Martín", mascota: "Luna",   tipo: "perra mediana", kg: 15,  precio: 58000, g: 250, hace: 20 },
      { cliente: "Sofía",  mascota: "Michi",  tipo: "gato",          kg: 7.5, precio: 34000, g: 70,  hace: 100 },
      { cliente: "Jorge",  mascota: "Rocky",  tipo: "perro grande",  kg: 20,  precio: 74000, g: 500, hace: 42 },
      { cliente: "Ana",    mascota: "Pelusa", tipo: "gata",          kg: 3,   precio: 16000, g: 60,  hace: 30 }
    ];

    clientes.forEach(function (c, i) {
      var tr = document.createElement("tr");
      tr.innerHTML =
        "<td>" + c.cliente + " · " + c.mascota + "<small>" + c.tipo + "</small></td>" +
        "<td class='n' data-label='Bolsa'>" + c.kg.toLocaleString("es-AR") + " kg<small>" + pesos(c.precio) + "</small></td>" +
        "<td class='n' data-label='Come por día'><span class='money' data-suf='g'><input inputmode='numeric' data-g='" + i + "' value='" + c.g + "' aria-label='Gramos por día de " + c.mascota + "'></span></td>" +
        "<td class='n' data-label='Compró hace'><span class='money' data-suf='días'><input inputmode='numeric' data-h='" + i + "' value='" + c.hace + "' aria-label='Días desde la última compra de " + c.cliente + "' style='padding-right:46px'></span></td>" +
        "<td class='n' data-label='Le quedan' data-q='" + i + "'></td>" +
        "<td data-label='Qué hacer' data-st='" + i + "'></td>";
      tabla.appendChild(tr);
    });

    var recompra = function () {
      var hoy = 0, semana = 0, asegurar = 0;
      clientes.forEach(function (c, i) {
        var g = numAR(tabla.querySelector("[data-g='" + i + "']").value);
        var h = numAR(tabla.querySelector("[data-h='" + i + "']").value);
        var dura = g > 0 ? Math.floor(c.kg * 1000 / g) : 0;
        var quedan = dura - h;
        var tr = tabla.children[i], st = tabla.querySelector("[data-st='" + i + "']");
        tabla.querySelector("[data-q='" + i + "']").textContent =
          quedan < 0 ? "Se terminó hace " + (-quedan) + " d" : quedan + (quedan === 1 ? " día" : " días");
        tr.classList.remove("bad", "warn");
        if (quedan < 0) {
          hoy++; asegurar += c.precio; tr.classList.add("bad");
          st.innerHTML = "<span class='pill-bad'>Escribir hoy</span><small>¿Compró en otro lado?</small>";
        } else if (quedan <= 3) {
          hoy++; asegurar += c.precio; tr.classList.add("bad");
          st.innerHTML = "<span class='pill-bad'>Escribir hoy</span><small>Ofrecer reservarle la bolsa</small>";
        } else if (quedan <= 10) {
          semana++; asegurar += c.precio; tr.classList.add("warn");
          st.innerHTML = "<span class='pill-warn'>Esta semana</span><small>Tener su bolsa en stock</small>";
        } else {
          st.innerHTML = "<span class='pill-ok'>Al día</span>";
        }
      });
      document.getElementById("p-k1").textContent = hoy;
      document.getElementById("p-k2").textContent = semana;
      document.getElementById("p-k3").textContent = pesos(asegurar);
    };
    document.getElementById("demo-recompra").addEventListener("input", recompra);
    recompra();
  }

  var suelto = document.getElementById("demo-suelto");
  if (suelto) {
    var $ = function (id) { return document.getElementById(id); };
    var comparar = function () {
      var costo = numAR($("s-costo").value), kg = numAR($("s-kg").value);
      var pb = numAR($("s-pbolsa").value), pkg = numAR($("s-pkg").value);
      var merma = numAR($("s-merma").value);
      if (!costo || !kg || !pb || !pkg) return;
      var kgVendibles = kg * (1 - merma / 100);
      var ingresoSuelto = kgVendibles * pkg;
      var ga = pb - costo, gb = ingresoSuelto - costo;
      $("s-ga").textContent = pesos(ga);
      $("s-ma").textContent = pct(ga / pb * 100) + " de margen";
      $("s-gb").textContent = pesos(gb);
      $("s-mb").textContent = pct(gb / ingresoSuelto * 100) + " de margen · " + (Math.round(kgVendibles * 10) / 10).toLocaleString("es-AR") + " kg vendibles";
      $("s-a").classList.toggle("win", ga > gb);
      $("s-b").classList.toggle("win", gb > ga);
      var dif = Math.abs(gb - ga);
      $("s-msg").innerHTML = gb > ga
        ? "Vendiendo suelto ganás <b>" + pesos(dif) + " más por bolsa</b>. Si fraccionás 20 bolsas por mes, son <b>" + pesos(dif * 20) + "</b> extra."
        : "Con estos números <b>conviene la bolsa cerrada</b>: fraccionar te deja " + pesos(dif) + " menos por bolsa. Revisá el precio por kilo.";
    };
    suelto.addEventListener("input", comparar);
    comparar();
  }
})();
