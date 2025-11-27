FROM node:18-alpine

WORKDIR /app

# Copiar package.json primero para cachear dependencias
COPY package*.json ./

# Instalar dependencias
RUN npm install

# Copiar el resto de la aplicación
COPY . .

# Exponer puerto
EXPOSE 3002

# Comando para iniciar la aplicación
CMD ["node", "server.js"]