# Dockerfile
# Estágio 1: Construir a aplicação React
FROM node:18-alpine AS builder

WORKDIR /app

# Instalar dependências do sistema
RUN apk add --no-cache python3 make g++

# Copiar arquivos de configuração do package
COPY package*.json ./

# Instalar dependências
RUN npm ci --only=production

# Copiar o restante dos arquivos
COPY . .

# Construir a aplicação
RUN npm run build

# Estágio 2: Servir os arquivos estáticos com Nginx
FROM nginx:alpine

# Instalar dependências adicionais
RUN apk add --no-cache curl

# Criar diretório para SSL
RUN mkdir -p /etc/nginx/ssl

# Copiar os arquivos estáticos do estágio de construção
COPY --from=builder /app/build /usr/share/nginx/html

# Copiar configuração personalizada do Nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copiar script para verificar saúde
COPY healthcheck.sh /healthcheck.sh
RUN chmod +x /healthcheck.sh

# Expor portas
EXPOSE 80
EXPOSE 443

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD /healthcheck.sh

# Iniciar o Nginx
CMD ["nginx", "-g", "daemon off;"]