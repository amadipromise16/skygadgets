<?php
declare(strict_types=1);

/**
 * Sky Gadgets Hub — Hardened PHP Backend Configuration & Security Utilities
 * Store Contact: Skygadgetshub@gmail.com | WhatsApp: 08120806046
 * Shop Address: Shop AA14, Everyday Supermarket, Choba, Port Harcourt
 * Built by: digimadi.media
 */

define('SKY_BRAND', 'Sky Gadgets Hub');
define('SKY_EMAIL', 'Skygadgetshub@gmail.com');
define('SKY_WHATSAPP', '08120806046');
define('SKY_WHATSAPP_INTL', '2348120806046');
define('SKY_LOCATION', 'Shop AA14, Everyday Supermarket, Choba, Port Harcourt');
define('SKY_ROOT', dirname(__DIR__));
define('SKY_DATA_DIR', SKY_ROOT . DIRECTORY_SEPARATOR . 'data');
define('SKY_STORAGE_DIR', SKY_ROOT . DIRECTORY_SEPARATOR . 'storage');

if (!is_dir(SKY_STORAGE_DIR)) {
    @mkdir(SKY_STORAGE_DIR, 0750, true);
}

function send_security_headers(): void
{
    header('X-Content-Type-Options: nosniff');
    header('X-Frame-Options: SAMEORIGIN');
    header('Referrer-Policy: strict-origin-when-cross-origin');
    header('Permissions-Policy: camera=(), microphone=(), payment=()');
    header('X-XSS-Protection: 1; mode=block');
}

function send_json_headers(int $statusCode = 200): void
{
    http_response_code($statusCode);
    send_security_headers();
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store, no-cache, must-revalidate, private');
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
    if (strlen($raw) > 65536) {
        json_response(['success' => false, 'message' => 'Request payload too large.'], 413);
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

function clean_str(mixed $value, int $maxLength = 500): string
{
    $str = trim(strip_tags((string)($value ?? '')));
    // Strip control characters except newlines and tabs
    $str = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/', '', $str) ?? $str;
    if (mb_strlen($str) > $maxLength) {
        $str = mb_substr($str, 0, $maxLength);
    }
    return $str;
}

function get_client_ip(): string
{
    $ip = $_SERVER['REMOTE_ADDR'] ?? '127.0.0.1';
    return preg_replace('/[^0-9a-fA-F:\.]/', '', (string)$ip) ?: '127.0.0.1';
}

/**
 * File-backed per-IP rate limiter to defend against brute-force & spam
 */
function enforce_rate_limit(string $bucket, int $maxAttempts = 15, int $windowSeconds = 900): void
{
    $path = SKY_STORAGE_DIR . DIRECTORY_SEPARATOR . 'ratelimits.json';
    $store = read_json_file($path, []);
    $key = hash('sha256', $bucket . '|' . get_client_ip());
    $now = time();

    $entry = $store[$key] ?? ['hits' => []];
    $hits = array_values(array_filter(
        is_array($entry['hits'] ?? null) ? $entry['hits'] : [],
        static fn(mixed $ts): bool => is_int($ts) && ($now - $ts) < $windowSeconds
    ));

    if (count($hits) >= $maxAttempts) {
        json_response([
            'success' => false,
            'message' => 'Too many attempts. Please wait a few minutes before trying again.'
        ], 429);
    }

    $hits[] = $now;
    $store[$key] = ['hits' => $hits];
    write_json_file($path, $store);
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
        @mkdir($dir, 0750, true);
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
    $safeSubject = str_replace(["\r", "\n"], '', '[' . SKY_BRAND . '] ' . $subject);
    $headers = [
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=UTF-8',
        'From: ' . SKY_BRAND . ' <noreply@skygadgetshub.com>',
    ];
    if ($replyTo && filter_var($replyTo, FILTER_VALIDATE_EMAIL)) {
        $safeReply = str_replace(["\r", "\n"], '', $replyTo);
        $headers[] = 'Reply-To: ' . $safeReply;
    }
    return @mail(SKY_EMAIL, $safeSubject, $body, implode("\r\n", $headers));
}

function send_user_email(string $toEmail, string $subject, string $body): bool
{
    if (!filter_var($toEmail, FILTER_VALIDATE_EMAIL)) {
        return false;
    }
    $safeTo = str_replace(["\r", "\n"], '', $toEmail);
    $safeSubject = str_replace(["\r", "\n"], '', '[' . SKY_BRAND . '] ' . $subject);
    $headers = [
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=UTF-8',
        'From: ' . SKY_BRAND . ' <noreply@skygadgetshub.com>',
        'Reply-To: ' . SKY_EMAIL,
    ];
    return @mail($safeTo, $safeSubject, $body, implode("\r\n", $headers));
}
