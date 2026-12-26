<?php
declare(strict_types=1);
require __DIR__ . '/../../private/src/bootstrap.php';
require __DIR__ . '/../../private/src/mail.php';
require __DIR__ . '/_layout.php';
$admin = require_login(); $pdo = db();
$T = ['welcome' => ['Welcome email', 'Sent to every new newsletter subscriber. An unsubscribe link is added automatically.'], 'contact_reply' => ['Contact reply', 'Wraps your reply. Placeholders: {{name}}, {{subject}}, {{message}} (your typed reply).']];
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    csrf_check(); $k = (string)$_POST['key'];
    if (isset($T[$k])) {
        $s = mb_substr(trim((string)$_POST['subject']), 0, 255); $b = safe_html(trim((string)$_POST['body']));
        if ($s === '' || $b === '') flash('Subject and body are required.', 'err');
        else { $pdo->prepare('UPDATE email_templates SET subject=?, body_html=? WHERE template_key=?')->execute([$s, $b, $k]); flash('Template saved. It will be used for future emails.'); }
    }
    header('Location: /admin/templates.php'); exit;
}
admin_header('Email Templates', 'templates.php');
echo '<div class="duo top">';
foreach ($T as $k => [$label, $help]): $t = tpl_get($k); ?>
<section class="panel"><h2><?= e($label) ?></h2><p class="muted"><?= e($help) ?> Basic HTML only (p, br, a, b, strong, em, lists, headings).</p>
<form method="post" class="form"><?= csrf_field() ?><input type="hidden" name="key" value="<?= e($k) ?>"><label>Subject<input name="subject" required maxlength="255" value="<?= e($t['subject']) ?>"></label>
<label>Body<textarea name="body" data-preview rows="10" required><?= e($t['body_html']) ?></textarea></label><button class="btn inline" type="submit">Save template</button></form></section>
<?php endforeach; echo '</div>'; admin_footer();
