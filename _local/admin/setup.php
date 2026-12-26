<?php
// ONE-TIME: creates the first admin. Works only while admin_users is empty. DELETE THIS FILE afterwards.
declare(strict_types=1);
require __DIR__ . '/../../private/src/bootstrap.php';
start_session(); security_headers();
$pdo = db();
if ((int)$pdo->query('SELECT COUNT(*) FROM admin_users')->fetchColumn() > 0) { http_response_code(404); exit('Not found.'); }
$msg = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    csrf_check();
    $tok = (string)env('SETUP_TOKEN', '');
    $u = trim((string)($_POST['username'] ?? '')); $m = trim((string)($_POST['email'] ?? '')); $p = (string)($_POST['password'] ?? '');
    if ($tok === '' || !hash_equals($tok, (string)($_POST['token'] ?? ''))) $msg = 'Invalid setup token.';
    elseif (!preg_match('/^[A-Za-z0-9_.-]{3,60}$/', $u)) $msg = 'Username: 3-60 letters, numbers, . _ -';
    elseif (!filter_var($m, FILTER_VALIDATE_EMAIL)) $msg = 'Enter a valid email.';
    elseif (strlen($p) < 12) $msg = 'Password must be at least 12 characters.';
    else {
        $pdo->prepare('INSERT INTO admin_users (username, email, password_hash) VALUES (?,?,?)')
            ->execute([$u, $m, password_hash($p, PASSWORD_DEFAULT)]);
        header('Location: /admin/login.php'); exit;
    }
}
?><!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex"><link rel="icon" type="image/webp" href="/admin/assets/favicon.webp"><title>Setup · AWGZO Admin</title><link rel="stylesheet" href="/admin/assets/admin.css"></head>
<body class="auth"><main class="auth-card"><img class="auth-logo" src="/admin/assets/logo.webp" alt="AWGZO Admin panel logo" width="120" height="120"><h1>Create first admin</h1>
<p class="muted">Delete setup.php from the server after this step.</p>
<?php if ($msg): ?><div class="alert"><?= e($msg) ?></div><?php endif; ?>
<form method="post"><?= csrf_field() ?>
<label>Setup token (from .env)<input type="password" name="token" required></label>
<label>Username<input name="username" required maxlength="60"></label>
<label>Email<input type="email" name="email" required maxlength="190"></label>
<label>Password (12+ characters)<input type="password" name="password" required minlength="12" autocomplete="new-password"></label>
<button class="btn" type="submit">Create admin</button></form></main></body></html>
