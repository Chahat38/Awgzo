<?php
declare(strict_types=1);
require __DIR__ . '/../../private/src/bootstrap.php';
require __DIR__ . '/../../private/src/api.php';
require __DIR__ . '/../../private/src/mail.php';
api_boot();
try {
    $in = read_json(); $email = mb_strtolower(mb_substr(trim((string)($in['email'] ?? '')), 0, 190));
    if (!empty($in['_gotcha'])) json_respond(200, ['success' => true, 'message' => 'Subscribed to AWGZO updates.']);
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) json_out(400, ['success' => false, 'message' => 'Please provide a valid email address.']);
    rate_limit('newsletter', 5, 60);
    $pdo = db(); $st = $pdo->prepare('SELECT id, status, unsubscribe_token FROM newsletter_subscribers WHERE email=?'); $st->execute([$email]); $row = $st->fetch();
    if ($row && $row['status'] === 'active') json_respond(200, ['success' => true, 'message' => 'You are already subscribed.']);
    if ($row) { $token = $row['unsubscribe_token']; $pdo->prepare("UPDATE newsletter_subscribers SET status='active', unsubscribed_at=NULL, subscribed_at=NOW() WHERE id=?")->execute([$row['id']]); }
    else { $token = bin2hex(random_bytes(32)); $pdo->prepare('INSERT INTO newsletter_subscribers (email, unsubscribe_token) VALUES (?,?)')->execute([$email, $token]); }
    $t = tpl_get('welcome'); $url = rtrim((string)env('APP_URL', 'https://awgzo.com'), '/') . '/api/unsubscribe.php?t=' . $token;
    $welcomeSubject = $t['subject'] ?: 'Welcome to AWGZO!';
    $welcomeHtml = email_wrap(safe_html($t['body_html']), $url);
    // Admin notification recipient comes from saved settings only (newsletter setting, then general notify).
    $notifyTo = trim((string)env('NEWSLETTER_NOTIFY_TO', ''));
    if ($notifyTo === '') $notifyTo = trim((string)env('NOTIFY_TO', ''));
    // Respond first; welcome + notification emails are sent after the response.
    json_respond(201, ['success' => true, 'message' => 'Subscribed to AWGZO updates.']);
} catch (Throwable $e) { error_log('newsletter.php: ' . $e->getMessage()); json_out(500, ['success' => false, 'message' => "Couldn't subscribe right now. Please try again."]); }

// ---- background emails (best effort, after response) ----
if (!empty($email)) {
    try { mail_send($email, $welcomeSubject ?? 'Welcome to AWGZO!', $welcomeHtml ?? '', 'welcome'); }
    catch (Throwable $e) { error_log('newsletter welcome email failed: ' . $e->getMessage()); }
    if ($notifyTo !== '' && filter_var($notifyTo, FILTER_VALIDATE_EMAIL)) {
        try {
            $x = static fn(string $s): string => htmlspecialchars($s, ENT_QUOTES, 'UTF-8');
            $html = email_wrap('<h2 style="margin:0 0 12px;color:#E86C22">New newsletter subscription</h2><p><b>Email:</b> ' . $x($email) . '<br><b>Date:</b> ' . date('d M Y, H:i') . '</p><p>This address was just added to the AWGZO newsletter.</p>');
            mail_send($notifyTo, 'New newsletter subscription: ' . $email, $html, 'newsletter_notification', null, null, $email);
        } catch (Throwable $e) { error_log('newsletter notify email failed: ' . $e->getMessage()); }
    }
}
