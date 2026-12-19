<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

$path = SKY_STORAGE_DIR . DIRECTORY_SEPARATOR . 'reviews.json';
$store = read_json_file($path, []);

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $productId = clean_str($_GET['productId'] ?? '', 120);
    json_response([
        'success' => true,
        'reviews' => $store[$productId] ?? [],
    ]);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['success' => false, 'message' => 'Method not allowed'], 405);
}

$data      = get_json_body();
$productId = clean_str($data['productId'] ?? '', 120);
$name      = clean_str($data['name'] ?? '', 100);
$rating    = max(1, min(5, (int)($data['rating'] ?? 5)));
$comment   = clean_str($data['comment'] ?? '', 1000);

if ($productId === '' || $name === '' || $comment === '') {
    json_response(['success' => false, 'message' => 'Please complete all review fields.'], 422);
}

$review = [
    'name'    => $name,
    'rating'  => $rating,
    'comment' => $comment,
    'date'    => gmdate('M j, Y'),
];

if (!isset($store[$productId]) || !is_array($store[$productId])) {
    $store[$productId] = [];
}
array_unshift($store[$productId], $review);
write_json_file($path, $store);

json_response([
    'success' => true,
    'review'  => $review,
], 201);
