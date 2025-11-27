FROM nginx:alpine

# Copiar los archivos de build de Flutter
COPY build /usr/share/nginx/html

# Copiar configuración nginx con proxy
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]