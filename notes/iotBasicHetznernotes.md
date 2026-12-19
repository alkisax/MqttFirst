## namecheap

Type A Record
Host iot-basic
Value 49.12.76.128
TTL Automatic

```bash
nslookup iot-basic.portfolio-projects.space
```

## NGINX

```nginx
server {
    server_name iot-basic.portfolio-projects.space;

    location / {
        proxy_pass http://127.0.0.1:3022;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
    }

    listen 80;
}
```

## hetzner

```bash
cd /var/www
mkdir iotBasic
cd iotBasic
git clone git@github.com:alkisax/MqttFirst.git .

cd /var/www/iotBasic/backend
npm install
npm run build

cd /var/www/iotBasic/frontend
npm install
nano .env
# VITE_API_URL=https://iot-basic.portfolio-projects.space
npm run build

cd /var/www/iotBasic/backend
pm2 start build/server.js --name iot-basic

nano /etc/nginx/sites-available/iot-basic.portfolio-projects.space

ln -s /etc/nginx/sites-available/iot-basic.portfolio-projects.space /etc/nginx/sites-enabled/
nginx -t
systemctl reload nginx
certbot --nginx -d iot-basic.portfolio-projects.space
nginx -t && systemctl reload nginx
curl https://iot-basic.portfolio-projects.space/health
pm2 save
pm2 restart iot-basic

openssl x509 -in /etc/letsencrypt/live/iot-basic.portfolio-projects.space/chain.pem -noout -subject -issuer
openssl s_client -connect 127.0.0.1:8883 -servername iot-basic.portfolio-projects.space -verify_hostname iot-basic.portfolio-projects.space -verify_return_error -brief </dev/null
ufw allow 8883/tcp
```

## one line deploy
https://iot-basic.portfolio-projects.space

```bash
ssh root@49.12.76.128
```

```bash
cd /var/www/iotBasic \
&& git pull origin main \
&& cd backend && npm install && npm run build \
&& cd ../frontend && npm install && npm run build \
&& cd ../backend \
&& pm2 restart iot-basic --update-env \
&& nginx -t && systemctl reload nginx \
&& sleep 3 \
&& curl -f https://iot-basic.portfolio-projects.space/health \
&& echo \
&& echo "✓ IoT Basic deploy OK"
```

```bash
pm2 flush iot-basic
pm2 logs iot-basic --lines 50
```