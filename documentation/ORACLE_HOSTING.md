# RLC on Oracle Cloud Always Free

Update (29 December 2026): the owner could not complete Oracle signup, so
RLC will start on **Render's free tier** (no card; sleeps when idle) using
the `render.yaml` blueprint in the repo root, database on **Aiven**.
Oracle Always Free below remains the always-on upgrade path for later.

Always Free allowance (checked 29 Dec 2026): Ampere A1 up to 2 OCPUs /
12 GB RAM, 200 GB storage, 10 TB/month outbound. Oracle may reclaim
instances idle for 7 days, and limits can change — keep backups and the
deployment portable (see DEPLOYMENT.md).

## Step 1 — Create the Oracle account (owner only)

1. Sign up at oracle.com/cloud/free. A card is required for identity
   verification; Always Free resources are not charged. **Never share card
   details or passwords in chat.**
2. **Home region cannot be changed later.** Choose the closest to
   Bangladesh with A1 capacity, e.g. Singapore or Mumbai.
3. After signup you also get a 30-day trial — ignore paid-sized resources;
   stay inside Always Free limits so nothing is deleted/charged at trial end.

## Step 2 — Create the server

- Compute → Instances → Create instance.
- Image: **Ubuntu 24.04**. Shape: **VM.Standard.A1.Flex, 2 OCPUs, 12 GB**
  (the full Always Free A1 allowance in one machine).
- Add your SSH public key (generate one; keep the private key private).
- Note the public IP address.

## Step 3 — Open web ports in Oracle

Networking → Virtual Cloud Network → Security Lists → default list:
add ingress rules for TCP **80** and **443** from 0.0.0.0/0.
(SSH 22 is open by default.) Ubuntu's own firewall is handled by setup.sh.

## Step 4 — Install RLC

SSH in as `ubuntu`, then:

```bash
git clone https://github.com/gurachan/rohingya-language-centre.git
bash rohingya-language-centre/deploy/oracle/setup.sh
```

This installs Node.js 22 and Caddy, clones the app to `/opt/rlc`, and
registers `rlc` + `caddy` systemd services.

## Step 5 — Secrets and database (owner, on the server only)

Create `/opt/rlc/.env` from `.env.example` with the Aiven connection
details and a strong `JWT_SECRET`. Do this in the SSH session, never in
chat or Git. Then, per DEPLOYMENT.md order:

1. Back up the Aiven database.
2. `cd /opt/rlc && node server/run-migration.js 011_add_latin_transliteration.sql`
3. `sudo systemctl start rlc caddy`
4. Verify `http://<server-ip>/api/v1`, home/dictionary pages, and
   English/Hanifi/Latin search.

## Step 6 — Domain + HTTPS

Register the domain (open decision, target `rohingyalanguagecentre.org`),
point its DNS A record at the server IP, put the domain in
`/etc/caddy/Caddyfile` instead of `:80`, and restart Caddy — HTTPS is
automatic.

## Updates

```bash
cd /opt/rlc && sudo git pull && sudo npm ci --omit=dev && sudo systemctl restart rlc
```

Run any new migration before restarting, per DEPLOYMENT.md.
