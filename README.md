# 🍅 Pomodoro

[![CI](https://github.com/whaixiao/App-Pomodoro/actions/workflows/ci.yml/badge.svg)](https://github.com/whaixiao/App-Pomodoro/actions/workflows/ci.yml)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)

**[▶ Probar la demo](https://whaixiao.github.io/App-Pomodoro/)**

Temporizador Pomodoro minimalista y preciso, hecho con **HTML, CSS y JavaScript puro**, sin dependencias ni paso de build.

<p align="center"><img src="docs/screenshots/pomodoro.png" alt="Temporizador Pomodoro en marcha con 2 de 4 pomodoros del ciclo completados" width="420"></p>

## ✨ Características

- **Tiempo exacto**: se calcula a partir de la hora de fin y no sumando segundos con `setInterval`. Así no se retrasa aunque el navegador ralentice las pestañas en segundo plano.
- **Ciclos automáticos**: al acabar un pomodoro pasa al descanso corto, y cada 4 pomodoros al descanso largo. Unos puntos muestran el progreso del ciclo.
- **Inicio automático opcional** de la siguiente sesión.
- **Estadísticas del día**: pomodoros completados y minutos de enfoque. Se reinician cada día.
- **Ajustes personalizables** en un `<dialog>` nativo: duraciones, frecuencia del descanso largo, sonido e inicio automático. Se guardan en `localStorage`.
- **Avisos**: sonido generado con la Web Audio API (sin archivos de audio) y notificación del escritorio si la pestaña está en segundo plano.
- **Tarea actual**: un campo para anotar en qué estás trabajando.
- **Anillo de progreso** en SVG, con un color distinto para cada modo, y el tiempo restante en el título de la pestaña.
- **Atajos de teclado**: `Espacio` para iniciar o pausar, `R` para reiniciar y `S` para saltar.
- **Accesible**: pestañas con roles ARIA, mensajes con `aria-live`, foco visible y respeto a `prefers-reduced-motion`.
- **Tema negro puro**, ideal para pantallas OLED.

## 🚀 Uso

No requiere instalación: **abre `index.html` con doble clic** en cualquier navegador moderno.

También se puede publicar gratis con **GitHub Pages** (*Settings → Pages → Deploy from a branch → `main` / root*).

> Las notificaciones del escritorio requieren servir la página por `http(s)` (por ejemplo, con GitHub Pages o `npx serve`). Con `file://` el resto de la app funciona igual.

## 🏗️ Estructura

```
index.html        # Marcado semántico
css/styles.css    # Estilos (variables CSS por modo, responsive)
js/timer.js       # Lógica pura: ciclos, tiempo restante, formato, validación de ajustes
js/app.js         # Interfaz: estado, DOM, sonido, notificaciones, atajos
tests/            # Tests de la lógica con node:test
```

La lógica (`timer.js`) no toca el DOM. Por eso se puede probar en Node y el mismo archivo se carga en el navegador como script clásico, lo que permite que la app funcione abriéndola directamente desde el disco.

## 🧪 Tests

```bash
node --test tests/*.test.js
```

GitHub Actions los ejecuta en cada push y pull request.

## 🤝 Contribuciones

1. Haz un fork del proyecto.
2. Crea una rama (`git checkout -b feature/NuevaCaracteristica`).
3. Haz commit de tus cambios (`git commit -m 'Añade nueva característica'`).
4. Sube la rama (`git push origin feature/NuevaCaracteristica`).
5. Abre un pull request.
