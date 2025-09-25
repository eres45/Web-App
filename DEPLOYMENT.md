# Deployment Guide - Scalable Web App

This guide covers different deployment options for the Scalable Web App built for the Frontend Developer Internship assignment.

## Quick Deployment Options

### 1. Local Development

```bash
# Clone the repository
git clone <repository-url>
cd scalable-web-app

# Run setup script
chmod +x setup.sh
./setup.sh

# Start the application
npm run dev
```

### 2. Docker Deployment

```bash
# Build and run with Docker Compose
docker-compose up --build

# Access the application
# Frontend: http://localhost:3000
# Backend: http://localhost:5000
```

### 3. Production Deployment

#### Frontend (Netlify/Vercel)

**Netlify:**
```bash
# Build the frontend
cd frontend
npm run build

# Deploy to Netlify
npm install -g netlify-cli
netlify deploy --prod --dir=build
```

**Vercel:**
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
cd frontend
vercel --prod
```

#### Backend (Heroku/Railway/Render)

**Heroku:**
```bash
# Create Heroku app
heroku create taskflow-api

# Set environment variables
heroku config:set NODE_ENV=production
heroku config:set MONGODB_URI=<your-mongodb-atlas-uri>
heroku config:set JWT_SECRET=<your-jwt-secret>

# Deploy
git subtree push --prefix backend heroku main
```

**Railway:**
```bash
# Install Railway CLI
npm install -g @railway/cli

# Login and deploy
railway login
railway init
railway add
railway deploy
```

## Environment Configuration

### Backend Environment Variables

```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/taskflow
JWT_SECRET=your-super-secret-jwt-key-make-it-complex
JWT_EXPIRE=24h
```

### Frontend Environment Variables

```env
REACT_APP_API_URL=https://your-api-domain.com/api
REACT_APP_APP_NAME=TaskFlow
REACT_APP_VERSION=1.0.0
```

## Database Setup

### MongoDB Atlas (Recommended for Production)

1. Create account at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a new cluster
3. Create database user
4. Whitelist IP addresses
5. Get connection string
6. Update `MONGODB_URI` in environment variables

### Local MongoDB

```bash
# Install MongoDB
# macOS
brew install mongodb-community

# Ubuntu
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
sudo apt-get install -y mongodb-org

# Start MongoDB
sudo systemctl start mongod
```

## Performance Optimization

### Frontend Optimizations

```bash
# Analyze bundle size
cd frontend
npm install -g webpack-bundle-analyzer
npm run build
npx webpack-bundle-analyzer build/static/js/*.js
```

### Backend Optimizations

```javascript
// Add to server.js for production
if (process.env.NODE_ENV === 'production') {
  // Enable gzip compression
  const compression = require('compression');
  app.use(compression());
  
  // Serve static files
  app.use(express.static(path.join(__dirname, '../frontend/build')));
  
  // Handle React routing
  app.get('*', (req, res) => {
    res.sendFile(path.resolve(__dirname, '../frontend/build/index.html'));
  });
}
```

## SSL Certificate

### Let's Encrypt (Free)

```bash
# Install Certbot
sudo apt-get install certbot

# Get certificate
sudo certbot certonly --standalone -d yourdomain.com

# Auto-renewal
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

### Nginx Configuration

```nginx
server {
    listen 80;
    server_name yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl;
    server_name yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    # Frontend
    location / {
        root /var/www/taskflow/frontend/build;
        try_files $uri $uri/ /index.html;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

## Monitoring Setup

### PM2 Process Manager

```bash
# Install PM2
npm install -g pm2

# Create ecosystem file
# ecosystem.config.js
module.exports = {
  apps: [{
    name: 'taskflow-api',
    script: './backend/server.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'development'
    },
    env_production: {
      NODE_ENV: 'production',
      PORT: 5000
    }
  }]
};

# Start with PM2
pm2 start ecosystem.config.js --env production
pm2 save
pm2 startup
```

### Health Checks

```bash
# Check backend health
curl http://localhost:5000/api/health

# Check frontend
curl http://localhost:3000

# Monitor with PM2
pm2 monit
```

## Backup Strategy

### Database Backup

```bash
# MongoDB backup script
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
mongodump --uri="$MONGODB_URI" --out="/backup/mongodb_$DATE"
```

### Automated Backups

```bash
# Add to crontab
0 2 * * * /path/to/backup-script.sh
```

## Security Checklist

- [ ] Environment variables secured
- [ ] HTTPS enabled
- [ ] JWT secrets are complex and unique
- [ ] Database access restricted
- [ ] Rate limiting enabled
- [ ] Input validation implemented
- [ ] CORS properly configured
- [ ] Security headers added
- [ ] Dependencies updated
- [ ] Logs monitored

## Troubleshooting

### Common Issues

**Frontend not loading:**
```bash
# Check if build exists
ls frontend/build

# Rebuild
cd frontend && npm run build
```

**Backend API errors:**
```bash
# Check logs
tail -f backend/logs/combined.log

# Check database connection
mongo "mongodb://localhost:27017/taskflow"
```

**CORS errors:**
```javascript
// Update CORS configuration in server.js
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? ['https://yourdomain.com'] 
    : ['http://localhost:3000'],
  credentials: true
}));
```

## Performance Monitoring

### Setup Monitoring

```bash
# Install monitoring tools
npm install --save express-prometheus-metrics
npm install --save express-status-monitor
```

### Grafana + Prometheus (Advanced)

```yaml
# docker-compose.monitoring.yml
version: '3.8'
services:
  prometheus:
    image: prom/prometheus
    ports:
      - "9090:9090"
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml

  grafana:
    image: grafana/grafana
    ports:
      - "3001:3000"
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=admin
```

## Cost Optimization

### Free Tier Resources

- **Frontend:** Netlify/Vercel (Free)
- **Backend:** Railway/Render (Free tier available)
- **Database:** MongoDB Atlas (Free tier: 512MB)
- **Monitoring:** Uptime Robot (Free)
- **SSL:** Let's Encrypt (Free)

### Estimated Monthly Costs

| Service | Free Tier | Paid Tier |
|---------|-----------|-----------|
| Netlify | 100GB bandwidth | $19/month |
| MongoDB Atlas | 512MB storage | $9/month |
| Heroku | 550 dyno hours | $7/month |
| **Total** | **$0** | **$35/month** |

---

**Note:** This deployment guide provides multiple options suitable for different environments, from development to production scale. Choose the option that best fits your requirements and budget.

For the internship assignment demonstration, local development or free tier deployments are recommended.
