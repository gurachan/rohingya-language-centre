#!/usr/bin/env bash
# RLC Oracle Always Free server setup (Ubuntu 24.04, Ampere A1).
# Run once as the default ubuntu user:  bash setup.sh
# It installs Node.js 22, Caddy, clones the repo, and registers services.
# Secrets are NOT handled here: create /opt/rlc/.env yourself afterwards.
set -euo pipefail

sudo apt-get update
sudo apt-get install -y curl git ufw

# Node.js 22 LTS
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs

# Caddy (reverse proxy + automatic HTTPS)
sudo apt-get install -y debian-keyring debian-archive-keyring apt-transport-https
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | sudo gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | sudo tee /etc/apt/sources.list.d/caddy-stable.list
sudo apt-get update && sudo apt-get install -y caddy

# App user + code
sudo useradd --system --home /opt/rlc --shell /usr/sbin/nologin rlc || true
sudo git clone https://github.com/gurachan/rohingya-language-centre.git /opt/rlc || sudo git -C /opt/rlc pull
cd /opt/rlc && sudo npm ci --omit=dev
sudo chown -R rlc:rlc /opt/rlc

# Services
sudo cp deploy/oracle/rlc.service /etc/systemd/system/rlc.service
sudo cp deploy/oracle/Caddyfile /etc/caddy/Caddyfile
sudo systemctl daemon-reload
sudo systemctl enable rlc caddy

# Firewall (also open 80/443 in the Oracle security list — see ORACLE_HOSTING.md)
sudo ufw allow OpenSSH
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw --force enable

echo "Done. Next: create /opt/rlc/.env (see .env.example), then:"
echo "  sudo systemctl start rlc caddy"
