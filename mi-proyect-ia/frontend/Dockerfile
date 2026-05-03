# ── ETAPA 1: Build ──────────────────────────────────────
FROM node:20-alpine AS builder

WORKDIR /app

# Copia dependencias primero (mejor caché)
COPY package*.json ./
RUN npm install

# Copia el resto del código
COPY . .

# Variable de entorno para que apunte al backend en Docker
ENV VITE_API_URL=http://localhost:8080

RUN npm run build

# ── ETAPA 2: Servidor nginx ──────────────────────────────
FROM nginx:alpine

# Copia el build al servidor
COPY --from=builder /app/dist /usr/share/nginx/html

# Copia configuración de nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]