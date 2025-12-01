#!/bin/bash

# Script de instalación para VPS
# Ejecutar como: bash deploy.sh

set -e

echo "=== Instalando dependencias del sistema ==="
sudo apt update
sudo apt install -y curl git nginx certbot python3-certbot-nginx

echo "=== Instalando Node.js 20.x ==="
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

echo "=== Verificando instalaciones ==="
node --version
npm --version

echo "=== Instalando PM2 globalmente ==="
sudo npm install -g pm2

echo "=== Creando directorio de la aplicación ==="
sudo mkdir -p /var/www/damemiip
sudo chown -R $USER:$USER /var/www/damemiip

echo "=== Instalación completada ==="
echo "Ahora copia los archivos del proyecto a /var/www/damemiip"
