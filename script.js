/**
 * JAVASCRIPT PARA EL MENÚ HAMBURGUESA
 * 
 * Este archivo maneja la funcionalidad del menú de navegación móvil:
 * - Abrir y cerrar el menú cuando se hace clic en el botón hamburguesa
 * - Cerrar el menú automáticamente cuando se hace clic en un enlace
 * - Cerrar el menú cuando se hace clic fuera de él
 * - Actualizar atributos de accesibilidad (aria-label, aria-expanded)
 */

// IIFE (Immediately Invoked Function Expression): Función que se ejecuta inmediatamente
// Esto evita que las variables se mezclen con el scope global del navegador
(function() {
    // 'use strict': Activa el modo estricto de JavaScript
    // Esto ayuda a detectar errores comunes y hace el código más seguro
    'use strict';

    // ============================================
    // OBTENER ELEMENTOS DEL DOM (Document Object Model)
    // ============================================
    
    // getElementById: Busca un elemento por su ID y lo almacena en una constante
    // botonHamburguesa: El botón con tres líneas que abre/cierra el menú en móviles
    const botonHamburguesa = document.getElementById('boton-hamburguesa');
    
    // menuNavegacion: El contenedor del menú de navegación que se muestra/oculta
    const menuNavegacion = document.getElementById('menu-navegacion');
    
    // querySelectorAll: Busca todos los elementos que tengan la clase 'enlace-nav'
    // Esto encuentra todos los enlaces del menú (Inicio, Sobre Nosotros, etc.)
    const enlacesNav = document.querySelectorAll('.enlace-nav');

    // ============================================
    // FUNCIÓN PARA ABRIR/CERRAR EL MENÚ
    // ============================================
    
    /**
     * toggleMenu: Alterna el estado del menú (abierto/cerrado)
     * 
     * ¿Qué hace?
     * 1. Agrega o quita la clase 'activo' al botón y al menú
     * 2. Actualiza los atributos de accesibilidad para lectores de pantalla
     */
    function toggleMenu() {
        // classList.toggle: Si la clase 'activo' existe, la quita; si no existe, la agrega
        // Esto permite alternar entre abierto y cerrado con una sola función
        botonHamburguesa.classList.toggle('activo');
        menuNavegacion.classList.toggle('activo');
        
        // ============================================
        // ACTUALIZAR ATRIBUTOS DE ACCESIBILIDAD
        // ============================================
        
        // Los atributos aria-* ayudan a los lectores de pantalla a entender el estado del menú
        // aria-label: Describe qué hace el botón
        // aria-expanded: Indica si el menú está expandido (abierto) o no
        
        // Verificar si el menú está activo (abierto)
        if (botonHamburguesa.classList.contains('activo')) {
            // Si está activo, el menú está abierto
            botonHamburguesa.setAttribute('aria-label', 'Cerrar menú');
            botonHamburguesa.setAttribute('aria-expanded', 'true');  // true = abierto
        } else {
            // Si no está activo, el menú está cerrado
            botonHamburguesa.setAttribute('aria-label', 'Abrir menú');
            botonHamburguesa.setAttribute('aria-expanded', 'false');  // false = cerrado
        }
    }

    // ============================================
    // EVENT LISTENER PARA EL BOTÓN HAMBURGUESA
    // ============================================
    
    // Verificar que el botón existe antes de agregar el event listener
    // Esto previene errores si el elemento no se encuentra en el HTML
    if (botonHamburguesa) {
        // addEventListener: Escucha eventos (en este caso, 'click')
        // Cuando el usuario hace clic en el botón, ejecuta la función toggleMenu
        botonHamburguesa.addEventListener('click', toggleMenu);
    }

    // ============================================
    // CERRAR EL MENÚ AL HACER CLIC EN UN ENLACE
    // ============================================
    
    // forEach: Itera sobre cada elemento del array/enodoList
    // En este caso, recorre todos los enlaces del menú
    enlacesNav.forEach(function(enlace) {
        // Agregar un event listener a cada enlace
        enlace.addEventListener('click', function() {
            // Cuando se hace clic en un enlace, cerrar el menú automáticamente
            // Esto mejora la experiencia de usuario en móviles
            
            // Remover la clase 'activo' del botón y del menú para cerrarlo
            botonHamburguesa.classList.remove('activo');
            menuNavegacion.classList.remove('activo');
            
            // Actualizar los atributos de accesibilidad indicando que el menú está cerrado
            botonHamburguesa.setAttribute('aria-label', 'Abrir menú');
            botonHamburguesa.setAttribute('aria-expanded', 'false');
        });
    });

    // ============================================
    // CERRAR EL MENÚ AL HACER CLIC FUERA DE ÉL
    // ============================================
    
    // Agregar un event listener al documento completo (toda la página)
    // Esto captura cualquier clic en cualquier parte de la página
    document.addEventListener('click', function(event) {
        // event: Objeto que contiene información sobre el evento (dónde se hizo clic, etc.)
        
        // contains(): Verifica si un elemento contiene a otro elemento
        // esClickEnMenu: true si el clic fue dentro del menú de navegación
        const esClickEnMenu = menuNavegacion.contains(event.target);
        
        // esClickEnBoton: true si el clic fue en el botón hamburguesa
        const esClickEnBoton = botonHamburguesa.contains(event.target);
        
        // Si el clic NO fue dentro del menú Y NO fue en el botón Y el menú está abierto
        // Entonces cerrar el menú (el usuario hizo clic fuera)
        if (!esClickEnMenu && 
            !esClickEnBoton && 
            menuNavegacion.classList.contains('activo')) {
            // Llamar a toggleMenu para cerrar el menú
            toggleMenu();
        }
    });

// Fin de la IIFE - los paréntesis al final () ejecutan la función inmediatamente
})();

