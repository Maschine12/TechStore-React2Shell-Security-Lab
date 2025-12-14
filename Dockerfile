# Dockerfile para Next.js - Laboratorio RCE
# Imagen base Node.js 20 Alpine

FROM node:20-alpine

WORKDIR /app

# Instalar dependencias del sistema para mejor compatibilidad
RUN apk add --no-cache libc6-compat

# Copiar archivos de dependencias primero (mejor cache de Docker)
COPY package*.json ./

# Instalar dependencias
RUN npm install

# El codigo fuente se monta como volumen en desarrollo
# (no se copia aqui para permitir hot-reload)

# Exponer puerto 3000
EXPOSE 3000

# Variables de entorno para desarrollo
ENV NEXT_TELEMETRY_DISABLED=1
ENV CHOKIDAR_USEPOLLING=true
ENV WATCHPACK_POLLING=true

# Comando de desarrollo
CMD ["npm", "run", "dev"]
