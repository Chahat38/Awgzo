<?php
declare(strict_types=1);
require __DIR__ . '/../../private/src/bootstrap.php';
start_session(); security_headers();
if (current_admin()) { header('Location: /admin/'); exit; }

$error = '';
const MAX_FAILS = 5; const WINDOW_MIN = 15;

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    csrf_check();
    $login = mb_substr(trim((string)($_POST['login'] ?? '')), 0, 190);
    $pass  = (string)($_POST['password'] ?? '');
    $ip = client_ip();
    $pdo = db();
    $pdo->exec("DELETE FROM login_attempts WHERE attempted_at < (NOW() - INTERVAL 1 DAY)");
    $st = $pdo->prepare("SELECT COUNT(*) FROM login_attempts WHERE attempted_at > (NOW() - INTERVAL " . WINDOW_MIN . " MINUTE) AND (ip = ? OR username = ?)");
    $st->execute([$ip, $login]);
    if ((int)$st->fetchColumn() >= MAX_FAILS) {
        $error = 'Too many failed attempts. Try again in ' . WINDOW_MIN . ' minutes.';
    } else {
        $st = $pdo->prepare('SELECT * FROM admin_users WHERE (username = ? OR email = ?) AND is_active = 1 LIMIT 1');
        $st->execute([$login, $login]);
        $u = $st->fetch();
        // Always run a hash check so response time doesn't reveal whether the user exists.
        $hash = $u['password_hash'] ?? '$2y$12$usesomesillystringforsaltuQ3p6s0m0m0m0m0m0m0m0m0m0m0m0m0m';
        if ($u && password_verify($pass, $hash)) {
            session_regenerate_id(true);
            $_SESSION['admin_id'] = (int)$u['id'];
            $_SESSION['last_seen'] = time();
            $pdo->prepare('DELETE FROM login_attempts WHERE ip = ? OR username = ?')->execute([$ip, $login]);
            $pdo->prepare('UPDATE admin_users SET last_login_at = NOW() WHERE id = ?')->execute([$u['id']]);
            if (password_needs_rehash($u['password_hash'], PASSWORD_DEFAULT)) {
                $pdo->prepare('UPDATE admin_users SET password_hash = ? WHERE id = ?')->execute([password_hash($pass, PASSWORD_DEFAULT), $u['id']]);
            }
            header('Location: /admin/'); exit;
        }
        $pdo->prepare('INSERT INTO login_attempts (ip, username) VALUES (?, ?)')->execute([$ip, $login]);
        $error = 'Incorrect username or password.';
    }
}
?><!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow"><link rel="icon" type="image/webp" href="/admin/assets/favicon.webp">
<title>Sign in · AWGZO Admin</title>
<link rel="stylesheet" href="/admin/assets/admin.css">
</head><body class="auth">
<main class="auth-card">
  <img class="auth-logo" src="/admin/assets/logo.webp" alt="AWGZO Admin panel logo" width="120" height="120">
  <h1>Admin sign in</h1>
  <p class="muted">Sign in to manage messages and subscribers.</p>
  <?php if ($error): ?><div class="alert" role="alert"><?= e($error) ?></div><?php endif; ?>
  <form method="post" autocomplete="on">
    <?= csrf_field() ?>
    <label>Username or email<input name="login" required autofocus maxlength="190" autocomplete="username"></label>
    <label>Password<input type="password" name="password" required autocomplete="current-password"></label>
    <button class="btn" type="submit">Sign in</button>
  </form>
</main>
</body></html>
