<?php
declare(strict_types=1);

function start_session(): void {
    if (session_status() === PHP_SESSION_ACTIVE) return;
    $secure = (($_SERVER['HTTPS'] ?? '') === 'on') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
    session_name('portfolio_sid');
    session_set_cookie_params(['lifetime' => 0, 'path' => '/', 'secure' => $secure, 'httponly' => true, 'samesite' => $secure ? 'None' : 'Lax']);
    session_start();
}
function csrf_guard(): void {
    // Mutating requests must come from an allowed origin and carry the custom header.
    if (in_array($_SERVER['REQUEST_METHOD'], ['GET', 'HEAD', 'OPTIONS'], true)) return;
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if (($_SERVER['HTTP_X_REQUESTED_WITH'] ?? '') !== 'portfolio') fail('Request blocked.', 403);
    if ($origin !== '' && !in_array($origin, allowed_origins(), true)) fail('Origin not allowed.', 403);
}
function require_admin(): int {
    start_session();
    csrf_guard();
    if (empty($_SESSION['admin_id'])) fail('Please sign in to continue.', 401);
    return (int)$_SESSION['admin_id'];
}
