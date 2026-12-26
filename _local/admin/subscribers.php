<?php
declare(strict_types=1);
require __DIR__ . '/../../private/src/bootstrap.php';
require __DIR__ . '/../../private/src/mail.php';
require __DIR__ . '/_layout.php';
$admin = require_login(); $pdo = db();
$q = trim((string)($_GET['q'] ?? '')); $sf = (string)($_GET['status'] ?? ''); $page = max(1, (int)($_GET['p'] ?? 1)); $per = 25;
$w = []; $a = [];
if ($q !== '') { $w[] = 'email LIKE ?'; $a[] = '%' . addcslashes($q, '%_\\') . '%'; }
if (in_array($sf, ['active', 'unsubscribed'], true)) { $w[] = 'status = ?'; $a[] = $sf; }
$where = $w ? 'WHERE ' . implode(' AND ', $w) : '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    csrf_check(); $sid = (int)$_POST['id'];
    if (($_POST['act'] ?? '') === 'delete') { $pdo->prepare('DELETE FROM newsletter_subscribers WHERE id=?')->execute([$sid]); flash('Subscriber deleted.'); }
    elseif (($_POST['act'] ?? '') === 'unsub') { $pdo->prepare("UPDATE newsletter_subscribers SET status='unsubscribed', unsubscribed_at=NOW() WHERE id=?")->execute([$sid]); flash('Marked as unsubscribed.'); }
    header('Location: /admin/subscribers.php'); exit;
}
if (isset($_GET['export'])) {
    $s = $pdo->prepare("SELECT email, subscribed_at, status FROM newsletter_subscribers $where ORDER BY subscribed_at DESC"); $s->execute($a);
    header('Content-Type: text/csv; charset=utf-8'); header('Content-Disposition: attachment; filename="awgzo-subscribers-' . ($sf ?: 'all') . '-' . date('Y-m-d') . '.csv"');
    $o = fopen('php://output', 'w'); fwrite($o, "\xEF\xBB\xBF"); fputcsv($o, ['Email', 'Subscription Date', 'Status']);
    $safe = fn(string $v) => preg_match('/^[=+\-@\t\r]/', $v) ? "'" . $v : $v;     // stops spreadsheet formula injection
    foreach ($s as $r) fputcsv($o, [$safe($r['email']), $r['subscribed_at'], $r['status']]);
    exit;
}
$c = $pdo->prepare("SELECT COUNT(*) FROM newsletter_subscribers $where"); $c->execute($a); $total = (int)$c->fetchColumn();
$l = $pdo->prepare("SELECT * FROM newsletter_subscribers $where ORDER BY subscribed_at DESC LIMIT $per OFFSET " . ($page - 1) * $per); $l->execute($a); $rows = $l->fetchAll();
admin_header('Newsletter Subscribers', 'subscribers.php');
$k = $pdo->query('SELECT status, COUNT(*) FROM newsletter_subscribers GROUP BY status')->fetchAll(PDO::FETCH_KEY_PAIR);
stat_row([['All subscribers', array_sum($k), 'blue'], ['Active', $k['active'] ?? 0, 'green'], ['Unsubscribed', $k['unsubscribed'] ?? 0, 'orange']]); ?>
<form method="get" class="form filters panel"><label style="flex:1;min-width:180px">Search email<input name="q" value="<?= e($q) ?>"></label>
<label>Status<select name="status"><option value="">All</option><option value="active" <?= $sf === 'active' ? 'selected' : '' ?>>Active</option><option value="unsubscribed" <?= $sf === 'unsubscribed' ? 'selected' : '' ?>>Unsubscribed</option></select></label>
<button class="btn inline" type="submit">Filter</button><button class="btn inline" type="submit" name="export" value="1">Download CSV</button></form>
<p class="muted">The CSV uses the status filter above (choose Active to export active subscribers only).</p>
<section class="panel"><?php if (!$rows): ?><p class="muted">No subscribers found.</p><?php else: ?><div class="tablewrap"><table><tr><th>Email</th><th>Status</th><th>Subscribed</th><th></th></tr>
<?php foreach ($rows as $r): ?><tr><td><div class="who"><span class="avatar"><?= e(mb_strtoupper(mb_substr($r['email'], 0, 1))) ?></span><div><?= e($r['email']) ?></div></div></td><td><?= status_badge(ucfirst($r['status'])) ?></td><td><?= e($r['subscribed_at']) ?></td><td class="acts">
<?php if ($r['status'] === 'active'): ?><form method="post"><?= csrf_field() ?><input type="hidden" name="act" value="unsub"><input type="hidden" name="id" value="<?= (int)$r['id'] ?>"><button class="btn ghost sm">Unsubscribe</button></form><?php endif; ?>
<form method="post" data-confirm="Delete this subscriber?"><?= csrf_field() ?><input type="hidden" name="act" value="delete"><input type="hidden" name="id" value="<?= (int)$r['id'] ?>"><button class="btn ghost sm">Delete</button></form></td></tr><?php endforeach; ?></table></div>
<p class="muted"><?= $total ?> total · <?php if ($page > 1): ?><a href="?<?= e(http_build_query(['q' => $q, 'status' => $sf, 'p' => $page - 1])) ?>">← Newer</a> <?php endif; if ($page * $per < $total): ?><a href="?<?= e(http_build_query(['q' => $q, 'status' => $sf, 'p' => $page + 1])) ?>">Older →</a><?php endif; ?></p><?php endif; ?></section>
<?php admin_footer();
