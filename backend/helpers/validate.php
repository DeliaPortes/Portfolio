<?php
declare(strict_types=1);

function str_field(array $d, string $k, int $max, bool $required = true, array &$errors = []): ?string {
    $v = isset($d[$k]) ? trim((string)$d[$k]) : '';
    if ($v === '') {
        if ($required) $errors[$k] = 'This field is required.';
        return null;
    }
    if (mb_strlen($v) > $max) { $errors[$k] = "Must be $max characters or fewer."; return null; }
    return $v;
}
function url_field(array $d, string $k, array &$errors): ?string {
    $v = isset($d[$k]) ? trim((string)$d[$k]) : '';
    if ($v === '') return null;
    if (!preg_match('#^https?://#i', $v) || !filter_var($v, FILTER_VALIDATE_URL) || strlen($v) > 500) {
        $errors[$k] = 'Enter a full URL starting with http:// or https://.';
        return null;
    }
    return $v;
}
function list_field(array $d, string $k): string {
    $v = $d[$k] ?? [];
    if (is_string($v)) $v = preg_split('/\r?\n|,/', $v);
    $v = array_values(array_filter(array_map(fn($s) => mb_substr(trim((string)$s), 0, 150), (array)$v), fn($s) => $s !== ''));
    return json_encode($v, JSON_UNESCAPED_UNICODE);
}
function require_valid(array $errors): void {
    if ($errors) fail('Please fix the highlighted fields.', 422, $errors);
}
function int_id(): int {
    $id = (int)($_GET['id'] ?? 0);
    if ($id <= 0) fail('A valid id is required.', 400);
    return $id;
}
