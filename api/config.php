<?php
declare(strict_types=1);

/**
 * Sky Gadgets Hub — PHP Backend Configuration & Utilities
 * Store Contact: Skygadgetshub@gmail.com | WhatsApp: 08120806046
 * Location: Choba, Port Harcourt, Rivers State, Nigeria
 */

define('SKY_BRAND', 'Sky Gadgets Hub');
define('SKY_EMAIL', 'Skygadgetshub@gmail.com');
define('SKY_WHATSAPP', '08120806046');
define('SKY_WHATSAPP_INTL', '2348120806046');
define('SKY_LOCATION', 'Choba, Port Harcourt, Rivers State, Nigeria');
define('SKY_ROOT', dirname(__DIR__));
define('SKY_DATA_DIR', SKY_ROOT . DIRECTORY_SEPARATOR . 'data');
define('SKY_STORAGE_DIR', SKY_ROOT . DIRECTORY_SEPARATOR . 'storage');

if (!is_dir(SKY_STORAGE_DIR)) {
    @mkdir(SKY_STORAGE_DIR, 0755, true);
}

function send_json_headers(int $statusCode = 200): void
{
    http_response_code($statusCode);
    header('Content-Type: application/json; charset=utf-8');
    header('X-Content-Type-Options: nosniff');
    header('Cache-Control: no-store, no-cache, must-revalidate');
}

function json_response(array $payload, int $statusCode = 200): never
{
    send_json_headers($statusCode);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT);
    exit;
}

function get_json_body(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return $_POST;
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

function clean_str(mixed $value, int $maxLength = 500): string
{
    $str = trim(strip_tags((string)($value ?? '')));
    if (mb_strlen($str) > $maxLength) {
        $str = mb_substr($str, 0, $maxLength);
    }
    return $str;
}

function read_json_file(string $path, array $default = []): array
{
    if (!is_file($path)) {
        return $default;
    }
    $raw = file_get_contents($path);
    if ($raw === false || trim($raw) === '') {
        return $default;
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : $default;
}

function write_json_file(string $path, array $data): bool
{
    $dir = dirname($path);
    if (!is_dir($dir)) {
        @mkdir($dir, 0755, true);
    }
    $encoded = json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT);
    if ($encoded === false) {
        return false;
    }
    return file_put_contents($path, $encoded, LOCK_EX) !== false;
}

function load_catalog_products(): array
{
    return read_json_file(SKY_DATA_DIR . DIRECTORY_SEPARATOR . 'products.json', []);
}

function send_store_email(string $subject, string $body, ?string $replyTo = null): bool
{
    $headers = [
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=UTF-8',
        'From: ' . SKY_BRAND . ' <noreply@skygadgetshub.com>',
    ];
    if ($replyTo && filter_var($replyTo, FILTER_VALIDATE_EMAIL)) {
        $headers[] = 'Reply-To: ' . $replyTo;
    }
    // Suppress local warning if local dev machine has no SMTP/sendmail configured
    return @mail(SKY_EMAIL, '[' . SKY_BRAND . '] ' . $subject, $body, implode("\r\n", $headers));
}
