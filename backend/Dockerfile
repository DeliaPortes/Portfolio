# Optional: run the API on Render, Railway, Fly.io, etc.
FROM php:8.2-apache
RUN docker-php-ext-install pdo pdo_mysql && a2enmod rewrite headers \
 && sed -i 's/AllowOverride None/AllowOverride All/' /etc/apache2/apache2.conf
COPY . /var/www/html/
RUN chown -R www-data:www-data /var/www/html/uploads
# These platforms have temporary disks: set STORAGE_DRIVER=s3 and use object storage.
