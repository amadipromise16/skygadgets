<?php
declare(strict_types=1);

/**
 * Sky Gadgets Hub — PHP Front Controller
 * Use this entry point when running on Apache/Nginx/cPanel/XAMPP/Railway PHP hosting.
 * Static hosts like GitHub Pages automatically serve index.html cleanly alongside /api/*.php.
 */

require_once __DIR__ . '/api/config.php';

header('X-Powered-By: Sky Gadgets PHP Backend');
header('X-Frame-Options: SAMEORIGIN');
header('X-Content-Type-Options: nosniff');

$allowedPages = [
    ''            => 'index.html',
    'home'        => 'index.html',
    'shop'        => 'shop.html',
    'product'     => 'product.html',
    'brands'      => 'brands.html',
    'about'       => 'about.html',
    'contact'     => 'contact.html',
    'track-order' => 'track-order.html',
    'help'        => 'help.html',
];

$route = trim((string)($_GET['page'] ?? ''), '/');
$targetFile = $allowedPages[$route] ?? 'index.html';
$fullPath = __DIR__ . DIRECTORY_SEPARATOR . $targetFile;

if (is_file($fullPath)) {
    readfile($fullPath);
    exit;
}

http_response_code(404);
echo 'Page not found.';
