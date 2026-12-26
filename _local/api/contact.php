<?php
declare(strict_types=1);
require __DIR__ . '/../../private/src/bootstrap.php';
require __DIR__ . '/../../private/src/api.php';
require __DIR__ . '/../../private/src/mail.php';
api_boot();
try {
    $in = read_json();
    if (!empty($in['_gotcha'])) json_respond(200, ['success' => true, 'message' => 'Thanks.']);   // bots fill the hidden field
    $name = mb_substr(trim((string)($in['name'] ?? '')), 0, 120); $email = mb_substr(trim((string)($in['email'] ?? '')), 0, 190);
    $subject = mb_substr(trim((string)($in['service'] ?? $in['subject'] ?? '')), 0, 190); $msg = mb_substr(trim((string)($in['message'] ?? '')), 0, 5000);
    $phone = mb_substr(trim((string)($in['phone'] ?? '')), 0, 40); $err = [];
    if (mb_strlen($name) < 2) $err['name'] = 'Please enter your full name (at least 2 characters).';
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) $err['email'] = 'Please enter a valid email address.';
    if (mb_strlen($subject) < 2) $err['service'] = 'Please select the service you need.';
    if (mb_strlen($msg) < 10) $err['message'] = 'Please describe your project (at least 10 characters).';
    if ($phone !== '' && !preg_match('/^[0-9+()\-\s]{5,40}$/', $phone)) $phone = '';
    if ($err) json_out(400, ['success' => false, 'message' => 'Please correct the highlighted fields and try again.', 'errors' => $err]);
    rate_limit('contact', 5, 60);
    $pdo = db();
    $d = $pdo->prepare('SELECT COUNT(*) FROM contact_submissions WHERE email=? AND message=? AND created_at > (NOW() - INTERVAL 10 MINUTE)'); $d->execute([$email, $msg]);
    if ((int)$d->fetchColumn() > 0) json_respond(200, ['success' => true, 'message' => 'Thanks, we already have your message.']);
    $pdo->prepare('INSERT INTO contact_submissions (name,email,phone,subject,message) VALUES (?,?,?,?,?)')->execute([$name, $email, $phone ?: null, $subject, $msg]);
    $id = (int)$pdo->lastInsertId();
    $toNotify = trim((string)env('NOTIFY_TO', ''));
    // Respond first; send both emails after the response so the visitor is not waiting on SMTP.
    json_respond(201, ['success' => true, 'message' => 'Thanks: your brief is with us.']);
} catch (Throwable $e) {
    error_log('contact.php: ' . $e->getMessage());
    json_out(500, ['success' => false, 'message' => 'Could not send right now. Please email hello@awgzo.com.']);
}

// ---- background emails (best effort, after response) ----
if (isset($id, $name, $email, $subject, $msg, $phone)) {
    $x = static fn(string $s): string => htmlspecialchars($s, ENT_QUOTES, 'UTF-8');
    $appUrl = rtrim((string)env('APP_URL', 'https://awgzo.com'), '/');

    // 1) Notification to the admin inbox configured in Settings/Environment.
    if ($toNotify !== '' && filter_var($toNotify, FILTER_VALIDATE_EMAIL)) {
        try {
            $html = email_wrap('<h2 style="margin:0 0 12px;color:#E86C22">New website enquiry</h2><p><b>Name:</b> ' . $x($name) . '<br><b>Email:</b> ' . $x($email) . ($phone !== '' ? '<br><b>Phone:</b> ' . $x($phone) : '') . '<br><b>Subject:</b> ' . $x($subject) . '<br><b>Date:</b> ' . date('d M Y, H:i') . '</p><p style="white-space:pre-wrap;border-left:3px solid #E86C22;padding-left:12px">' . $x($msg) . '</p><p><a href="' . $x($appUrl . '/admin/contacts.php?id=' . $id) . '">Open in admin panel</a></p>');
            mail_send($toNotify, 'New enquiry: ' . $subject, $html, 'contact_notification', $id, null, $email);
        } catch (Throwable $e) {
            error_log('contact notification email failed: ' . $e->getMessage());
        }
    }

    // 2) Automatic follow-up to the person who submitted the form.
    try {
        $t = tpl_get('contact_autoreply');
        $subj = trim((string)($t['subject'] ?? ''));
        if ($subj === '') $subj = 'Thanks for contacting AWGZO';
        $body = trim((string)($t['body_html'] ?? ''));
        if ($body === '') {
            $body = '<h2 style="margin:0 0 12px;color:#E86C22">Thanks, ' . $x($name) . '.</h2><p>We received your message about <b>' . $x($subject) . '</b> and will get back to you shortly.</p><p style="white-space:pre-wrap;border-left:3px solid #E86C22;padding-left:12px">' . $x($msg) . '</p><p>— AWGZO</p>';
        } else {
            $body = tpl_fill(safe_html($body), ['name' => $x($name), 'subject' => $x($subject), 'message' => $x($msg)]);
        }
        mail_send($email, $subj, email_wrap($body), 'contact_autoreply', $id, null, null);
    } catch (Throwable $e) {
        error_log('contact auto-followup email failed: ' . $e->getMessage());
    }
}
