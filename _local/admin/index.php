<?php
declare(strict_types=1);
require __DIR__ . '/../../private/src/bootstrap.php';
require __DIR__ . '/_layout.php';
$admin = require_login();
$pdo = db();

$c = $pdo->query("SELECT COUNT(*) total,
  COALESCE(SUM(status='New'),0) new_c, COALESCE(SUM(status='In Progress'),0) pending,
  COALESCE(SUM(status='Responded'),0) responded FROM contact_submissions")->fetch();
$s = $pdo->query("SELECT COUNT(*) total, COALESCE(SUM(status='active'),0) active FROM newsletter_subscribers")->fetch();
$recentC = $pdo->query('SELECT id,name,email,subject,status,created_at FROM contact_submissions ORDER BY created_at DESC LIMIT 5')->fetchAll();
$recentS = $pdo->query('SELECT email,status,subscribed_at FROM newsletter_subscribers ORDER BY subscribed_at DESC LIMIT 5')->fetchAll();
$logs = $pdo->query('SELECT recipient,email_type,status,created_at FROM email_logs ORDER BY created_at DESC LIMIT 5')->fetchAll();

$daily = $pdo->query('SELECT DATE(created_at) d, COUNT(*) n FROM contact_submissions WHERE created_at >= CURDATE() - INTERVAL 13 DAY GROUP BY DATE(created_at)')->fetchAll(PDO::FETCH_KEY_PAIR);
$days = [];
for ($i = 13; $i >= 0; $i--) { $t = strtotime("-$i day"); $days[date('j M', $t)] = (int)($daily[date('Y-m-d', $t)] ?? 0); }
$peak = max(1, max($days));
$total = max(1, (int)$c['total']);
$icons = ['M4 5h16v11H9l-5 4z','M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18','M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2','M4 12l5 5L20 6','M3 6h18v12H3zM3 7l9 7 9-7','M9 11a4 4 0 100-8 4 4 0 000 8zM2 21c0-4 3-6 7-6s7 2 7 6M16 11l2 2 4-4'];

$cards = [['Total contact submissions',$c['total']],['New messages',$c['new_c']],['Pending messages',$c['pending']],
          ['Responded messages',$c['responded']],['Newsletter subscribers',$s['total']],['Active subscribers',$s['active']]];

admin_header('Dashboard', 'index.php'); ?>
<section class="hero">
<div><h2>Welcome back, <?= e($admin['username']) ?></h2>
<p><?= (int)$c['new_c'] ? (int)$c['new_c'] . ' new message(s) waiting for a reply.' : 'No new messages. You are all caught up.' ?></p></div>
<div class="actions"><a class="btn inline" href="/admin/contacts.php">Open messages</a><a class="btn inline soft" href="/admin/products.php">Manage products</a><a class="btn inline soft" href="/admin/content.php">Edit website</a></div>
</section>

<section class="cards"><?php foreach ($cards as $i => [$l, $n]): ?>
<div class="card stat t<?= $i ?>"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="<?= $icons[$i] ?>"/></svg><div><div class="num"><?= (int)$n ?></div><div class="lbl"><?= e($l) ?></div></div></div><?php endforeach; ?></section>

<div class="split">
<section class="panel"><div class="phead"><h2>Messages in the last 14 days</h2><span class="muted"><?= array_sum($days) ?> total</span></div>
<div class="bars"><?php foreach ($days as $d => $n): ?><div class="bar" title="<?= e($d) ?>: <?= $n ?>"><b><?= $n ?: '' ?></b><i style="height:<?= round($n / $peak * 100) ?>%"></i><span><?= (int)$d ?></span></div><?php endforeach; ?></div></section>
<section class="panel"><h2>Message status</h2>
<?php foreach (['New' => ['new_c', '#E86C22'], 'In Progress' => ['pending', '#d9a400'], 'Responded' => ['responded', '#2f9e57']] as $l => [$k, $col]): ?>
<div class="meter"><div><span><?= $l ?></span><strong><?= (int)$c[$k] ?></strong></div><p><i style="width:<?= round($c[$k] / $total * 100) ?>%;background:<?= $col ?>"></i></p></div>
<?php endforeach; ?></section>
</div>

<section class="panel"><div class="phead"><h2>Recent contact submissions</h2><a href="/admin/contacts.php">View all</a></div>
<?php if (!$recentC): ?><p class="muted">No messages yet. They will appear here when visitors use the contact form.</p><?php else: ?>
<div class="tablewrap"><table><tr><th>Name</th><th>Subject</th><th>Status</th><th>Date</th></tr>
<?php foreach ($recentC as $r): ?><tr><td><div class="who"><span class="avatar"><?= e(mb_strtoupper(mb_substr($r['name'], 0, 1))) ?></span><div><?= e($r['name']) ?><br><small><?= e($r['email']) ?></small></div></div></td>
<td><?= e($r['subject']) ?></td><td><?= status_badge($r['status']) ?></td><td><?= e(date('j M, g:i a', strtotime($r['created_at']))) ?></td></tr><?php endforeach; ?></table></div><?php endif; ?></section>

<div class="duo">
<section class="panel"><h2>Recent newsletter registrations</h2>
<?php if (!$recentS): ?><p class="muted">No subscribers yet.</p><?php else: ?>
<div class="tablewrap"><table><tr><th>Email</th><th>Status</th><th>Subscribed</th></tr>
<?php foreach ($recentS as $r): ?><tr><td><?= e($r['email']) ?></td><td><?= e($r['status']) ?></td><td><?= e($r['subscribed_at']) ?></td></tr><?php endforeach; ?></table></div><?php endif; ?></section>

<section class="panel"><h2>Latest email activity</h2>
<?php if (!$logs): ?><p class="muted">No emails sent yet.</p><?php else: ?>
<div class="tablewrap"><table><tr><th>Recipient</th><th>Type</th><th>Status</th><th>Date</th></tr>
<?php foreach ($logs as $r): ?><tr><td><?= e($r['recipient']) ?></td><td><?= e($r['email_type']) ?></td><td><?= status_badge($r['status']) ?></td><td><?= e($r['created_at']) ?></td></tr><?php endforeach; ?></table></div><?php endif; ?></section>
</div>
<?php admin_footer();
