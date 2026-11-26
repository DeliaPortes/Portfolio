<?php
declare(strict_types=1);
require_once __DIR__ . '/../config/config.php';

const UPLOAD_RULES = [
    'image' => ['mimes' => ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'], 'max' => 4 * 1024 * 1024],
    'document' => ['mimes' => ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp', 'application/pdf' => 'pdf'], 'max' => 4 * 1024 * 1024],
    'pdf' => ['mimes' => ['application/pdf' => 'pdf'], 'max' => 4 * 1024 * 1024],
];

/** Validates $_FILES[$field], stores it, returns ['url'=>..., 'type'=>'image'|'pdf', 'name'=>original]. */
function handle_upload(string $field, string $kind, string $folder): array {
    if (empty($_FILES[$field]) || $_FILES[$field]['error'] === UPLOAD_ERR_NO_FILE) fail('Choose a file to upload.', 422, [$field => 'No file received.']);
    $f = $_FILES[$field];
    if ($f['error'] !== UPLOAD_ERR_OK) fail('The upload failed. Try a smaller file.', 422, [$field => 'Upload error code ' . $f['error']]);
    $rule = UPLOAD_RULES[$kind];
    if ($f['size'] > $rule['max']) fail('File is too large. The limit is ' . ($rule['max'] / 1048576) . ' MB.', 422, [$field => 'File too large.']);
    $mime = (new finfo(FILEINFO_MIME_TYPE))->file($f['tmp_name']);
    if (!isset($rule['mimes'][$mime])) fail('That file type is not allowed.', 422, [$field => 'Allowed: ' . implode(', ', array_values($rule['mimes']))]);
    $ext = $rule['mimes'][$mime];
    $name = bin2hex(random_bytes(16)) . '.' . $ext;
    $key = $folder . '/' . $name;
    $url = (env('STORAGE_DRIVER', 'local') === 's3') ? s3_put($key, $f['tmp_name'], $mime) : local_put($key, $f['tmp_name']);
    return ['url' => $url, 'type' => $ext === 'pdf' ? 'pdf' : 'image', 'name' => mb_substr(basename($f['name']), 0, 255)];
}

function local_put(string $key, string $tmp): string {
    $dir = __DIR__ . '/../uploads/' . dirname($key);
    if (!is_dir($dir) && !mkdir($dir, 0755, true)) fail('Storage is not writable.', 500);
    if (!move_uploaded_file($tmp, __DIR__ . '/../uploads/' . $key)) fail('Could not save the file.', 500);
    return rtrim(env('PUBLIC_BASE_URL', ''), '/') . '/uploads/' . $key;
}

/** Minimal AWS Signature V4 PUT for S3-compatible storage (Cloudflare R2, Backblaze B2, AWS S3). */
function s3_put(string $key, string $tmp, string $mime): string {
    $endpoint = rtrim((string)env('S3_ENDPOINT'), '/');
    $region = env('S3_REGION', 'auto'); $bucket = env('S3_BUCKET'); $ak = env('S3_KEY'); $sk = env('S3_SECRET');
    $host = parse_url($endpoint, PHP_URL_HOST);
    $path = '/' . $bucket . '/' . implode('/', array_map('rawurlencode', explode('/', $key)));
    $body = file_get_contents($tmp);
    $amzdate = gmdate('Ymd\THis\Z'); $date = gmdate('Ymd');
    $payloadHash = hash('sha256', $body);
    $canonHeaders = "content-type:$mime\nhost:$host\nx-amz-content-sha256:$payloadHash\nx-amz-date:$amzdate\n";
    $signed = 'content-type;host;x-amz-content-sha256;x-amz-date';
    $canon = "PUT\n$path\n\n$canonHeaders\n$signed\n$payloadHash";
    $scope = "$date/$region/s3/aws4_request";
    $sts = "AWS4-HMAC-SHA256\n$amzdate\n$scope\n" . hash('sha256', $canon);
    $k = hash_hmac('sha256', 'aws4_request', hash_hmac('sha256', 's3', hash_hmac('sha256', $region, hash_hmac('sha256', $date, 'AWS4' . $sk, true), true), true), true);
    $sig = hash_hmac('sha256', $sts, $k);
    $auth = "AWS4-HMAC-SHA256 Credential=$ak/$scope, SignedHeaders=$signed, Signature=$sig";
    $ch = curl_init($endpoint . $path);
    curl_setopt_array($ch, [CURLOPT_CUSTOMREQUEST => 'PUT', CURLOPT_POSTFIELDS => $body, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 30,
        CURLOPT_HTTPHEADER => ["Content-Type: $mime", "x-amz-content-sha256: $payloadHash", "x-amz-date: $amzdate", "Authorization: $auth"]]);
    curl_exec($ch); $code = curl_getinfo($ch, CURLINFO_HTTP_CODE); curl_close($ch);
    if ($code < 200 || $code >= 300) fail('Could not store the file in object storage.', 502);
    return rtrim((string)env('S3_PUBLIC_URL'), '/') . '/' . $key;
}
