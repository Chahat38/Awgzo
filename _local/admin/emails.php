<?php
declare(strict_types=1);
require __DIR__ . '/../../private/src/bootstrap.php';
require __DIR__ . '/../../private/src/mail.php';
require __DIR__ . '/_layout.php';
$admin = require_login(); $pdo = db();
$tf = (string)($_GET['type'] ?? ''); $sf = (string)($_GET['status'] ?? ''); $page = max(1, (int)($_GET['p'] ?? 1)); $per = 25; $w = []; $a = [];
if (in_array($tf, ['welcome', 'contact_notification', 'admin_reply', 'newsletter_notification'], true)) { $w[] = 'email_type=?'; $a[] = $tf; }
if (in_array($sf, ['pending', 'sent', 'failed'], true)) { $w[] = 'status=?'; $a[] = $sf; }
$where = $w ? 'WHERE ' . implode(' AND ', $w) : '';
$c = $pdo->prepare("SELECT COUNT(*) FROM email_logs $where"); $c->execute($a); $total = (int)$c->fetchColumn();
$l = $pdo->prepare("SELECT recipient,email_type,subject,status,error_message,created_at FROM email_logs $where ORDER BY id DESC LIMIT $per OFFSET " . ($page - 1) * $per); $l->execute($a); $rows = $l->fetchAll();
admin_header('Email History', 'emails.php');
$k = $pdo->query('SELECT status, COUNT(*) FROM email_logs GROUP BY status')->fetchAll(PDO::FETCH_KEY_PAIR);
stat_row([['All emails', array_sum($k), 'blue'], ['Sent', $k['sent'] ?? 0, 'green'], ['Pending', $k['pending'] ?? 0, 'yellow'], ['Failed', $k['failed'] ?? 0, 'orange']]); ?>
<form method="get" class="form filters panel"><label>Type<select name="type"><option value="">All</option><?php foreach (['welcome', 'contact_notification', 'admin_reply', 'newsletter_notification'] as $t): ?><option <?= $tf === $t ? 'selected' : '' ?>><?= e($t) ?></option><?php endforeach; ?></select></label>
<label>Status<select name="status"><option value="">All</option><?php foreach (['pending', 'sent', 'failed'] as $t): ?><option <?= $sf === $t ? 'selected' : '' ?>><?= e($t) ?></option><?php endforeach; ?></select></label><button class="btn inline" type="submit">Filter</button></form>
<section class="panel"><?php if (!$rows): ?><p class="muted">No emails yet.</p><?php else: ?><div class="tablewrap"><table><tr><th>To</th><th>Type</th><th>Subject</th><th>Status</th><th>Date</th></tr>
<?php foreach ($rows as $r): ?><tr><td><div class="who"><span class="avatar"><?= e(mb_strtoupper(mb_substr($r['recipient'], 0, 1))) ?></span><div><?= e($r['recipient']) ?></div></div></td><td><?= e($r['email_type']) ?></td><td><?= e($r['subject']) ?></td><td><?= status_badge($r['status']) ?><?= $r['error_message'] ? '<br><small>' . e($r['error_message']) . '</small>' : '' ?></td><td><?= e($r['created_at']) ?></td></tr><?php endforeach; ?></table></div>
<p class="muted"><?= $total ?> total · <?php if ($page > 1): ?><a href="?<?= e(http_build_query(['type' => $tf, 'status' => $sf, 'p' => $page - 1])) ?>">← Newer</a> <?php endif; if ($page * $per < $total): ?><a href="?<?= e(http_build_query(['type' => $tf, 'status' => $sf, 'p' => $page + 1])) ?>">Older →</a><?php endif; ?></p><?php endif; ?></section>
<?php admin_footer();
