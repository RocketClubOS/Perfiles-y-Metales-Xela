/*
 * Pixel de Meta de Perfiles y Metales Xela.
 * Se carga en las paginas publicas. NO se carga en rewards, encuesta, unete-al-equipo
 * ni data-deletion, porque ahi las personas escriben datos personales.
 *
 * Eventos:
 *   PageView - cada pagina vista
 *   Contact  - al tocar un enlace de WhatsApp (solo el producto del boton, nunca el mensaje)
 *   Lead     - lo manda js/ordenar.js cuando alguien guarda su perfil en Cotizar
 * No se envian nombres, telefonos, direcciones, montos ni precios.
 */
(function () {
    "use strict";
    var PIXEL_ID = "2283114072419848";

    var local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
    if (local) {
        // En una computadora de desarrollo no se manda nada a Meta; solo se anota para revisarlo.
        window.fbq = function () {
            (window.__fbqLog = window.__fbqLog || []).push([].slice.call(arguments));
        };
    } else {
        // Codigo base oficial de Meta.
        !function(f,b,e,v,n,t,s)
        {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
        n.callMethod.apply(n,arguments):n.queue.push(arguments)};
        if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
        n.queue=[];t=b.createElement(e);t.async=!0;
        t.src=v;s=b.getElementsByTagName(e)[0];
        s.parentNode.insertBefore(t,s)}(window, document,'script',
        'https://connect.facebook.net/en_US/fbevents.js');
    }

    // Sin lectura automatica de formularios ni de botones: solo los eventos de arriba.
    window.fbq("set", "autoConfig", false, PIXEL_ID);
    window.fbq("init", PIXEL_ID);
    window.fbq("track", "PageView");

    document.addEventListener("click", function (event) {
        var link = event.target.closest && event.target.closest('a[href*="wa.me/"]');
        if (!link) { return; }
        // El nombre del producto sale del texto del boton ("Consultar precio de tubos por WhatsApp").
        // El enlace puede llevar un mensaje con datos del cliente, asi que nunca se lee.
        var label = link.getAttribute("aria-label") || "";
        var match = label.match(/^Consultar precio de (.+) por WhatsApp$/i);
        window.fbq("track", "Contact", {
            content_name: (match ? match[1] : document.title).slice(0, 100)
        });
    }, true);
})();
