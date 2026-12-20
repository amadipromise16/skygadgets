<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

$orderId = strtoupper(clean_str($_GET['order_id'] ?? '', 40));
if ($orderId === '') {
    json_response(['found' => false, 'message' => 'Please enter a valid Sky Gadgets Tracking ID.'], 400);
}

$ordersPath = SKY_STORAGE_DIR . DIRECTORY_SEPARATOR . 'orders.json';
$orders = read_json_file($ordersPath, []);

foreach ($orders as $order) {
    if (strtoupper((string)($order['orderId'] ?? '')) === $orderId) {
        json_response(['found' => true, 'order' => $order]);
    }
}

// Built-in demo orders so customers can preview live tracking immediately
$demos = [
    'SKY-202601' => [
        'orderId'          => 'SKY-202601',
        'customerName'     => 'Chinedu Okafor',
        'deliveryLocation' => 'Shop AA14, Everyday Supermarket, Choba, Port Harcourt',
        'status'           => 'Out for Delivery',
        'stepIndex'        => 3,
        'createdAt'        => '2026-12-17T10:15:00Z',
        'total'            => 765000,
        'items'            => [['title' => 'UK Used MacBook Air 2020 M1 (8GB / 256GB SSD)', 'qty' => 1, 'price' => 765000]],
    ],
    'SKY-PH8842' => [
        'orderId'          => 'SKY-PH8842',
        'customerName'     => 'Precious Eze',
        'deliveryLocation' => 'New GRA, Port Harcourt',
        'status'           => 'Delivered',
        'stepIndex'        => 4,
        'createdAt'        => '2026-12-14T14:40:00Z',
        'total'            => 1233200,
        'items'            => [
            ['title' => 'Apple iPhone 14 Pro Max 6GB Physical + eSIM', 'qty' => 1, 'price' => 863200],
            ['title' => 'Apple AirPods Pro 3', 'qty' => 1, 'price' => 370000],
        ],
    ],
];

if (isset($demos[$orderId])) {
    json_response(['found' => true, 'order' => $demos[$orderId]]);
}

json_response([
    'found'   => false,
    'message' => 'No order found with that tracking ID. Chat with Sky Gadgets on WhatsApp (08120806046) for quick assistance.'
]);
