<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['success' => false, 'message' => 'Method not allowed'], 405);
}

enforce_rate_limit('contact_submit', 8, 900);

$data    = get_json_body();
$name    = clean_str($data['name'] ?? '', 120);
$phone   = clean_str($data['phone'] ?? '', 40);
$email   = clean_str($data['email'] ?? '', 120);
$subject = clean_str($data['subject'] ?? 'Website Enquiry', 140);
$message = clean_str($data['message'] ?? '', 2000);

if ($name === '' || $email === '' || $message === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    json_response([
        'success' => false,
        'message' => 'Please enter a valid name, email address, and message.'
    ], 422);
}

$record = [
    'id'        => 'MSG-' . random_int(10000, 99999),
    'name'      => $name,
    'phone'     => $phone,
    'email'     => $email,
    'subject'   => $subject,
    'message'   => $message,
    'createdAt' => gmdate('c'),
];

$msgPath = SKY_STORAGE_DIR . DIRECTORY_SEPARATOR . 'messages.json';
$messages = read_json_file($msgPath, []);
array_unshift($messages, $record);
write_json_file($msgPath, $messages);

$emailBody = "New Enquiry via Sky Gadgets Website\n\n"
    . "Name: {$name}\n"
    . "Phone/WhatsApp: {$phone}\n"
    . "Email: {$email}\n"
    . "Topic: {$subject}\n\n"
    . "Message:\n{$message}\n";

send_store_email("Contact Enquiry: {$subject}", $emailBody, $email);

json_response([
    'success' => true,
    'message' => 'Message sent to Sky Gadgets Hub! We will reply shortly via email or WhatsApp.'
], 201);
