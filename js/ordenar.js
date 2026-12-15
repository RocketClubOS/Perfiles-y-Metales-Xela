(function () {
    var PHONE = "50248649231";
    var SHIPPABLE = "Puerta estampada";
    var CART_KEY = "xela_carrito";
    var API = ["localhost", "127.0.0.1"].indexOf(window.location.hostname) >= 0
        ? "http://127.0.0.1:5000"
        : "https://perfiles-y-metales-xela-backend.onrender.com";

    var form = document.getElementById("order-form");
    var list = document.getElementById("cart-list");
    var empty = document.getElementById("cart-empty");
    var jump = document.getElementById("cart-jump");
    var ship = document.getElementById("o-ship");
    var addressField = document.getElementById("o-address-field");
    var address = document.getElementById("o-address");
    var place = document.getElementById("o-place");
    var town = document.getElementById("o-town");
    var department = document.getElementById("o-department");
    var errorBox = document.getElementById("o-error");
    var status = document.getElementById("o-status");
    var whatsapp = document.getElementById("o-whatsapp");
    var send = document.getElementById("o-send");

    var cart = loadCart();
    // Reused while the same order is being retried, so it is not saved twice.
    var requestId = "";

    function loadCart() {
        try {
            var saved = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
            return Array.isArray(saved) ? saved.filter(function (item) {
                return item && typeof item.producto === "string";
            }).slice(0, 30) : [];
        } catch (error) {
            return [];
        }
    }

    function saveCart() {
        requestId = "";
        try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (error) { /* private mode */ }
    }

    function newRequestId() {
        var bytes = new Uint8Array(16);
        window.crypto.getRandomValues(bytes);
        return Array.prototype.map.call(bytes, function (b) {
            return ("0" + b.toString(16)).slice(-2);
        }).join("");
    }

    function syncDelivery() {
        var allowed = cart.length > 0 && cart.every(function (item) { return item.producto === SHIPPABLE; });
        ship.disabled = !allowed;
        if (!allowed && ship.checked) { form.elements.entrega.value = "PICKUP"; }
        addressField.hidden = !ship.checked;
        address.required = ship.checked;
        place.hidden = !ship.checked;
        town.required = ship.checked;
        department.required = ship.checked;
    }

    function field(labelText, input) {
        var label = document.createElement("label");
        label.className = "quote-field";
        label.append(labelText, input);
        return label;
    }

    function cartRow(item, index) {
        var row = document.createElement("li");
        row.className = "cart-row";

        var name = document.createElement("strong");
        name.textContent = item.producto;

        var detail = document.createElement("input");
        detail.type = "text";
        detail.maxLength = 120;
        detail.value = item.detalle || "";
        detail.placeholder = item.producto === SHIPPABLE ? "Ej. medida, diseño, color" : "Ej. medida, calibre, color";
        detail.addEventListener("input", function () { item.detalle = detail.value; saveCart(); });

        var quantity = document.createElement("input");
        quantity.type = "number";
        quantity.min = "1";
        quantity.max = "999";
        quantity.step = "1";
        quantity.required = true;
        quantity.value = item.cantidad;
        quantity.addEventListener("input", function () {
            item.cantidad = parseInt(quantity.value, 10) || 0;
            saveCart();
            syncCount();
        });

        var remove = document.createElement("button");
        remove.type = "button";
        remove.className = "quote-remove";
        remove.textContent = "Quitar";
        remove.setAttribute("aria-label", "Quitar " + item.producto);
        remove.addEventListener("click", function () {
            cart.splice(index, 1);
            saveCart();
            render();
        });

        row.append(name, field("Detalle", detail), field("Cantidad", quantity), remove);
        return row;
    }

    function syncCount() {
        var units = cart.reduce(function (sum, item) { return sum + (item.cantidad || 0); }, 0);
        jump.textContent = "Ver carrito (" + units + ")";
        jump.hidden = !cart.length;
    }

    function render() {
        list.replaceChildren.apply(list, cart.map(cartRow));
        empty.hidden = cart.length > 0;
        syncCount();
        syncDelivery();
    }

    function add(product) {
        status.textContent = "";
        whatsapp.hidden = true;
        errorBox.hidden = true;
        var existing = cart.filter(function (item) { return item.producto === product && !item.detalle; })[0];
        if (existing) {
            existing.cantidad = Math.min((existing.cantidad || 0) + 1, 999);
        } else if (cart.length < 30) {
            cart.push({producto: product, detalle: "", cantidad: 1});
        }
        saveCart();
        render();
    }

    function showError(text) {
        errorBox.textContent = text;
        errorBox.hidden = false;
    }

    function message(order, number) {
        var lines = ["Hola, quiero cotizar mi pedido " + number + ":"];
        order.items.forEach(function (item, index) {
            var detail = item.detalle ? " - " + item.detalle : "";
            lines.push((index + 1) + ". " + item.cantidad + " x " + item.producto + detail);
        });
        lines.push("Nombre: " + order.cliente_nombre);
        lines.push("Teléfono: " + order.cliente_telefono);
        lines.push(order.tipo_entrega === "DELIVERY"
            ? "Envío por Guatex a: " + [order.direccion_entrega, order.municipio, order.departamento].join(", ")
            : "Paso a recogerlo al local.");
        if (order.notas) { lines.push("Notas: " + order.notas); }
        return lines.join("\n");
    }

    document.getElementById("shop-grid").addEventListener("click", function (event) {
        var button = event.target.closest("button[data-product]");
        if (!button) { return; }
        add(button.dataset.product);
        button.textContent = "Agregado ✓";
        window.setTimeout(function () { button.textContent = "Agregar"; }, 1200);
    });

    form.addEventListener("change", function () { syncDelivery(); });
    form.addEventListener("input", function () { requestId = ""; errorBox.hidden = true; });

    form.addEventListener("submit", function (event) {
        event.preventDefault();
        var phone = document.getElementById("o-phone").value.replace(/\D/g, "");
        if (!cart.length) { showError("Agregá al menos un producto."); return; }
        if (phone.length < 8) { showError("Escribí un teléfono de al menos 8 dígitos."); return; }

        requestId = requestId || newRequestId();
        var order = {
            solicitud_id: requestId,
            cliente_nombre: document.getElementById("o-name").value.trim(),
            cliente_telefono: phone,
            tipo_entrega: ship.checked ? "DELIVERY" : "PICKUP",
            direccion_entrega: ship.checked ? address.value.trim() : "",
            municipio: ship.checked ? town.value.trim() : "",
            departamento: ship.checked ? department.value : "",
            notas: document.getElementById("o-notes").value.trim(),
            items: cart.map(function (item) {
                return {producto: item.producto, detalle: (item.detalle || "").trim(), cantidad: item.cantidad};
            })
        };
        var number = "WEB-" + requestId.slice(0, 6).toUpperCase();
        var link = "https://wa.me/" + PHONE + "?text=" + encodeURIComponent(message(order, number));

        // Both at once: WhatsApp needs the click, and keepalive lets the
        // request finish even if the phone jumps to the WhatsApp app.
        window.open(link, "_blank", "noopener");
        whatsapp.href = link;
        whatsapp.hidden = false;
        send.disabled = true;
        status.textContent = "Registrando tu pedido…";

        fetch(API + "/api/web/orders", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(order),
            keepalive: true
        }).then(function (response) {
            return response.json().then(function (data) {
                if (!response.ok || !data.ok) { throw new Error(data.message || ""); }
                cart = [];
                saveCart();
                render();
                form.reset();
                syncDelivery();
                status.textContent = "Listo: tu pedido " + data.numero
                    + " quedó registrado. Mandá también el mensaje de WhatsApp.";
            });
        }).catch(function (error) {
            status.textContent = (error.message && error.name === "Error" ? error.message + " " : "")
                + "No pudimos registrarlo en la tienda. Mandanos el mensaje por WhatsApp para atenderte.";
        }).then(function () {
            send.disabled = false;
        });
    });

    render();
})();
