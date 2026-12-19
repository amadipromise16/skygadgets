<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['success' => false, 'message' => 'Method not allowed'], 405);
}

$data  = get_json_body();
$email = strtolower(clean_str($data['email'] ?? '', 140));

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    json_response(['success' => false, 'message' => 'Please enter a valid email address.'], 422);
}

$path = SKY_STORAGE_DIR . DIRECTORY_SEPARATOR . 'subscribers.json';
$subs = read_json_file($path, []);

if (!in_array($email, $subs, true)) {
    $subs[] = $email;
    write_json_file($path, $subs);
    send_store_email('New Newsletter Subscriber', "Subscriber email: {$email}\nDate: " . gmdate('c'));
}

json_response([
    'success' => true,
    'message' => 'Subscribed! You will receive weekly Sky Gadgets MacBook, iPhone & PS5 deals.'
]);
