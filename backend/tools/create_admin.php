<?php
// Run once from the command line:  php tools/create_admin.php you@example.com "YourStrongPassword"
declare(strict_types=1);
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
require_once __DIR__ . '/../config/database.php';
[$_, $email, $pass] = $argv + [null, null, null];
if (!$email || !$pass || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($pass) < 12) {
    fwrite(STDERR, "Usage: php tools/create_admin.php email@example.com \"password-of-12+-chars\"\n"); exit(1);
}
db()->prepare('INSERT INTO admins (email,password_hash) VALUES (?,?) ON DUPLICATE KEY UPDATE password_hash=VALUES(password_hash)')
    ->execute([strtolower($email), password_hash($pass, PASSWORD_DEFAULT)]);
echo "Admin saved: $email\n";
