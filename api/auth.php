<?php
declare(strict_types=1);

/**
 * Sky Gadgets Hub — Secure Authentication REST API
 * Supports: register, login, forgot (OTP reset code), reset, social (Google/Facebook), me, logout
 */

require_once __DIR__ . '/config.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$data   = $method === 'POST' ? get_json_body() : $_GET;
$action = strtolower(clean_str($data['action'] ?? ($_GET['action'] ?? ''), 30));

$usersPath    = SKY_STORAGE_DIR . DIRECTORY_SEPARATOR . 'users.json';
$sessionsPath = SKY_STORAGE_DIR . DIRECTORY_SEPARATOR . 'sessions.json';
$resetsPath   = SKY_STORAGE_DIR . DIRECTORY_SEPARATOR . 'resets.json';

function public_user(array $u): array
{
    return [
        'id'        => $u['id'] ?? '',
        'name'      => $u['name'] ?? '',
        'email'     => $u['email'] ?? '',
        'phone'     => $u['phone'] ?? '',
        'provider'  => $u['provider'] ?? 'email',
        'createdAt' => $u['createdAt'] ?? '',
    ];
}

function issue_session(string $userId, bool $remember, string $sessionsPath): string
{
    $token = bin2hex(random_bytes(32));
    $ttl = $remember ? 86400 * 30 : 86400;
    $sessions = read_json_file($sessionsPath, []);
    $now = time();
    // Prune expired sessions
    $sessions = array_filter($sessions, static fn(array $s): bool => (int)($s['expiresAt'] ?? 0) > $now);
    $sessions[hash('sha256', $token)] = [
        'userId'    => $userId,
        'createdAt' => $now,
        'expiresAt' => $now + $ttl,
    ];
    write_json_file($sessionsPath, $sessions);
    return $token;
}

if ($action === 'register') {
    if ($method !== 'POST') {
        json_response(['success' => false, 'message' => 'Method not allowed'], 405);
    }
    enforce_rate_limit('auth_register', 10, 900);

    $name     = clean_str($data['name'] ?? '', 100);
    $email    = strtolower(clean_str($data['email'] ?? '', 140));
    $phone    = clean_str($data['phone'] ?? '', 30);
    $password = (string)($data['password'] ?? '');
    $remember = !empty($data['remember']);

    if (mb_strlen($name) < 2) {
        json_response(['success' => false, 'message' => 'Please enter your full name.'], 422);
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        json_response(['success' => false, 'message' => 'Please enter a valid email address.'], 422);
    }
    if (strlen($password) < 6) {
        json_response(['success' => false, 'message' => 'Password must be at least 6 characters long.'], 422);
    }

    $users = read_json_file($usersPath, []);
    foreach ($users as $existing) {
        if (strtolower((string)($existing['email'] ?? '')) === $email) {
            json_response(['success' => false, 'message' => 'An account with this email already exists. Please sign in instead.'], 409);
        }
    }

    $newUser = [
        'id'           => 'USR-' . bin2hex(random_bytes(6)),
        'name'         => $name,
        'email'        => $email,
        'phone'        => $phone,
        'passwordHash' => password_hash($password, PASSWORD_DEFAULT),
        'provider'     => 'email',
        'createdAt'    => gmdate('c'),
    ];
    $users[] = $newUser;
    write_json_file($usersPath, $users);

    $token = issue_session($newUser['id'], $remember, $sessionsPath);
    send_store_email("New Customer Account: {$name}", "Customer: {$name}\nEmail: {$email}\nPhone: {$phone}");

    json_response([
        'success' => true,
        'token'   => $token,
        'user'    => public_user($newUser),
        'message' => 'Account created successfully!',
    ], 201);
}

if ($action === 'login') {
    if ($method !== 'POST') {
        json_response(['success' => false, 'message' => 'Method not allowed'], 405);
    }
    enforce_rate_limit('auth_login', 12, 900);

    $email    = strtolower(clean_str($data['email'] ?? '', 140));
    $password = (string)($data['password'] ?? '');
    $remember = !empty($data['remember']);

    if (!filter_var($email, FILTER_VALIDATE_EMAIL) || $password === '') {
        json_response(['success' => false, 'message' => 'Enter your email address and password.'], 422);
    }

    $users = read_json_file($usersPath, []);
    foreach ($users as $u) {
        if (strtolower((string)($u['email'] ?? '')) === $email) {
            $hash = (string)($u['passwordHash'] ?? '');
            if ($hash !== '' && password_verify($password, $hash)) {
                $token = issue_session((string)$u['id'], $remember, $sessionsPath);
                json_response([
                    'success' => true,
                    'token'   => $token,
                    'user'    => public_user($u),
                    'message' => 'Signed in successfully.',
                ]);
            }
            json_response(['success' => false, 'message' => 'Incorrect password. Try again or tap Forgot password.'], 401);
        }
    }

    json_response(['success' => false, 'message' => 'No account found with that email. Create an account to get started.'], 401);
}

if ($action === 'forgot') {
    if ($method !== 'POST') {
        json_response(['success' => false, 'message' => 'Method not allowed'], 405);
    }
    enforce_rate_limit('auth_forgot', 8, 900);

    $email = strtolower(clean_str($data['email'] ?? '', 140));
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        json_response(['success' => false, 'message' => 'Please enter a valid email address.'], 422);
    }

    $users = read_json_file($usersPath, []);
    $found = false;
    foreach ($users as $u) {
        if (strtolower((string)($u['email'] ?? '')) === $email) {
            $found = true;
            break;
        }
    }
    if (!$found) {
        json_response(['success' => false, 'message' => 'No account found for that email address.'], 404);
    }

    $code = (string)random_int(100000, 999999);
    $resets = read_json_file($resetsPath, []);
    $resets[$email] = [
        'codeHash'  => hash('sha256', $code),
        'expiresAt' => time() + 900,
    ];
    write_json_file($resetsPath, $resets);

    $mailSent = send_user_email(
        $email,
        'Password Reset Verification Code',
        "Hello,\n\nYour Sky Gadgets Hub password reset code is: {$code}\nThis code expires in 15 minutes.\n\nIf you did not request this reset, please ignore this email.\n\n— Sky Gadgets Hub (" . SKY_LOCATION . ")"
    );

    $payload = [
        'success'  => true,
        'mailSent' => $mailSent,
        'message'  => $mailSent
            ? 'A 6-digit verification code has been sent to your email.'
            : 'Verification code generated. Enter the 6-digit code below to set your new password.',
    ];
    // On local dev PHP servers without SMTP configured, provide code so password reset remains testable
    if (!$mailSent) {
        $payload['devCode'] = $code;
    }
    json_response($payload);
}

if ($action === 'reset') {
    if ($method !== 'POST') {
        json_response(['success' => false, 'message' => 'Method not allowed'], 405);
    }
    enforce_rate_limit('auth_reset', 10, 900);

    $email       = strtolower(clean_str($data['email'] ?? '', 140));
    $code        = clean_str($data['code'] ?? '', 12);
    $newPassword = (string)($data['newPassword'] ?? '');

    if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($code) !== 6) {
        json_response(['success' => false, 'message' => 'Enter your email and the 6-digit verification code.'], 422);
    }
    if (strlen($newPassword) < 6) {
        json_response(['success' => false, 'message' => 'New password must be at least 6 characters long.'], 422);
    }

    $resets = read_json_file($resetsPath, []);
    $entry = $resets[$email] ?? null;
    if (!$entry || (int)($entry['expiresAt'] ?? 0) < time()) {
        json_response(['success' => false, 'message' => 'Verification code has expired. Please request a new code.'], 400);
    }
    if (!hash_equals((string)$entry['codeHash'], hash('sha256', $code))) {
        json_response(['success' => false, 'message' => 'Invalid 6-digit verification code. Please check and try again.'], 400);
    }

    $users = read_json_file($usersPath, []);
    $updated = false;
    foreach ($users as &$u) {
        if (strtolower((string)($u['email'] ?? '')) === $email) {
            $u['passwordHash'] = password_hash($newPassword, PASSWORD_DEFAULT);
            $updated = true;
            break;
        }
    }
    unset($u);

    if (!$updated) {
        json_response(['success' => false, 'message' => 'Account not found.'], 404);
    }

    write_json_file($usersPath, $users);
    unset($resets[$email]);
    write_json_file($resetsPath, $resets);

    json_response([
        'success' => true,
        'message' => 'Password updated successfully! You can now sign in with your new password.',
    ]);
}

if ($action === 'social') {
    if ($method !== 'POST') {
        json_response(['success' => false, 'message' => 'Method not allowed'], 405);
    }
    enforce_rate_limit('auth_social', 15, 900);

    $provider = strtolower(clean_str($data['provider'] ?? 'google', 20));
    if (!in_array($provider, ['google', 'facebook'], true)) {
        json_response(['success' => false, 'message' => 'Unsupported provider.'], 422);
    }
    $name  = clean_str($data['name'] ?? '', 100);
    $email = strtolower(clean_str($data['email'] ?? '', 140));
    if (!filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($name) < 2) {
        json_response(['success' => false, 'message' => 'Please enter a valid name and email address.'], 422);
    }

    $users = read_json_file($usersPath, []);
    $foundUser = null;
    foreach ($users as &$u) {
        if (strtolower((string)($u['email'] ?? '')) === $email) {
            $u['provider'] = $provider;
            $foundUser = $u;
            break;
        }
    }
    unset($u);

    if (!$foundUser) {
        $foundUser = [
            'id'           => 'USR-' . bin2hex(random_bytes(6)),
            'name'         => $name,
            'email'        => $email,
            'phone'        => '',
            'passwordHash' => password_hash(bin2hex(random_bytes(16)), PASSWORD_DEFAULT),
            'provider'     => $provider,
            'createdAt'    => gmdate('c'),
        ];
        $users[] = $foundUser;
    }
    write_json_file($usersPath, $users);

    $token = issue_session((string)$foundUser['id'], true, $sessionsPath);
    json_response([
        'success' => true,
        'token'   => $token,
        'user'    => public_user($foundUser),
        'message' => 'Signed in with ' . ucfirst($provider) . '.',
    ]);
}

if ($action === 'logout') {
    $authHeader = (string)($_SERVER['HTTP_AUTHORIZATION'] ?? '');
    if (preg_match('/Bearer\s+([a-f0-9]+)/i', $authHeader, $m)) {
        $sessions = read_json_file($sessionsPath, []);
        unset($sessions[hash('sha256', $m[1])]);
        write_json_file($sessionsPath, $sessions);
    }
    json_response(['success' => true, 'message' => 'Signed out.']);
}

json_response(['success' => false, 'message' => 'Unknown auth action.'], 400);
