# Guardias App

Aplicación para la gestión de guardias, dockerizada y lista para desplegar.

## Prerrequisitos

Asegúrate de tener instalados los siguientes componentes en tu sistema:

- [Docker](https://docs.docker.com/get-docker/)
- [Docker Compose](https://docs.docker.com/compose/install/)
- [Git](https://git-scm.com/downloads)

## Instalación y Despliegue

Sigue estos pasos para descargar y ejecutar la aplicación:

1.  **Clonar el repositorio:**

    ```bash
    git clone https://github.com/joseroyo3/guardias-dockerized/
    cd Guardias_App
    ```

2.  **Iniciar la aplicación con Docker Compose:**

    ```bash
    docker-compose up -d --build
    ```

    Este comando descargará las imágenes necesarias, construirá los contenedores y levantará la aplicación en segundo plano.

3.  **Acceder a la aplicación:**

    Una vez que los contenedores estén corriendo, puedes acceder a la aplicación web en tu navegador:

    - **Frontend:** [http://localhost:2026](http://localhost:2026)
    - **API Backend:** [http://localhost:3002](http://localhost:3002)

## Estructura del Proyecto

- `backend/`: Código fuente de la API (Node.js).
- `frontend/`: Archivos estáticos de la aplicación web (Flutter Web).
- `database/`: Scripts de inicialización y datos de la base de datos (PostgreSQL).
- `docker-compose.yml`: Configuración para orquestar los servicios (Base de datos, API, Web).

## Comandos Útiles

- **Ver logs de los contenedores:**
  ```bash
  docker-compose logs -f
  ```

- **Detener la aplicación:**
  ```bash
  docker-compose down
  ```

- **Reiniciar un servicio específico (ej. api):**
  ```bash
  docker-compose restart api
  ```
# Guardias_App
