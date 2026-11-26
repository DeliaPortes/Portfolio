<?php
declare(strict_types=1);

function ip_hash(): string {
    $ip = $_SERVER['HTTP_X_FORWARDED_FOR'] ?? $_SERVER['REMOTE_ADDR'] ?? '0';
    $ip = trim(explode(',', $ip)[0]);
    return hash('sha256', $ip . env('IP_SALT', 'salt'));
}
