(function () {
    var PHONE = "50248649231";
    var SHIPPABLE = "Puerta estampada";
    var API = ["localhost", "127.0.0.1"].indexOf(window.location.hostname) >= 0
        ? "http://127.0.0.1:5000"
        : "https://perfiles-y-metales-xela-backend.onrender.com";

    var form = document.getElementById("order-form");
    var step1 = document.getElementById("o-step1");
    var step2 = document.getElementById("o-step2");
    var done = document.getElementById("o-done");
    var error1 = document.getElementById("o-error1");
    var error2 = document.getElementById("o-error2");
    var ship = document.getElementById("o-ship");
    var status = document.getElementById("o-status");
    var doneTitle = document.getElementById("o-done-title");
    var whatsapp = document.getElementById("o-whatsapp");
    var send = document.getElementById("o-send");
    var saved = document.getElementById("o-saved");

    // The same number for saving the data and asking for the quote: one record.
    var requestId = "";

    // Wakes the server while the person types, so their data is saved fast.
    fetch(API + "/health", {mode: "no-cors"}).catch(function () {});

    function value(id) {
        return document.getElementById(id).value.trim();
    }

    function phoneDigits() {
        return value("o-phone").replace(/\D/g, "");
    }

    function selected() {
        return Array.prototype.map.call(
            form.querySelectorAll("input[name=producto]:checked"),
            function (box) { return box.value; });
    }

    function newRequestId() {
        var bytes = new Uint8Array(16);
        window.crypto.getRandomValues(bytes);
        return Array.prototype.map.call(bytes, function (b) {
            return ("0" + b.toString(16)).slice(-2);
        }).join("");
    }

    function showError(box, text) {
        box.textContent = text;
        box.hidden = false;
    }

    function show(step) {
        step1.hidden = step !== step1;
        step2.hidden = step !== step2;
        step.scrollIntoView({block: "start"});
    }

    function profileComplete() {
        var fields = step1.querySelectorAll("input, select");
        for (var i = 0; i < fields.length; i++) {
            if (!fields[i].reportValidity()) { return false; }
        }
        if (phoneDigits().length < 8) {
            showError(error1, "Escribí un teléfono de al menos 8 dígitos.");
            return false;
        }
        return true;
    }

    function request(delivery, products) {
        requestId = requestId || newRequestId();
        return {
            solicitud_id: requestId,
            cliente_nombre: value("o-name"),
            cliente_telefono: phoneDigits(),
            tipo_entrega: delivery,
            direccion_entrega: value("o-address"),
            municipio: value("o-town"),
            departamento: value("o-department"),
            items: products.map(function (name) { return {producto: name}; })
        };
    }

    function save(order) {
        // keepalive lets the request finish even if the phone leaves the page.
        return fetch(API + "/api/web/orders", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(order),
            keepalive: true
        }).then(function (response) {
            return response.json().then(function (data) {
                if (!response.ok || !data.ok) { throw new Error(data.message || ""); }
                return data;
            });
        });
    }

    function reason(error) {
        return error.message && error.name === "Error" ? error.message + " " : "";
    }

    // "Guardar": the store receives the contact right away, products or not.
    function next() {
        if (!profileComplete()) { return; }
        saved.textContent = "Guardando tus datos…";
        show(step2);
        save(request("PICKUP", [])).then(function () {
            saved.textContent = "Listo: guardamos tus datos.";
            if (window.fbq) { window.fbq("track", "Lead"); }  // Pixel de Meta: sin ningun dato de la persona
        }).catch(function (error) {
            saved.textContent = reason(error)
                + "No pudimos guardar tus datos todavía. Al presionar Cotizar se vuelven a enviar.";
        });
    }

    function syncDelivery() {
        var products = selected();
        var allowed = products.length === 1 && products[0] === SHIPPABLE;
        ship.disabled = !allowed;
        if (!allowed) { ship.checked = false; }
    }

    function message(order, number) {
        return [
            "Hola, quiero cotizar (" + number + ").",
            "Nombre: " + order.cliente_nombre,
            "Teléfono: " + order.cliente_telefono,
            "Dirección: " + [order.direccion_entrega, order.municipio, order.departamento].join(", "),
            "Me interesa: " + order.items.map(function (item) { return item.producto; }).join(", "),
            order.tipo_entrega === "DELIVERY" ? "Entrega: envío por Guatex" : "Entrega: paso a recoger a la tienda"
        ].join("\n");
    }

    document.getElementById("o-next").addEventListener("click", next);
    document.getElementById("o-back").addEventListener("click", function () { show(step1); });
    form.addEventListener("change", syncDelivery);
    form.addEventListener("input", function (event) {
        // Another phone number is another person: it gets its own record.
        if (event.target.id === "o-phone") { requestId = ""; }
        error1.hidden = true;
        error2.hidden = true;
    });

    form.addEventListener("submit", function (event) {
        event.preventDefault();
        // Pressing Enter on the first step only moves forward.
        if (step2.hidden) { next(); return; }
        var products = selected();
        var delivery = form.elements.entrega.value;
        if (!products.length) { showError(error2, "Marcá al menos un producto."); return; }
        if (!delivery) { showError(error2, "Elegí si lo recogés o querés envío."); return; }

        var order = request(delivery, products);
        var number = "WEB-" + requestId.slice(0, 6).toUpperCase();
        var link = "https://wa.me/" + PHONE + "?text=" + encodeURIComponent(message(order, number));

        // Both at once: WhatsApp needs the click, and keepalive lets the
        // request finish even if the phone jumps to the WhatsApp app.
        window.open(link, "_blank", "noopener");
        whatsapp.href = link;
        send.disabled = true;
        form.hidden = true;
        done.hidden = false;
        done.scrollIntoView({block: "start"});
        doneTitle.textContent = "Enviando tu solicitud…";
        status.textContent = "";

        save(order).then(function (data) {
            doneTitle.textContent = "¡Gracias! Recibimos tu solicitud";
            status.textContent = "Nuestro equipo de ventas y asesoría se pondrá en contacto con vos en breve. "
                + "Tu número es " + data.numero + ".";
        }).catch(function (error) {
            form.hidden = false;
            doneTitle.textContent = "No pudimos registrar tu solicitud";
            status.textContent = reason(error)
                + "Mandanos el mensaje por WhatsApp para atenderte.";
        }).then(function () {
            send.disabled = false;
        });
    });

    syncDelivery();
})();
