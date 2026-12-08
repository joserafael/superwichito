# ⚡ Súper Wichito al Rescate ⚡

Juego 3D en el navegador hecho con **Three.js** y **Vite** donde **Luis Manuel (Súper Wichito)** protege un puente de peces gigantes inquietos con la ayuda del **Tío Comandante**.

👉 **[¡Jugar ahora en GitHub Pages!](https://joserafael.github.io/superwichito/)**

---

## 📸 Capturas de pantalla

| Pantalla de inicio | Cinemática de transformación |
| :---: | :---: |
| ![Pantalla de inicio](docs/screenshots/inicio.png) | ![Cinemática de transformación](docs/screenshots/transformacion.png) |

### Jugabilidad en el puente 3D

![Jugabilidad en el puente 3D](docs/screenshots/juego.png)

---

## 🎮 ¿De qué trata?

¡Alerta en el puente! Peces gigantes están muy inquietos y se acercan sin parar. Para detenerlos:

1. **Recarga tu energía** recogiendo comida venezolana enviada por el Tío Comandante:
   - 🫓 **Arepa** (+35 Energía)
   - 🥞 **Cachapa** (+40 Energía)
   - 🧀 **Tequeño** (+30 Energía)
   - 🥟 **Empanada** (+35 Energía)
   - 🍛 **Plato de Almuerzo** (+70 Energía, +3 puntos de comida)
   - 🍲 **Sopa** (+65 Energía, +3 puntos de comida)
2. **Calma a los peces** disparando tu rayo de luz (consume energía) mientras avanzas por oleadas.

---

## 🕹️ Controles

| Acción | Tecla / Entrada |
| :--- | :--- |
| Mover | `W` `A` `S` `D` o Flechas |
| Saltar | `Espacio` |
| Rayo de Luz | `Clic` o `E` |

---

## 🛠️ Tecnologías

- [Three.js](https://threejs.org/) (`^0.170.0`) para el entorno 3D
- [Vite](https://vite.dev/) (`^6.0.0`) para desarrollo y empaquetado
- HTML5 / CSS3 / JavaScript (ES Modules)

---

## 💻 Desarrollo local

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev

# Compilar para producción
npm run build

# Previsualizar el build de producción
npm run preview
```

---

## 🚀 Despliegue

El proyecto se despliega automáticamente a **GitHub Pages** mediante GitHub Actions (`.github/workflows/deploy.yml`) cada vez que se hace `push` a la rama `main`.
