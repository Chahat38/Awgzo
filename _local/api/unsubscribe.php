<?php
declare(strict_types=1);
require __DIR__ . '/../../private/src/bootstrap.php';
header('Content-Type: text/html; charset=utf-8'); header('X-Robots-Tag: noindex'); header('Cache-Control: no-store');
$t = (string)($_GET['t'] ?? $_POST['t'] ?? ''); $msg = ''; $done = false;
if (!preg_match('/^[a-f0-9]{64}$/', $t)) { http_response_code(404); $msg = 'This link is not valid.'; $done = true; }
elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {    // POST only, so mail scanners that pre-open links cannot unsubscribe anyone
    db()->prepare("UPDATE newsletter_subscribers SET status='unsubscribed', unsubscribed_at=NOW() WHERE unsubscribe_token=? AND status='active'")->execute([$t]);
    $msg = 'You have been unsubscribed. You will not receive further newsletters.'; $done = true;
}
?><!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Unsubscribe · AWGZO</title>
<style>body{font-family:Arial,sans-serif;background:#10191f;color:#fff;display:grid;place-items:center;min-height:100vh;margin:0}main{background:#18252d;border-top:4px solid #E86C22;padding:2rem;max-width:420px;border-radius:6px;text-align:center}button{background:#E86C22;color:#fff;border:0;padding:.7rem 1.4rem;border-radius:6px;font-size:1rem;cursor:pointer}a{color:#ee8a52}</style></head>
<body><main><h1>AWGZO</h1><?php if ($done): ?><p><?= htmlspecialchars($msg) ?></p><p><a href="https://awgzo.com/">Back to awgzo.com</a></p><?php else: ?>
<p>Do you want to stop receiving AWGZO newsletters?</p><form method="post"><input type="hidden" name="t" value="<?= htmlspecialchars($t) ?>"><button type="submit">Yes, unsubscribe me</button></form><?php endif; ?></main></body></html>
