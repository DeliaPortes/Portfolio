<?php
declare(strict_types=1);

function json_out(array $data, int $status = 200): never {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}
function ok($data = null, int $status = 200): never { json_out(['success' => true, 'data' => $data], $status); }
function fail(string $message, int $status = 400, array $errors = []): never {
    json_out(['success' => false, 'message' => $message, 'errors' => (object)$errors], $status);
}
function body(): array {
    $raw = file_get_contents('php://input');
    if ($raw === '' || $raw === false) return [];
    $d = json_decode($raw, true);
    if (!is_array($d)) fail('Request body must be valid JSON.', 400);
    return $d;
}
function allowed_origins(): array {
    return array_filter(array_map('trim', explode(',', env('ALLOWED_ORIGINS', ''))));
}
function apply_cors(): void {
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($origin && in_array($origin, allowed_origins(), true)) {
        header("Access-Control-Allow-Origin: $origin");
        header('Vary: Origin');
        header('Access-Control-Allow-Credentials: true');
        header('Access-Control-Allow-Headers: Content-Type, X-Requested-With');
        header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
    }
    header('X-Content-Type-Options: nosniff');
    header('Referrer-Policy: no-referrer');
}
