<?php
declare(strict_types=1);
require_once __DIR__ . '/config/database.php';
foreach (['response', 'validate', 'ratelimit', 'upload'] as $h) require_once __DIR__ . "/helpers/$h.php";
require_once __DIR__ . '/middleware/auth.php';

// Local dev with `php -S`: let the built-in server serve existing upload files.
if (PHP_SAPI === 'cli-server') {
    $f = __DIR__ . parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
    if (is_file($f) && str_contains($f, '/uploads/') && !preg_match('/\.(php|phtml|phar)$/i', $f)) return false;
}
apply_cors();
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') { http_response_code(204); exit; }

$path = trim(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?? '', '/');
$parts = array_values(array_filter(explode('/', $path), fn($p) => $p !== ''));
// Support hosting in a sub-folder: find the "api" segment.
$i = array_search('api', $parts, true);
if ($i === false) {
    if (empty($parts)) ok(['service' => 'portfolio-api', 'status' => 'running']);
    fail('Not found.', 404);
}
$resource = $parts[$i + 1] ?? '';
$sub = $parts[$i + 2] ?? null;
if ($sub !== null && ctype_digit($sub)) { $_GET['id'] = $sub; $sub = null; }
$routes = ['auth', 'profile', 'projects', 'certifications', 'education', 'experience', 'resume', 'messages', 'stats'];
if (!in_array($resource, $routes, true)) fail('Not found.', 404);

try {
    require __DIR__ . "/api/$resource.php";
    handle($_SERVER['REQUEST_METHOD'], $sub);
} catch (PDOException $e) {
    error_log('DB error: ' . $e->getMessage());
    fail('A database error occurred.', 500);
} catch (Throwable $e) {
    error_log('Error: ' . $e->getMessage());
    fail('Something went wrong on the server.', 500);
}
fail('Method not allowed.', 405);
