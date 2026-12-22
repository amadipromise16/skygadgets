<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['success' => false, 'message' => 'Method not allowed'], 405);
}

enforce_rate_limit('orders_create', 10, 900);

$data = get_json_body();

$customerName     = clean_str($data['customerName'] ?? 'WhatsApp Customer', 120);
$phone            = clean_str($data['phone'] ?? SKY_WHATSAPP, 40);
$email            = clean_str($data['email'] ?? '', 120);
$deliveryMethod   = clean_str($data['deliveryMethod'] ?? 'Port Harcourt Express Rider', 100);
$deliveryLocation = clean_str($data['deliveryLocation'] ?? 'Port Harcourt / Nationwide', 250);
$paymentMethod    = clean_str($data['paymentMethod'] ?? 'Bank Transfer', 100);
$channel          = clean_str($data['channel'] ?? 'web', 30);
$rawItems         = is_array($data['items'] ?? null) ? $data['items'] : [];

if ($customerName === '' || $phone === '' || count($rawItems) === 0) {
    json_response([
        'success' => false,
        'message' => 'Please provide your name, phone number, and at least one gadget.'
    ], 422);
}

$catalog = load_catalog_products();
$catalogById = [];
foreach ($catalog as $prod) {
    $catalogById[$prod['id']] = $prod;
}

$cleanItems = [];
$verifiedTotal = 0;

foreach ($rawItems as $item) {
    if (!is_array($item)) {
        continue;
    }
    $qty = max(1, min(20, (int)($item['qty'] ?? 1)));
    $pid = clean_str($item['id'] ?? '', 100);
    $storage = clean_str($item['storage'] ?? 'Standard', 80);
    $color = clean_str($item['color'] ?? 'Default', 60);
    $condition = clean_str($item['condition'] ?? '', 80);

    // Verify price server-side against catalog + variant deltas when available
    $unitPrice = (float)($item['price'] ?? 0);
    $title = clean_str($item['title'] ?? 'Sky Gadgets Item', 180);

    if ($pid !== '' && isset($catalogById[$pid])) {
        $prod = $catalogById[$pid];
        $title = $prod['shortTitle'] ?? $prod['title'];
        $basePrice = (float)$prod['price'];
        $delta = 0.0;
        foreach (($prod['variants']['storage'] ?? []) as $sv) {
            if (($sv['label'] ?? '') === $storage) {
                $delta += (float)($sv['priceDelta'] ?? 0);
                break;
            }
        }
        foreach (($prod['variants']['conditions'] ?? []) as $cv) {
            if (($cv['label'] ?? '') === $condition) {
                $delta += (float)($cv['priceDelta'] ?? 0);
                break;
            }
        }
        $unitPrice = max(10000, $basePrice + $delta);
    }

    $verifiedTotal += $unitPrice * $qty;
    $cleanItems[] = [
        'id'        => $pid,
        'title'     => $title,
        'storage'   => $storage,
        'color'     => $color,
        'condition' => $condition,
        'price'     => $unitPrice,
        'qty'       => $qty,
    ];
}

$orderId = 'SKY-' . random_int(100000, 999999);
$order = [
    'orderId'          => $orderId,
    'status'           => $channel === 'whatsapp' ? 'WhatsApp Order Token Issued' : 'Order Confirmed',
    'stepIndex'        => 1,
    'channel'          => $channel,
    'createdAt'        => gmdate('c'),
    'customerName'     => $customerName,
    'phone'            => $phone,
    'email'            => $email,
    'deliveryMethod'   => $deliveryMethod,
    'deliveryLocation' => $deliveryLocation,
    'paymentMethod'    => $paymentMethod,
    'items'            => $cleanItems,
    'total'            => $verifiedTotal,
];

$ordersPath = SKY_STORAGE_DIR . DIRECTORY_SEPARATOR . 'orders.json';
$orders = read_json_file($ordersPath, []);
array_unshift($orders, $order);
write_json_file($ordersPath, $orders);

// Notify Sky Gadgets email inbox
$lines = [
    "New Order Received at " . SKY_BRAND,
    "Order ID: {$orderId}",
    "Customer: {$customerName}",
    "Phone/WhatsApp: {$phone}",
    "Email: {$email}",
    "Delivery: {$deliveryMethod} — {$deliveryLocation}",
    "Payment: {$paymentMethod}",
    "",
    "Items:"
];
foreach ($cleanItems as $ci) {
    $lineTotal = number_format($ci['price'] * $ci['qty']);
    $lines[] = "- {$ci['title']} ({$ci['storage']}, {$ci['color']}) x{$ci['qty']} = NGN {$lineTotal}";
}
$lines[] = "";
$lines[] = "TOTAL: NGN " . number_format($verifiedTotal);

send_store_email("New Order {$orderId} — {$customerName}", implode("\n", $lines), $email);

json_response([
    'success' => true,
    'mode'    => 'php',
    'order'   => $order,
], 201);
