# Learnique Backend

Django REST Framework backend for the Learnique education platform.

## Quick Start

1. **Create virtual environment:**
   ```bash
   python -m venv venv
   venv\Scripts\activate  # Windows
   source venv/bin/activate  # macOS/Linux
   ```

2. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

3. **Setup environment:**
   ```bash
   cp .env.example .env
   ```

4. **Run migrations:**
   ```bash
   python manage.py makemigrations
   python manage.py migrate
   ```

5. **Create superuser:**
   ```bash
   python manage.py createsuperuser
   ```

6. **Start server:**
   ```bash
   python manage.py runserver
   ```

## API Documentation

API will be available at `http://localhost:8000/api/`

### Endpoints

- `/api/auth/login/` - JWT token authentication
- `/api/classes/` - Class management
- `/api/teachers/` - Teacher management
- `/api/enrollments/` - Enrollment management
- `/api/enquiries/` - Enquiry management
- `/admin/` - Django admin panel

## Environment Variables

See `.env.example` for all configuration options.

## Database

Development uses SQLite by default. For PostgreSQL:

```env
DB_ENGINE=django.db.backends.postgresql
DB_NAME=learnique_db
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_HOST=localhost
DB_PORT=5432
```

## Email Configuration

Emails print to console in development. For production SMTP:

```env
EMAIL_BACKEND=django.core.mail.backends.smtp.EmailBackend
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USE_TLS=True
EMAIL_HOST_USER=your-email@gmail.com
EMAIL_HOST_PASSWORD=your-app-password
```

## Running Tests

```bash
python manage.py test
```

## Admin Panel

Access at `http://localhost:8000/admin/` with superuser credentials.
