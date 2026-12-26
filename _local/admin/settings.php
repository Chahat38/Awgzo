<?php
declare(strict_types=1);
require __DIR__ . '/../../private/src/bootstrap.php';
require __DIR__ . '/../../private/src/mail.php';
require __DIR__ . '/_layout.php';
$admin = require_login(); $pdo = db();
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    csrf_check(); $act = (string)$_POST['act'];
    if ($act === 'password') {
        $st = $pdo->prepare('SELECT password_hash FROM admin_users WHERE id=?'); $st->execute([$admin['id']]); $h = (string)$st->fetchColumn(); $n = (string)$_POST['new'];
        if (!password_verify((string)$_POST['current'], $h)) flash('Current password is incorrect.', 'err');
        elseif (strlen($n) < 12) flash('New password must be at least 12 characters.', 'err');
        elseif ($n !== (string)$_POST['confirm']) flash('The new passwords do not match.', 'err');
        else { $pdo->prepare('UPDATE admin_users SET password_hash=? WHERE id=?')->execute([password_hash($n, PASSWORD_DEFAULT), $admin['id']]); session_regenerate_id(true); flash('Password changed.'); }
    } elseif ($act === 'testmail') {
        $to = env('NOTIFY_TO');
        if (!$to) flash('Notification email is not set.', 'err');
        elseif (mail_send($to, 'AWGZO admin test email', email_wrap('<p>This is a test email from your AWGZO admin panel. Email sending works.</p>'), 'contact_notification')) flash('Test email sent to ' . $to . '.');
        else flash('Test email failed. Open Email History to see the reason.', 'err');
    } elseif ($act === 'smtp') {
        $host = trim((string)($_POST['SMTP_HOST'] ?? ''));
        $port = (int)($_POST['SMTP_PORT'] ?? 0);
        $user = trim((string)($_POST['SMTP_USER'] ?? ''));
        $from = trim((string)($_POST['MAIL_FROM'] ?? ''));
        $notify = trim((string)($_POST['NOTIFY_TO'] ?? ''));
        $hr = trim((string)($_POST['NEWSLETTER_NOTIFY_TO'] ?? ''));
        $pass = (string)($_POST['SMTP_PASS'] ?? '');
        $bad = [];
        if ($host === '' || !preg_match('/^[A-Za-z0-9.-]+$/', $host)) $bad[] = 'SMTP host';
        if ($port < 1 || $port > 65535) $bad[] = 'SMTP port';
        if ($user !== '' && !filter_var($user, FILTER_VALIDATE_EMAIL)) $bad[] = 'SMTP username';
        if (!filter_var($from, FILTER_VALIDATE_EMAIL)) $bad[] = 'From email';
        if ($notify !== '' && !filter_var($notify, FILTER_VALIDATE_EMAIL)) $bad[] = 'Contact notification email';
        if ($hr !== '' && !filter_var($hr, FILTER_VALIDATE_EMAIL)) $bad[] = 'Newsletter notification email';
        if ($bad) flash('Please check: ' . implode(', ', $bad) . '.', 'err');
        else {
            $up = ['SMTP_HOST' => $host, 'SMTP_PORT' => (string)$port, 'SMTP_USER' => $user,
                'MAIL_FROM' => $from, 'NOTIFY_TO' => $notify, 'NEWSLETTER_NOTIFY_TO' => $hr,
                'SMTP_SECURE' => !empty($_POST['SMTP_SECURE_NONE']) ? 'none' : ''];
            if ($pass !== '') $up['SMTP_PASS'] = preg_replace('/\s+/', '', $pass);
            try { env_backup(); env_save($up); flash('Email settings saved. Send a test email to confirm.'); }
            catch (Throwable $ex) { flash($ex->getMessage(), 'err'); }
        }
    }
    header('Location: /admin/settings.php'); exit;
}
admin_header('Settings', 'settings.php');
$hasPass = env('SMTP_PASS') !== '' && env('SMTP_PASS') !== null;
?>
<section class="panel"><h2>Email settings</h2>
<form method="post" class="form"><?= csrf_field() ?>
<label>SMTP host<input name="SMTP_HOST" value="<?= e((string)env('SMTP_HOST', '')) ?>" placeholder="smtp.gmail.com" required></label>
<label>SMTP port<input name="SMTP_PORT" type="number" min="1" max="65535" value="<?= e((string)env('SMTP_PORT', '587')) ?>" required></label>
<label>SMTP username (email address)<input name="SMTP_USER" type="email" value="<?= e((string)env('SMTP_USER', '')) ?>" placeholder="you@gmail.com" required></label>
<label>SMTP password<?= $hasPass ? '<small>Saved. Leave blank to keep the current password.</small>' : '' ?><input name="SMTP_PASS" type="password" placeholder="<?= $hasPass ? 'Leave blank to keep current password' : 'App password or mailbox password' ?>" autocomplete="new-password"></label>
<label>From email<input name="MAIL_FROM" type="email" value="<?= e((string)env('MAIL_FROM', '')) ?>" required></label>
<label>Contact notification email<input name="NOTIFY_TO" type="email" value="<?= e((string)env('NOTIFY_TO', '')) ?>" required></label>
<label>Newsletter notification email<input name="NEWSLETTER_NOTIFY_TO" type="email" value="<?= e((string)env('NEWSLETTER_NOTIFY_TO', 'hr@awgzo.com')) ?>" required></label>
<label class="chk fit"><input type="checkbox" name="SMTP_SECURE_NONE" value="1" <?= env('SMTP_SECURE') === 'none' ? 'checked' : '' ?>> Disable TLS/SSL (only for local relays)</label>
<p class="muted smtp-help">Port 465 uses SSL automatically and other ports use TLS. Gmail: smtp.gmail.com, port 587 and a 16-character app password. Hostinger: smtp.hostinger.com, port 465 and your mailbox password.</p>
<div class="preset-row"><button type="button" class="btn ghost sm" data-smtp-preset="gmail">Use Gmail settings</button><button type="button" class="btn ghost sm" data-smtp-preset="hostinger">Use Hostinger settings</button></div>
<div class="actions"><button class="btn inline" type="submit" name="act" value="smtp">Save email settings</button><button class="btn ghost" type="submit" name="act" value="testmail" formnovalidate>Send test email</button></div>
</form></section>
<div class="duo top"><section class="panel"><h2>Change admin password</h2><form method="post" class="form"><?= csrf_field() ?><input type="hidden" name="act" value="password">
<label>Current password<input type="password" name="current" required autocomplete="current-password"></label><label>New password (12+ characters)<input type="password" name="new" required minlength="12" autocomplete="new-password"></label>
<label>Confirm new password<input type="password" name="confirm" required minlength="12" autocomplete="new-password"></label><button class="btn inline" type="submit">Change password</button></form></section>
<section class="panel"><h2>Gmail quick guide</h2><ol class="guide-list"><li>Turn on 2-Step Verification in your Google Account.</li><li>Open Security → App passwords → create one for Mail.</li><li>Copy the 16-character password into the SMTP password box above and save.</li></ol></section></div>
<?php admin_footer();
