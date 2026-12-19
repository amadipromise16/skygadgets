<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

json_response([
    'status'   => 'ok',
    'backend'  => 'php',
    'version'  => PHP_VERSION,
    'store'    => SKY_BRAND,
    'location' => SKY_LOCATION,
    'whatsapp' => SKY_WHATSAPP,
    'email'    => SKY_EMAIL,
]);
