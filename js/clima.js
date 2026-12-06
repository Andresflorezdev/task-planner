const weatherDegrees = document.querySelector("#weatherDegrees");
const weatherCondition = document.querySelector("#weatherCondition");
const weatherIcon = document.querySelector("#weatherIcon");
const weatherTime = document.querySelector("#weatherTime");
const weatherLocation = document.querySelector("#weatherLocation");
const weatherLocationButton = document.querySelector("#weatherLocationButton");
const weatherMessage = document.querySelector("#weatherMessage");

const ubicacionMedellin = {
    latitude: 6.2442,
    longitude: -75.5812,
    label: 'Medellín'
};

let ubicacionClimaActual = ubicacionMedellin;
let zonaHorariaClima = Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Bogota';
let hayDatosClima = false;

const condicionesClima = {
    0: { label: 'Despejado', dayIcon: 'bi-sun-fill', nightIcon: 'bi-moon-stars-fill' },
    1: { label: 'Mayormente despejado', dayIcon: 'bi-cloud-sun-fill', nightIcon: 'bi-cloud-moon-fill' },
    2: { label: 'Parcialmente nublado', dayIcon: 'bi-cloud-sun-fill', nightIcon: 'bi-cloud-moon-fill' },
    3: { label: 'Nublado', dayIcon: 'bi-cloud-fill', nightIcon: 'bi-cloud-fill' },
    45: { label: 'Niebla', dayIcon: 'bi-cloud-fog-fill', nightIcon: 'bi-cloud-fog-fill' },
    48: { label: 'Niebla', dayIcon: 'bi-cloud-fog-fill', nightIcon: 'bi-cloud-fog-fill' },
    51: { label: 'Llovizna ligera', dayIcon: 'bi-cloud-drizzle-fill', nightIcon: 'bi-cloud-drizzle-fill' },
    53: { label: 'Llovizna moderada', dayIcon: 'bi-cloud-drizzle-fill', nightIcon: 'bi-cloud-drizzle-fill' },
    55: { label: 'Llovizna intensa', dayIcon: 'bi-cloud-drizzle-fill', nightIcon: 'bi-cloud-drizzle-fill' },
    56: { label: 'Llovizna helada', dayIcon: 'bi-cloud-drizzle-fill', nightIcon: 'bi-cloud-drizzle-fill' },
    57: { label: 'Llovizna helada', dayIcon: 'bi-cloud-drizzle-fill', nightIcon: 'bi-cloud-drizzle-fill' },
    61: { label: 'Lluvia ligera', dayIcon: 'bi-cloud-rain-fill', nightIcon: 'bi-cloud-rain-fill' },
    63: { label: 'Lluvia moderada', dayIcon: 'bi-cloud-rain-fill', nightIcon: 'bi-cloud-rain-fill' },
    65: { label: 'Lluvia intensa', dayIcon: 'bi-cloud-rain-heavy-fill', nightIcon: 'bi-cloud-rain-heavy-fill' },
    66: { label: 'Lluvia helada', dayIcon: 'bi-cloud-rain-fill', nightIcon: 'bi-cloud-rain-fill' },
    67: { label: 'Lluvia helada intensa', dayIcon: 'bi-cloud-rain-heavy-fill', nightIcon: 'bi-cloud-rain-heavy-fill' },
    71: { label: 'Nieve ligera', dayIcon: 'bi-cloud-snow-fill', nightIcon: 'bi-cloud-snow-fill' },
    73: { label: 'Nieve moderada', dayIcon: 'bi-cloud-snow-fill', nightIcon: 'bi-cloud-snow-fill' },
    75: { label: 'Nieve intensa', dayIcon: 'bi-cloud-snow-fill', nightIcon: 'bi-cloud-snow-fill' },
    77: { label: 'Granos de nieve', dayIcon: 'bi-cloud-snow-fill', nightIcon: 'bi-cloud-snow-fill' },
    80: { label: 'Chubascos ligeros', dayIcon: 'bi-cloud-rain-fill', nightIcon: 'bi-cloud-rain-fill' },
    81: { label: 'Chubascos moderados', dayIcon: 'bi-cloud-rain-fill', nightIcon: 'bi-cloud-rain-fill' },
    82: { label: 'Chubascos intensos', dayIcon: 'bi-cloud-rain-heavy-fill', nightIcon: 'bi-cloud-rain-heavy-fill' },
    85: { label: 'Nieve ligera', dayIcon: 'bi-cloud-snow-fill', nightIcon: 'bi-cloud-snow-fill' },
    86: { label: 'Nieve intensa', dayIcon: 'bi-cloud-snow-fill', nightIcon: 'bi-cloud-snow-fill' },
    95: { label: 'Tormenta', dayIcon: 'bi-cloud-lightning-rain-fill', nightIcon: 'bi-cloud-lightning-rain-fill' },
    96: { label: 'Tormenta con granizo', dayIcon: 'bi-cloud-lightning-rain-fill', nightIcon: 'bi-cloud-lightning-rain-fill' },
    99: { label: 'Tormenta intensa con granizo', dayIcon: 'bi-cloud-lightning-rain-fill', nightIcon: 'bi-cloud-lightning-rain-fill' }
};

function actualizarRelojClima() {
    weatherTime.textContent = new Intl.DateTimeFormat('es-CO', {
        timeZone: zonaHorariaClima,
        hour: 'numeric',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
    }).format(new Date());
}

function mostrarMensajeClima(mensaje, esError) {
    weatherMessage.textContent = mensaje;
    weatherMessage.classList.toggle('text-danger', esError);
}

async function actualizarClima(ubicacion) {
    const parametros = new URLSearchParams({
        latitude: String(ubicacion.latitude),
        longitude: String(ubicacion.longitude),
        current: 'temperature_2m,weather_code,is_day',
        timezone: 'auto'
    });

    try {
        const respuesta = await fetch(`https://api.open-meteo.com/v1/forecast?${parametros.toString()}`);
        if (!respuesta.ok) {
            throw new Error(`Open-Meteo respondió con estado ${respuesta.status}.`);
        }

        const datos = await respuesta.json();
        const climaActual = datos.current;
        if (!climaActual || !Number.isFinite(climaActual.temperature_2m) || !Number.isFinite(climaActual.weather_code)) {
            throw new TypeError('La respuesta de Open-Meteo no contiene datos actuales válidos.');
        }

        if (typeof datos.timezone === 'string' && datos.timezone) {
            zonaHorariaClima = datos.timezone;
        }

        const codigoClima = Number(climaActual.weather_code);
        const condicion = condicionesClima[codigoClima];
        const esDeDia = climaActual.is_day !== 0;

        weatherDegrees.textContent = `${Math.round(climaActual.temperature_2m)}°`;
        weatherCondition.textContent = condicion ? condicion.label : 'Clima variable';
        weatherIcon.className = `bi ${condicion ? (esDeDia ? condicion.dayIcon : condicion.nightIcon) : 'bi-cloud-sun'} weather-icon`;
        weatherLocation.textContent = ubicacion.label;
        ubicacionClimaActual = ubicacion;
        hayDatosClima = true;
        actualizarRelojClima();
        mostrarMensajeClima('', false);
    } catch (error) {
        console.error('No fue posible actualizar el clima.', error);
        const mensaje = hayDatosClima
            ? 'No se pudo actualizar el clima; se conservan los últimos datos.'
            : 'No se pudo cargar el clima. Comprueba tu conexión.';
        mostrarMensajeClima(mensaje, true);
    }
}

function manejarErrorUbicacion(error) {
    const mensajesError = {
        1: 'No se concedió permiso para consultar la ubicación.',
        2: 'El dispositivo no pudo determinar la ubicación.',
        3: 'Se agotó el tiempo para obtener la ubicación.'
    };
    const mensaje = mensajesError[error.code] || 'No se pudo consultar la ubicación.';

    console.warn(mensaje, error);
    mostrarMensajeClima(`${mensaje} Se mantiene ${ubicacionClimaActual.label}.`, true);
}

async function obtenerNombreUbicacion(latitude, longitude) {
    const parametros = new URLSearchParams({
        latitude: String(latitude),
        longitude: String(longitude),
        localityLanguage: 'es'
    });
    const controller = new AbortController();
    const timeoutId = setTimeout(function () {
        controller.abort();
    }, 5000);

    try {
        const respuesta = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?${parametros.toString()}`,
            { signal: controller.signal }
        );
        if (!respuesta.ok) {
            throw new Error(`El servicio de geocodificación respondió con estado ${respuesta.status}.`);
        }

        const datos = await respuesta.json();
        const localidad = datos.city || datos.locality || datos.principalSubdivision;
        if (typeof localidad !== 'string' || !localidad) {
            throw new TypeError('La respuesta de geocodificación no contiene una localidad válida.');
        }

        return datos.countryName ? `${localidad}, ${datos.countryName}` : localidad;
    } finally {
        clearTimeout(timeoutId);
    }
}

function solicitarUbicacionClima() {
    if (window.isSecureContext === false) {
        mostrarMensajeClima('La ubicación requiere una conexión HTTPS o abrir la aplicación en localhost.', true);
        return;
    }

    if (!navigator.geolocation) {
        mostrarMensajeClima('Este navegador no permite consultar la ubicación. Se mantiene Medellín.', true);
        return;
    }

    weatherLocationButton.disabled = true;
    weatherLocationButton.querySelector('span').textContent = 'Buscando ubicación...';
    mostrarMensajeClima('Esperando permiso de ubicación...', false);

    navigator.geolocation.getCurrentPosition(
        async function (posicion) {
            const ubicacion = {
                latitude: posicion.coords.latitude,
                longitude: posicion.coords.longitude,
                label: 'Ubicación actual'
            };

            let nombreUbicacionDisponible = true;
            try {
                ubicacion.label = await obtenerNombreUbicacion(ubicacion.latitude, ubicacion.longitude);
            } catch (error) {
                nombreUbicacionDisponible = false;
                console.warn('No fue posible identificar el nombre de la ubicación.', error);
            }

            ubicacionClimaActual = ubicacion;
            weatherLocationButton.querySelector('span').textContent = 'Actualizar mi ubicación';
            await actualizarClima(ubicacion);
            if (!nombreUbicacionDisponible) {
                mostrarMensajeClima('No se pudo identificar la ciudad; se conservan tus coordenadas.', true);
            }
            weatherLocationButton.disabled = false;
        },
        function (error) {
            manejarErrorUbicacion(error);
            weatherLocationButton.querySelector('span').textContent = 'Usar mi ubicación';
            weatherLocationButton.disabled = false;
        },
        {
            enableHighAccuracy: false,
            timeout: 10000,
            maximumAge: 300000
        }
    );
}

weatherLocationButton.addEventListener('click', solicitarUbicacionClima);
actualizarRelojClima();
actualizarClima(ubicacionClimaActual);
setInterval(actualizarRelojClima, 1000);
setInterval(function () {
    actualizarClima(ubicacionClimaActual);
}, 60 * 60 * 1000);
