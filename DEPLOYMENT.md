# Paradise Made Easy - Deployment Guide

**Comprehensive guide for deploying Paradise Made Easy to production environments**

---

## Table of Contents

1. [Overview](#overview)
2. [Prerequisites](#prerequisites)
3. [Deployment Options](#deployment-options)
4. [Manus Platform Deployment (Recommended)](#manus-platform-deployment-recommended)
5. [Self-Hosted Deployment](#self-hosted-deployment)
6. [Environment Configuration](#environment-configuration)
7. [Database Setup](#database-setup)
8. [File Storage Configuration](#file-storage-configuration)
9. [Security Checklist](#security-checklist)
10. [Performance Optimization](#performance-optimization)
11. [Monitoring and Logging](#monitoring-and-logging)
12. [Backup and Recovery](#backup-and-recovery)
13. [Troubleshooting](#troubleshooting)
14. [Post-Deployment Checklist](#post-deployment-checklist)

---

## Overview

Paradise Made Easy is a full-stack web application built with React, Express, tRPC, and MySQL. This guide covers deployment to production environments with emphasis on security, performance, and reliability.

### Architecture Summary

The application consists of three main components that must be deployed and configured:

**Frontend (Client):** React 19 application built with Vite, served as static files with client-side routing. The frontend communicates with the backend exclusively through tRPC endpoints.

**Backend (Server):** Express 4 server running Node.js 22+ that handles tRPC API requests, authentication via Manus OAuth, database operations through Drizzle ORM, and file storage operations with S3-compatible services.

**Database:** MySQL 8.0+ or TiDB-compatible database for persistent data storage, including user profiles, trip information, itineraries, RSVPs, and photo galleries.

---

## Prerequisites

Before deploying, ensure you have the following ready and accessible:

### Required Accounts and Services

**Manus Platform Account** (if using Manus deployment): Sign up at [https://manus.im](https://manus.im) to access managed hosting, automatic OAuth configuration, built-in S3 storage, and integrated database provisioning.

**MySQL Database** (if self-hosting): MySQL 8.0+ or TiDB instance with administrative access for schema creation and migration. Minimum recommended specifications include 2GB RAM, 10GB storage, and support for InnoDB engine.

**S3-Compatible Storage** (if self-hosting): AWS S3, DigitalOcean Spaces, Cloudflare R2, or MinIO for file uploads. You will need access keys, secret keys, bucket name, and endpoint URL.

**Domain Name** (optional but recommended): Custom domain for production deployment with DNS management access for CNAME/A record configuration.

### Development Environment

Ensure your local development environment meets these requirements before proceeding:

**Node.js 22.13.0 or higher:** Verify with `node --version`. Download from [nodejs.org](https://nodejs.org) if needed.

**pnpm package manager:** Install globally with `npm install -g pnpm` if not already installed.

**Git:** For version control and deployment workflows. Verify with `git --version`.

**Database Client:** MySQL Workbench, TablePlus, or command-line mysql client for database management and verification.

---

## Deployment Options

Choose the deployment method that best fits your needs and technical expertise.

### Option 1: Manus Platform Deployment (Recommended)

The Manus platform provides the simplest deployment path with managed infrastructure and automatic configuration.

**Advantages:**

- **One-click deployment** from the Manus dashboard with automatic environment setup
- **Automatic SSL/TLS certificates** via Let's Encrypt with auto-renewal
- **Managed database** with automatic backups and point-in-time recovery
- **Built-in S3 storage** with CDN delivery and no additional configuration
- **OAuth pre-configured** with zero setup required
- **Automatic scaling** based on traffic with load balancing
- **Free tier available** for testing and small projects

**Best for:** Quick deployment, prototyping, small to medium projects, teams without DevOps expertise.

### Option 2: Self-Hosted Deployment

Deploy to your own infrastructure for maximum control and customization.

**Supported Platforms:**

- **Cloud Providers:** AWS (EC2, ECS, Lambda), Google Cloud Platform (Compute Engine, Cloud Run), DigitalOcean (Droplets, App Platform), Azure (App Service, Container Instances)
- **Platform-as-a-Service:** Heroku, Render, Railway, Fly.io, Vercel (frontend only)
- **Container Orchestration:** Docker, Kubernetes, Docker Swarm
- **Traditional VPS:** Any Linux server with Node.js support (Ubuntu 22.04+ recommended)

**Best for:** Enterprise deployments, custom infrastructure requirements, regulatory compliance needs, high-traffic applications.

---

## Manus Platform Deployment (Recommended)

Follow these steps to deploy using the Manus platform with minimal configuration.

### Step 1: Create Checkpoint

From your development environment, create a deployment checkpoint that captures the current state of your application.

```bash
# Ensure all changes are committed
git status

# Create checkpoint via Manus CLI or UI
# In the Manus dashboard, click "Save Checkpoint"
# Or use the webdev_save_checkpoint tool
```

The checkpoint creates a snapshot of your entire application including code, dependencies, configuration, and database schema.

### Step 2: Access Manus Dashboard

Navigate to the Manus dashboard and locate your project in the project list.

1. Log in to [https://app.manus.im](https://app.manus.im)
2. Select "Paradise Made Easy" from your projects
3. Navigate to the "Checkpoints" tab
4. Find the checkpoint you just created

### Step 3: Publish to Production

Click the **Publish** button on your latest checkpoint to initiate the deployment process.

The platform will automatically:

- Build the frontend application with production optimizations
- Deploy the backend server with environment variables
- Provision and configure the database
- Set up S3 storage buckets
- Configure OAuth authentication
- Generate SSL certificates
- Assign a production URL (e.g., `paradise-made-easy.manus.space`)

Deployment typically takes 2-5 minutes depending on application size.

### Step 4: Configure Custom Domain (Optional)

To use your own domain instead of the default `.manus.space` subdomain:

1. Go to **Settings → Domains** in the Manus dashboard
2. Click **Add Custom Domain**
3. Enter your domain name (e.g., `paradisemadeeasy.com`)
4. Add the provided DNS records to your domain registrar:
   - **CNAME record:** `www` → `your-app.manus.space`
   - **A record:** `@` → `[provided IP address]`
5. Wait for DNS propagation (typically 5-60 minutes)
6. SSL certificate will be automatically provisioned

### Step 5: Verify Deployment

After deployment completes, verify that all functionality works correctly:

1. Visit your production URL
2. Test user authentication (sign in/sign out)
3. Create a test trip and verify database operations
4. Upload a test photo to verify S3 storage
5. Check the documentation page at `/docs`
6. Test RSVP functionality
7. Verify responsive design on mobile devices

### Step 6: Monitor Application

Access monitoring tools from the Manus dashboard:

- **Analytics:** View traffic, page views, and user engagement under **Dashboard → Analytics**
- **Logs:** Check application logs under **Dashboard → Logs**
- **Database:** Monitor database usage under **Database → Overview**
- **Errors:** Review error reports under **Dashboard → Errors**

---

## Self-Hosted Deployment

For self-hosted deployments, follow these detailed steps to set up infrastructure and deploy the application.

### Step 1: Server Provisioning

Provision a server with the following minimum specifications:

**Minimum Requirements:**
- **CPU:** 2 cores
- **RAM:** 4GB
- **Storage:** 20GB SSD
- **OS:** Ubuntu 22.04 LTS or later
- **Network:** Public IP address with ports 80 and 443 open

**Recommended for Production:**
- **CPU:** 4+ cores
- **RAM:** 8GB+
- **Storage:** 50GB+ SSD
- **OS:** Ubuntu 22.04 LTS
- **Network:** Load balancer with multiple instances

### Step 2: Server Setup

SSH into your server and install required dependencies:

```bash
# Update system packages
sudo apt update && sudo apt upgrade -y

# Install Node.js 22.x
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs

# Install pnpm
sudo npm install -g pnpm

# Install PM2 for process management
sudo npm install -g pm2

# Install Nginx for reverse proxy
sudo apt install -y nginx

# Install certbot for SSL certificates
sudo apt install -y certbot python3-certbot-nginx

# Verify installations
node --version  # Should show v22.x.x
pnpm --version
pm2 --version
nginx -v
```

### Step 3: Clone Repository

Clone your application repository to the server:

```bash
# Create application directory
sudo mkdir -p /var/www/paradise-made-easy
sudo chown $USER:$USER /var/www/paradise-made-easy

# Clone repository
cd /var/www/paradise-made-easy
git clone https://github.com/yourusername/paradise-made-easy.git .

# Or upload files via SCP/SFTP if not using Git
```

### Step 4: Install Dependencies

Install all required npm packages for both client and server:

```bash
# Install all dependencies
pnpm install

# Build frontend for production
cd client
pnpm build
cd ..
```

The build process creates optimized static files in `client/dist/` that will be served by Nginx.

### Step 5: Configure Environment Variables

Create a production environment file with all required configuration:

```bash
# Create .env file
nano .env
```

Add the following environment variables (replace with your actual values):

```env
# Node Environment
NODE_ENV=production

# Database Configuration
DATABASE_URL=mysql://username:password@your-db-host:3306/paradise_made_easy

# JWT Secret (generate with: openssl rand -base64 32)
JWT_SECRET=your-secure-random-jwt-secret-here

# OAuth Configuration
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://login.manus.im
VITE_APP_ID=your-manus-app-id
OWNER_OPEN_ID=your-owner-open-id
OWNER_NAME=Bertin Tshisuaka

# Application Configuration
VITE_APP_TITLE=Paradise Made Easy
VITE_APP_LOGO=/logo.svg
PORT=3000

# S3 Storage Configuration
S3_ENDPOINT=https://s3.amazonaws.com
S3_REGION=us-east-1
S3_BUCKET=paradise-made-easy-uploads
S3_ACCESS_KEY_ID=your-access-key
S3_SECRET_ACCESS_KEY=your-secret-key
S3_PUBLIC_URL=https://paradise-made-easy-uploads.s3.amazonaws.com

# LLM API Configuration (if using AI features)
BUILT_IN_FORGE_API_URL=https://api.manus.im/forge
BUILT_IN_FORGE_API_KEY=your-forge-api-key
VITE_FRONTEND_FORGE_API_KEY=your-frontend-forge-api-key
VITE_FRONTEND_FORGE_API_URL=https://api.manus.im/forge

# Analytics (optional)
VITE_ANALYTICS_ENDPOINT=https://analytics.yourdomain.com
VITE_ANALYTICS_WEBSITE_ID=your-website-id
```

**Security Note:** Never commit the `.env` file to version control. Add it to `.gitignore` and store secrets securely using a secrets manager in production.

### Step 6: Database Migration

Run database migrations to create all required tables and schema:

```bash
# Push schema to database (creates tables)
pnpm db:push

# Verify tables were created
mysql -h your-db-host -u username -p paradise_made_easy -e "SHOW TABLES;"
```

Expected tables: `users`, `trips`, `itineraries`, `rsvps`, `posts`, `comments`, `photos`

### Step 7: Configure Nginx

Set up Nginx as a reverse proxy to serve static files and proxy API requests:

```bash
# Create Nginx configuration
sudo nano /etc/nginx/sites-available/paradise-made-easy
```

Add the following configuration:

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    # Redirect HTTP to HTTPS (will be configured after SSL setup)
    # return 301 https://$server_name$request_uri;

    # Frontend static files
    root /var/www/paradise-made-easy/client/dist;
    index index.html;

    # Gzip compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;

    # API proxy
    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Frontend routing (SPA)
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

Enable the site and restart Nginx:

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/paradise-made-easy /etc/nginx/sites-enabled/

# Test configuration
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx
```

### Step 8: SSL Certificate Setup

Obtain and install SSL certificate using Let's Encrypt:

```bash
# Obtain certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Follow prompts to configure HTTPS redirect
# Select option 2 to redirect all HTTP traffic to HTTPS

# Verify auto-renewal
sudo certbot renew --dry-run
```

Certbot automatically updates your Nginx configuration to enable HTTPS and sets up auto-renewal.

### Step 9: Start Application with PM2

Use PM2 to run the application as a background service with automatic restarts:

```bash
# Start application
cd /var/www/paradise-made-easy
pm2 start server/index.ts --name paradise-made-easy --interpreter tsx

# Save PM2 configuration
pm2 save

# Set PM2 to start on boot
pm2 startup
# Follow the command output to complete startup configuration

# Monitor application
pm2 status
pm2 logs paradise-made-easy
```

PM2 provides automatic restarts on crashes, log management, and cluster mode for scaling.

### Step 10: Verify Deployment

Test all functionality to ensure the deployment is successful:

```bash
# Check application status
pm2 status

# Check Nginx status
sudo systemctl status nginx

# Test HTTP response
curl -I http://yourdomain.com

# Test HTTPS response
curl -I https://yourdomain.com

# Check application logs
pm2 logs paradise-made-easy --lines 50
```

Visit your domain and perform the same verification steps as in the Manus deployment section.

---

## Environment Configuration

Understanding and properly configuring environment variables is critical for security and functionality.

### Required Environment Variables

These variables must be set for the application to function:

| Variable | Description | Example | Required |
|----------|-------------|---------|----------|
| `NODE_ENV` | Node environment mode | `production` | Yes |
| `DATABASE_URL` | MySQL connection string | `mysql://user:pass@host:3306/db` | Yes |
| `JWT_SECRET` | Secret for signing JWT tokens | `random-32-byte-string` | Yes |
| `PORT` | Server port (default: 3000) | `3000` | No |

### OAuth Configuration

Required for user authentication via Manus OAuth:

| Variable | Description | Example | Required |
|----------|-------------|---------|----------|
| `OAUTH_SERVER_URL` | OAuth server backend URL | `https://api.manus.im` | Yes |
| `VITE_OAUTH_PORTAL_URL` | OAuth login portal URL | `https://login.manus.im` | Yes |
| `VITE_APP_ID` | Manus application ID | `your-app-id` | Yes |
| `OWNER_OPEN_ID` | Owner's Manus Open ID | `owner-open-id` | Yes |
| `OWNER_NAME` | Owner's display name | `Bertin Tshisuaka` | Yes |

### S3 Storage Configuration

Required for file uploads (photos, attachments):

| Variable | Description | Example | Required |
|----------|-------------|---------|----------|
| `S3_ENDPOINT` | S3 endpoint URL | `https://s3.amazonaws.com` | Yes |
| `S3_REGION` | S3 region | `us-east-1` | Yes |
| `S3_BUCKET` | S3 bucket name | `paradise-uploads` | Yes |
| `S3_ACCESS_KEY_ID` | S3 access key | `AKIAIOSFODNN7EXAMPLE` | Yes |
| `S3_SECRET_ACCESS_KEY` | S3 secret key | `wJalrXUtnFEMI/K7MDENG...` | Yes |
| `S3_PUBLIC_URL` | Public URL for uploaded files | `https://cdn.yourdomain.com` | No |

### Optional Configuration

Additional variables for enhanced functionality:

| Variable | Description | Example | Required |
|----------|-------------|---------|----------|
| `VITE_APP_TITLE` | Application title | `Paradise Made Easy` | No |
| `VITE_APP_LOGO` | Logo file path | `/logo.svg` | No |
| `BUILT_IN_FORGE_API_URL` | LLM API endpoint | `https://api.manus.im/forge` | No |
| `BUILT_IN_FORGE_API_KEY` | LLM API key (server) | `your-api-key` | No |
| `VITE_ANALYTICS_ENDPOINT` | Analytics endpoint | `https://analytics.com` | No |

### Generating Secure Secrets

Use these commands to generate cryptographically secure secrets:

```bash
# Generate JWT secret (32 bytes)
openssl rand -base64 32

# Generate API key (64 bytes)
openssl rand -hex 64

# Generate random password
openssl rand -base64 24
```

---

## Database Setup

Proper database configuration ensures data integrity and optimal performance.

### Database Requirements

**MySQL Version:** 8.0 or higher (or TiDB-compatible)

**Character Set:** UTF8MB4 (supports emoji and international characters)

**Collation:** utf8mb4_unicode_ci

**Storage Engine:** InnoDB (for ACID compliance and foreign key support)

### Creating the Database

If you need to create a new database:

```sql
-- Connect to MySQL
mysql -h your-db-host -u root -p

-- Create database
CREATE DATABASE paradise_made_easy
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

-- Create application user
CREATE USER 'paradise_user'@'%' IDENTIFIED BY 'secure-password-here';

-- Grant permissions
GRANT ALL PRIVILEGES ON paradise_made_easy.* TO 'paradise_user'@'%';
FLUSH PRIVILEGES;

-- Verify
SHOW DATABASES;
USE paradise_made_easy;
```

### Running Migrations

The application uses Drizzle ORM for database schema management:

```bash
# Push schema to database (creates/updates tables)
pnpm db:push

# Verify tables
mysql -h your-db-host -u paradise_user -p paradise_made_easy -e "SHOW TABLES;"
```

Expected output should show these tables:
- `users`
- `trips`
- `itineraries`
- `rsvps`
- `posts`
- `comments`
- `photos`

### Database Connection Pooling

For production, configure connection pooling to handle concurrent requests efficiently. The application automatically manages connection pooling, but you can tune these parameters:

```javascript
// In server/db.ts (if customization needed)
const pool = mysql.createPool({
  connectionLimit: 10,  // Maximum connections
  queueLimit: 0,        // Unlimited queue
  waitForConnections: true,
  connectTimeout: 10000 // 10 seconds
});
```

### Database Backup

Set up automated backups to prevent data loss:

**Automated Daily Backup Script:**

```bash
#!/bin/bash
# Save as /usr/local/bin/backup-paradise-db.sh

BACKUP_DIR="/var/backups/paradise-made-easy"
DATE=$(date +%Y%m%d_%H%M%S)
DB_NAME="paradise_made_easy"
DB_USER="paradise_user"
DB_PASS="your-password"
DB_HOST="your-db-host"

mkdir -p $BACKUP_DIR

mysqldump -h $DB_HOST -u $DB_USER -p$DB_PASS $DB_NAME | gzip > $BACKUP_DIR/backup_$DATE.sql.gz

# Keep only last 30 days of backups
find $BACKUP_DIR -name "backup_*.sql.gz" -mtime +30 -delete

echo "Backup completed: backup_$DATE.sql.gz"
```

Make executable and schedule with cron:

```bash
# Make script executable
sudo chmod +x /usr/local/bin/backup-paradise-db.sh

# Add to crontab (daily at 2 AM)
sudo crontab -e
# Add line: 0 2 * * * /usr/local/bin/backup-paradise-db.sh
```

### Restoring from Backup

To restore a database backup:

```bash
# Decompress backup
gunzip backup_20250113_020000.sql.gz

# Restore to database
mysql -h your-db-host -u paradise_user -p paradise_made_easy < backup_20250113_020000.sql

# Verify
mysql -h your-db-host -u paradise_user -p paradise_made_easy -e "SELECT COUNT(*) FROM users;"
```

---

## File Storage Configuration

Configure S3-compatible storage for user-uploaded photos and files.

### AWS S3 Setup

If using Amazon S3:

1. **Create S3 Bucket:**
   - Go to AWS Console → S3
   - Click "Create bucket"
   - Name: `paradise-made-easy-uploads`
   - Region: Choose closest to your users
   - Uncheck "Block all public access" (for public photo URLs)
   - Enable versioning (recommended)
   - Click "Create bucket"

2. **Configure CORS:**
   - Select your bucket → Permissions → CORS
   - Add configuration:

```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET", "PUT", "POST", "DELETE"],
    "AllowedOrigins": ["https://yourdomain.com"],
    "ExposeHeaders": ["ETag"]
  }
]
```

3. **Create IAM User:**
   - Go to IAM → Users → Add user
   - Name: `paradise-s3-user`
   - Access type: Programmatic access
   - Attach policy: `AmazonS3FullAccess` (or create custom policy)
   - Save access key ID and secret access key

4. **Set Environment Variables:**

```env
S3_ENDPOINT=https://s3.amazonaws.com
S3_REGION=us-east-1
S3_BUCKET=paradise-made-easy-uploads
S3_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE
S3_SECRET_ACCESS_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY
```

### Alternative Storage Providers

**DigitalOcean Spaces:**

```env
S3_ENDPOINT=https://nyc3.digitaloceanspaces.com
S3_REGION=nyc3
S3_BUCKET=paradise-uploads
S3_ACCESS_KEY_ID=your-spaces-key
S3_SECRET_ACCESS_KEY=your-spaces-secret
```

**Cloudflare R2:**

```env
S3_ENDPOINT=https://your-account-id.r2.cloudflarestorage.com
S3_REGION=auto
S3_BUCKET=paradise-uploads
S3_ACCESS_KEY_ID=your-r2-access-key
S3_SECRET_ACCESS_KEY=your-r2-secret-key
```

### CDN Configuration (Optional)

For faster global delivery, configure a CDN in front of your S3 bucket:

**CloudFront (AWS):**
1. Create CloudFront distribution
2. Origin: Your S3 bucket
3. Update `S3_PUBLIC_URL` to CloudFront URL

**Cloudflare:**
1. Add CNAME record: `cdn.yourdomain.com` → `your-bucket.s3.amazonaws.com`
2. Enable Cloudflare proxy (orange cloud)
3. Update `S3_PUBLIC_URL=https://cdn.yourdomain.com`

---

## Security Checklist

Follow these security best practices before going live.

### Application Security

- [ ] **Environment Variables:** All secrets stored in environment variables, never in code
- [ ] **JWT Secret:** Strong random secret (32+ bytes) generated with `openssl rand -base64 32`
- [ ] **HTTPS Only:** SSL/TLS certificate installed and HTTP redirects to HTTPS
- [ ] **CORS Configuration:** Restrict allowed origins to your domain only
- [ ] **Rate Limiting:** Implement rate limiting on API endpoints (use `express-rate-limit`)
- [ ] **Input Validation:** All user inputs validated and sanitized
- [ ] **SQL Injection Protection:** Using parameterized queries (Drizzle ORM handles this)
- [ ] **XSS Protection:** React escapes content by default, verify no `dangerouslySetInnerHTML`
- [ ] **CSRF Protection:** CSRF tokens implemented for state-changing operations

### Database Security

- [ ] **Strong Password:** Database user has strong, unique password
- [ ] **Least Privilege:** Database user has only required permissions
- [ ] **Network Isolation:** Database not publicly accessible (firewall rules)
- [ ] **Encrypted Connections:** SSL/TLS enabled for database connections
- [ ] **Regular Backups:** Automated daily backups configured and tested
- [ ] **Backup Encryption:** Backups encrypted at rest

### Server Security

- [ ] **Firewall Configured:** Only ports 80, 443, and SSH open
- [ ] **SSH Key Authentication:** Password authentication disabled for SSH
- [ ] **Automatic Updates:** Unattended security updates enabled
- [ ] **Fail2Ban Installed:** Protection against brute-force attacks
- [ ] **Non-Root User:** Application runs as non-root user
- [ ] **File Permissions:** Proper file permissions (644 for files, 755 for directories)

### OAuth Security

- [ ] **Redirect URIs:** Only production domain whitelisted in OAuth settings
- [ ] **State Parameter:** CSRF protection enabled in OAuth flow
- [ ] **Token Expiration:** JWT tokens have reasonable expiration time
- [ ] **Secure Cookies:** Session cookies marked as `Secure` and `HttpOnly`

### Monitoring

- [ ] **Error Tracking:** Error monitoring service configured (e.g., Sentry)
- [ ] **Log Monitoring:** Centralized logging for security events
- [ ] **Uptime Monitoring:** Service monitoring alerts configured
- [ ] **Security Scanning:** Regular vulnerability scans scheduled

---

## Performance Optimization

Optimize application performance for production workloads.

### Frontend Optimization

**Build Optimization:**

The Vite build process automatically applies these optimizations:
- Code splitting and lazy loading
- Tree shaking to remove unused code
- Minification of JavaScript and CSS
- Asset optimization (images, fonts)

**Additional Optimizations:**

```javascript
// In vite.config.ts
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom'],
          'ui-vendor': ['@radix-ui/react-dialog', '@radix-ui/react-dropdown-menu'],
        }
      }
    },
    chunkSizeWarningLimit: 1000
  }
});
```

**Image Optimization:**

- Use WebP format for photos
- Implement lazy loading for images
- Serve responsive images with `srcset`
- Compress images before upload (client-side)

### Backend Optimization

**Database Query Optimization:**

```javascript
// Use indexes for frequently queried fields
// In drizzle/schema.ts
export const trips = mysqlTable("trips", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  destination: varchar("destination", { length: 255 }).notNull(),
  // Add index for user queries
}, (table) => ({
  userIdIdx: index("userId_idx").on(table.userId),
  destinationIdx: index("destination_idx").on(table.destination),
}));
```

**Caching Strategy:**

Implement Redis caching for frequently accessed data:

```javascript
// Example caching layer
import Redis from 'ioredis';
const redis = new Redis(process.env.REDIS_URL);

// Cache trip listings
async function getCachedTrips() {
  const cached = await redis.get('trips:list');
  if (cached) return JSON.parse(cached);
  
  const trips = await db.select().from(trips);
  await redis.setex('trips:list', 300, JSON.stringify(trips)); // 5 min cache
  return trips;
}
```

**Connection Pooling:**

Ensure database connection pooling is properly configured (see Database Setup section).

### Server Configuration

**Nginx Optimization:**

```nginx
# Add to nginx configuration
http {
    # Enable gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript 
               application/x-javascript application/xml+rss 
               application/json application/javascript;
    
    # Enable HTTP/2
    listen 443 ssl http2;
    
    # Browser caching
    location ~* \.(jpg|jpeg|png|gif|ico|css|js|svg|woff|woff2)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
    
    # Connection limits
    keepalive_timeout 65;
    keepalive_requests 100;
}
```

**PM2 Cluster Mode:**

Scale application across multiple CPU cores:

```bash
# Start in cluster mode with 4 instances
pm2 start server/index.ts --name paradise-made-easy -i 4

# Or use max CPU cores
pm2 start server/index.ts --name paradise-made-easy -i max
```

### CDN Integration

Serve static assets through a CDN for global performance:

1. Configure CloudFront, Cloudflare, or Fastly
2. Point CDN to your S3 bucket or server
3. Update asset URLs to use CDN domain
4. Enable cache headers for static assets

---

## Monitoring and Logging

Set up comprehensive monitoring to track application health and performance.

### Application Monitoring

**PM2 Monitoring:**

```bash
# View real-time logs
pm2 logs paradise-made-easy

# Monitor CPU and memory
pm2 monit

# View detailed metrics
pm2 show paradise-made-easy
```

**Log Management:**

Configure PM2 to manage log rotation:

```bash
# Install PM2 log rotate module
pm2 install pm2-logrotate

# Configure rotation
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 30
pm2 set pm2-logrotate:compress true
```

### Error Tracking

Integrate Sentry for error tracking:

```bash
# Install Sentry
pnpm add @sentry/node @sentry/react
```

Configure in your application:

```javascript
// server/index.ts
import * as Sentry from '@sentry/node';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 0.1,
});

// client/src/main.tsx
import * as Sentry from '@sentry/react';

Sentry.init({
  dsn: process.env.VITE_SENTRY_DSN,
  environment: import.meta.env.MODE,
});
```

### Uptime Monitoring

Use services like UptimeRobot, Pingdom, or StatusCake:

1. Create account at monitoring service
2. Add HTTP(S) monitor for your domain
3. Configure alert notifications (email, SMS, Slack)
4. Set check interval (5 minutes recommended)

### Performance Monitoring

**Server Metrics:**

```bash
# Install monitoring tools
sudo apt install htop iotop nethogs

# Monitor in real-time
htop          # CPU and memory
iotop         # Disk I/O
nethogs       # Network usage
```

**Database Monitoring:**

```sql
-- Monitor slow queries
SET GLOBAL slow_query_log = 'ON';
SET GLOBAL long_query_time = 2;

-- View process list
SHOW FULL PROCESSLIST;

-- Check table sizes
SELECT 
  table_name,
  ROUND(((data_length + index_length) / 1024 / 1024), 2) AS "Size (MB)"
FROM information_schema.TABLES
WHERE table_schema = "paradise_made_easy"
ORDER BY (data_length + index_length) DESC;
```

---

## Backup and Recovery

Implement comprehensive backup strategies to protect against data loss.

### Automated Backup Strategy

**Database Backups:**

- **Frequency:** Daily at 2 AM (low traffic period)
- **Retention:** 30 days of daily backups
- **Location:** Off-site storage (S3, separate server)
- **Verification:** Weekly restore tests

**File Storage Backups:**

- **S3 Versioning:** Enable versioning on S3 bucket
- **Cross-Region Replication:** Replicate to secondary region
- **Lifecycle Policies:** Archive old versions to Glacier after 90 days

**Application Code Backups:**

- **Git Repository:** Primary source of truth
- **Tagged Releases:** Tag each deployment
- **Multiple Remotes:** Push to GitHub and GitLab

### Disaster Recovery Plan

**Recovery Time Objective (RTO):** 4 hours maximum downtime

**Recovery Point Objective (RPO):** Maximum 24 hours of data loss

**Recovery Procedure:**

1. **Assess Damage:** Determine scope of failure (database, server, network)
2. **Provision New Server:** Spin up replacement server if needed
3. **Restore Database:** Restore from most recent backup
4. **Deploy Application:** Deploy latest checkpoint or git tag
5. **Restore Files:** Sync S3 bucket from backup/replica
6. **Verify Functionality:** Run full test suite
7. **Update DNS:** Point domain to new server if applicable
8. **Monitor:** Watch logs and metrics closely

**Testing Recovery:**

Perform quarterly disaster recovery drills:

```bash
# Create test environment
# Restore database backup
# Deploy application
# Verify all functionality
# Document time taken and issues
```

---

## Troubleshooting

Common deployment issues and their solutions.

### Application Won't Start

**Symptom:** PM2 shows app in "errored" state

**Solutions:**

```bash
# Check logs for error details
pm2 logs paradise-made-easy --err

# Common issues:
# 1. Missing environment variables
pm2 env 0  # Check environment

# 2. Port already in use
sudo lsof -i :3000
sudo kill -9 <PID>

# 3. Database connection failed
# Verify DATABASE_URL and database accessibility
mysql -h your-db-host -u paradise_user -p

# 4. Missing dependencies
cd /var/www/paradise-made-easy
pnpm install
```

### Database Connection Errors

**Symptom:** "Error: connect ECONNREFUSED" or "Access denied"

**Solutions:**

```bash
# Test database connection
mysql -h your-db-host -u paradise_user -p paradise_made_easy

# Check firewall rules
sudo ufw status
# Ensure database port (3306) is open from your server IP

# Verify DATABASE_URL format
# Correct: mysql://user:password@host:3306/database
# Check for special characters in password (URL encode if needed)

# Check database user permissions
mysql -u root -p
SHOW GRANTS FOR 'paradise_user'@'%';
```

### File Upload Failures

**Symptom:** Photos fail to upload or return 403/404 errors

**Solutions:**

```bash
# Verify S3 credentials
aws s3 ls s3://paradise-made-easy-uploads --profile paradise

# Check bucket permissions
# Ensure bucket policy allows public read for uploaded files

# Test S3 connectivity
curl -I https://paradise-made-easy-uploads.s3.amazonaws.com

# Check CORS configuration
# Verify allowed origins include your domain

# Review application logs
pm2 logs paradise-made-easy | grep -i s3
```

### SSL Certificate Issues

**Symptom:** "Your connection is not private" or certificate errors

**Solutions:**

```bash
# Check certificate status
sudo certbot certificates

# Renew certificate manually
sudo certbot renew

# Test Nginx configuration
sudo nginx -t

# Check certificate files exist
ls -la /etc/letsencrypt/live/yourdomain.com/

# Verify DNS points to correct server
dig yourdomain.com
nslookup yourdomain.com
```

### High Memory Usage

**Symptom:** Server running out of memory, app crashes

**Solutions:**

```bash
# Check memory usage
free -h
pm2 monit

# Identify memory-hungry processes
ps aux --sort=-%mem | head

# Reduce PM2 instances
pm2 scale paradise-made-easy 2  # Reduce to 2 instances

# Add swap space (temporary solution)
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile

# Long-term: Upgrade server RAM
```

### Slow Performance

**Symptom:** Pages load slowly, API requests timeout

**Solutions:**

```bash
# Check database slow queries
mysql -u paradise_user -p -e "SELECT * FROM mysql.slow_log LIMIT 10;"

# Add database indexes (see Performance Optimization section)

# Enable query caching
# Implement Redis caching layer

# Check Nginx logs for bottlenecks
sudo tail -f /var/log/nginx/access.log

# Monitor server resources
htop
iotop

# Optimize images
# Ensure images are compressed and properly sized

# Enable CDN for static assets
```

### OAuth Authentication Fails

**Symptom:** Users can't log in, redirect errors

**Solutions:**

```bash
# Verify OAuth environment variables
echo $OAUTH_SERVER_URL
echo $VITE_OAUTH_PORTAL_URL
echo $VITE_APP_ID

# Check redirect URI configuration
# Must match exactly in Manus OAuth settings

# Review application logs
pm2 logs paradise-made-easy | grep -i oauth

# Test OAuth endpoint
curl https://api.manus.im/health

# Verify JWT_SECRET is set
echo $JWT_SECRET

# Check cookie settings in browser DevTools
# Ensure cookies are being set with Secure flag
```

---

## Post-Deployment Checklist

Complete these tasks after deployment to ensure everything is working correctly.

### Functional Testing

- [ ] **Homepage loads** without errors
- [ ] **User authentication** works (sign in, sign out)
- [ ] **Create trip** functionality works
- [ ] **Upload photos** successfully saves to S3
- [ ] **RSVP system** allows guests to respond
- [ ] **Itinerary creation** saves to database
- [ ] **Documentation page** accessible at `/docs` with PIN 0222
- [ ] **Mobile responsiveness** verified on phone/tablet
- [ ] **All navigation links** work correctly
- [ ] **Search and filters** function properly

### Performance Testing

- [ ] **Page load time** under 3 seconds
- [ ] **Lighthouse score** above 90 for performance
- [ ] **API response time** under 500ms for most endpoints
- [ ] **Image loading** optimized with lazy loading
- [ ] **Database queries** executing efficiently (check slow query log)

### Security Verification

- [ ] **HTTPS enabled** with valid certificate
- [ ] **Security headers** configured (CSP, HSTS, X-Frame-Options)
- [ ] **No exposed secrets** in client-side code
- [ ] **Rate limiting** active on API endpoints
- [ ] **CORS** properly configured
- [ ] **SQL injection** protection verified
- [ ] **XSS protection** verified

### Monitoring Setup

- [ ] **Error tracking** configured and receiving events
- [ ] **Uptime monitoring** active with alerts
- [ ] **Log aggregation** working
- [ ] **Performance monitoring** dashboards created
- [ ] **Database monitoring** alerts configured
- [ ] **Disk space alerts** set up
- [ ] **SSL expiration alerts** configured

### Backup Verification

- [ ] **Database backups** running automatically
- [ ] **Backup restoration** tested successfully
- [ ] **S3 versioning** enabled
- [ ] **Backup retention policy** configured
- [ ] **Off-site backup** storage configured

### Documentation

- [ ] **Deployment documented** with specific configuration
- [ ] **Runbook created** for common operations
- [ ] **Emergency contacts** documented
- [ ] **Access credentials** stored securely
- [ ] **Recovery procedures** documented and tested

### Final Steps

- [ ] **DNS propagation** complete (verify with `dig yourdomain.com`)
- [ ] **Analytics** tracking properly
- [ ] **Custom domain** working if configured
- [ ] **Email notifications** working (if applicable)
- [ ] **Team notified** of deployment
- [ ] **Rollback plan** prepared and documented

---

## Support and Resources

### Getting Help

**Manus Platform Support:**
- Documentation: [https://docs.manus.im](https://docs.manus.im)
- Support Portal: [https://help.manus.im](https://help.manus.im)
- Community Forum: [https://community.manus.im](https://community.manus.im)

**Technical Resources:**
- React Documentation: [https://react.dev](https://react.dev)
- tRPC Documentation: [https://trpc.io](https://trpc.io)
- Drizzle ORM: [https://orm.drizzle.team](https://orm.drizzle.team)
- Express.js: [https://expressjs.com](https://expressjs.com)

### Developer Contact

**Bertin Tshisuaka**  
Software Engineer & Full Stack Web Developer

For project-specific questions or custom deployment assistance, please contact through the Manus platform.

---

**Last Updated:** November 13, 2025  
**Version:** 2.AI  
**Deployment Guide Version:** 1.0

---

**Developed by Bertin Tshisuaka**  
*Software Engineer & Full Stack Web Developer*
