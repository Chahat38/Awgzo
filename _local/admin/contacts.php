<?php
declare(strict_types=1);
require __DIR__ . '/../../private/src/bootstrap.php';
require __DIR__ . '/../../private/src/mail.php';
require __DIR__ . '/_layout.php';
$admin = require_login(); $pdo = db();
const STAT = ['New', 'In Progress', 'Responded', 'Closed'];
$id = (int)($_GET['id'] ?? 0);
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    csrf_check(); $act = (string)($_POST['act'] ?? ''); $cid = (int)($_POST['id'] ?? 0);
    $st = $pdo->prepare('SELECT * FROM contact_submissions WHERE id=?'); $st->execute([$cid]); $row = $st->fetch();
    if (!$row) { flash('Message not found.', 'err'); header('Location: /admin/contacts.php'); exit; }
    if ($act === 'status' && in_array($_POST['status'] ?? '', STAT, true)) { $pdo->prepare('UPDATE contact_submissions SET status=? WHERE id=?')->execute([$_POST['status'], $cid]); flash('Status updated.'); }
    elseif ($act === 'notes') { $pdo->prepare('UPDATE contact_submissions SET internal_notes=? WHERE id=?')->execute([mb_substr(trim((string)$_POST['notes']), 0, 5000), $cid]); flash('Notes saved.'); }
    elseif ($act === 'delete') { $pdo->prepare('DELETE FROM contact_submissions WHERE id=?')->execute([$cid]); flash('Message deleted.'); header('Location: /admin/contacts.php'); exit; }
    elseif ($act === 'reply') {
        $subj = mb_substr(trim((string)$_POST['subject']), 0, 190); $body = mb_substr(trim((string)$_POST['body']), 0, 10000);
        if ($subj === '' || $body === '') flash('Subject and message are required.', 'err');
        else {
            $t = tpl_get('contact_reply'); $msgHtml = '<p>' . nl2br(htmlspecialchars($body, ENT_QUOTES, 'UTF-8')) . '</p>';
            $html = email_wrap(tpl_fill(safe_html($t['body_html']), ['name' => htmlspecialchars($row['name']), 'subject' => htmlspecialchars($row['subject']), 'message' => $msgHtml]));
            if (mail_send($row['email'], $subj, $html, 'admin_reply', $cid, $body)) { $pdo->prepare("UPDATE contact_submissions SET status='Responded' WHERE id=?")->execute([$cid]); flash('Reply sent and status set to Responded.'); }
            else flash('The email could not be sent. See Email History for the reason. Status was not changed.', 'err');
        }
    }
    header('Location: /admin/contacts.php?id=' . $cid); exit;
}
if ($id > 0) {
    $st = $pdo->prepare('SELECT * FROM contact_submissions WHERE id=?'); $st->execute([$id]); $m = $st->fetch();
    if (!$m) { http_response_code(404); admin_header('Not found', 'contacts.php'); echo '<p>Message not found.</p>'; admin_footer(); exit; }
    $re = $pdo->prepare("SELECT * FROM email_logs WHERE contact_id=? AND email_type='admin_reply' ORDER BY id DESC"); $re->execute([$id]); $replies = $re->fetchAll();
    $t = tpl_get('contact_reply'); $defSubj = tpl_fill($t['subject'] ?: 'Re: {{subject}}', ['subject' => $m['subject']]);
    admin_header('Message from ' . $m['name'], 'contacts.php'); ?>
<p><a href="/admin/contacts.php">← All messages</a></p>
<div class="split"><div>
<section class="panel"><p><b>Email:</b> <a href="mailto:<?= e($m['email']) ?>"><?= e($m['email']) ?></a><?= $m['phone'] ? ' · <b>Phone:</b> ' . e($m['phone']) : '' ?><br><b>Subject:</b> <?= e($m['subject']) ?><br><b>Received:</b> <?= e($m['created_at']) ?> · <?= status_badge($m['status']) ?></p>
<p class="bubble"><?= e($m['message']) ?></p>
<form method="post" class="form"><?= csrf_field() ?><input type="hidden" name="act" value="status"><input type="hidden" name="id" value="<?= $id ?>">
<label>Status<select name="status"><?php foreach (STAT as $s): ?><option <?= $m['status'] === $s ? 'selected' : '' ?>><?= e($s) ?></option><?php endforeach; ?></select></label><button class="btn inline" type="submit">Update status</button></form></section>
<section class="panel"><h2>Reply by email</h2><form method="post" class="form"><?= csrf_field() ?><input type="hidden" name="act" value="reply"><input type="hidden" name="id" value="<?= $id ?>">
<label>Subject<input name="subject" required maxlength="190" value="<?= e($defSubj) ?>"></label><label>Message<textarea name="body" rows="8" required></textarea></label>
<button class="btn inline" type="submit">Send reply</button></form></section>
<section class="panel"><h2>Previous replies</h2><?php if (!$replies): ?><p class="muted">No replies yet.</p><?php endif; foreach ($replies as $r): ?>
<div style="border-top:1px solid var(--line);padding:.6rem 0"><small><?= e($r['created_at']) ?> · <?= status_badge(ucfirst($r['status'])) ?></small><br><b><?= e($r['subject']) ?></b><p style="white-space:pre-wrap"><?= e((string)$r['body_text']) ?></p><?= $r['error_message'] ? '<small>' . e($r['error_message']) . '</small>' : '' ?></div><?php endforeach; ?></section>
</div><aside>
<section class="panel"><h2>Internal notes</h2><form method="post" class="form"><?= csrf_field() ?><input type="hidden" name="act" value="notes"><input type="hidden" name="id" value="<?= $id ?>"><textarea name="notes" rows="4"><?= e((string)$m['internal_notes']) ?></textarea><button class="btn inline" type="submit">Save notes</button></form></section>
<form method="post" data-confirm="Delete this message permanently?"><?= csrf_field() ?><input type="hidden" name="act" value="delete"><input type="hidden" name="id" value="<?= $id ?>"><button class="btn danger inline" type="submit">Delete message</button></form>
</aside></div>
<?php admin_footer(); exit; }
$q = trim((string)($_GET['q'] ?? '')); $sf = (string)($_GET['status'] ?? ''); $page = max(1, (int)($_GET['p'] ?? 1)); $per = 20;
$w = []; $a = [];
if ($q !== '') { $like = '%' . addcslashes($q, '%_\\') . '%'; $w[] = '(name LIKE ? OR email LIKE ?)'; $a[] = $like; $a[] = $like; }
if (in_array($sf, STAT, true)) { $w[] = 'status = ?'; $a[] = $sf; }
$where = $w ? 'WHERE ' . implode(' AND ', $w) : '';
$c = $pdo->prepare("SELECT COUNT(*) FROM contact_submissions $where"); $c->execute($a); $total = (int)$c->fetchColumn();
$l = $pdo->prepare("SELECT id,name,email,subject,status,created_at FROM contact_submissions $where ORDER BY created_at DESC LIMIT $per OFFSET " . ($page - 1) * $per); $l->execute($a); $rows = $l->fetchAll();
admin_header('Contact Messages', 'contacts.php');
$k = $pdo->query('SELECT status, COUNT(*) FROM contact_submissions GROUP BY status')->fetchAll(PDO::FETCH_KEY_PAIR);
stat_row([['All messages', array_sum($k), 'blue'], ['New', $k['New'] ?? 0, 'orange'], ['In progress', $k['In Progress'] ?? 0, 'yellow'], ['Responded', $k['Responded'] ?? 0, 'green']]); ?>
<nav class="tabs"><a class="chip<?= $sf === '' ? ' on' : '' ?>" href="/admin/contacts.php">All</a><?php foreach (STAT as $s): ?><a class="chip<?= $sf === $s ? ' on' : '' ?>" href="?status=<?= urlencode($s) ?>"><?= e($s) ?></a><?php endforeach; ?></nav>
<form method="get" class="form filters panel"><label style="flex:1;min-width:180px">Search name or email<input name="q" value="<?= e($q) ?>"></label>
<label>Status<select name="status"><option value="">All</option><?php foreach (STAT as $s): ?><option <?= $sf === $s ? 'selected' : '' ?>><?= e($s) ?></option><?php endforeach; ?></select></label><button class="btn inline" type="submit">Filter</button></form>
<section class="panel"><?php if (!$rows): ?><p class="muted">No messages found.</p><?php else: ?><div class="tablewrap"><table><tr><th>From</th><th>Subject</th><th>Status</th><th>Date</th><th></th></tr>
<?php foreach ($rows as $r): ?><tr><td><div class="who"><span class="avatar"><?= e(mb_strtoupper(mb_substr($r['name'], 0, 1))) ?></span><div><?= e($r['name']) ?><br><small><?= e($r['email']) ?></small></div></div></td><td><?= e($r['subject']) ?></td><td><?= status_badge($r['status']) ?></td><td><?= e($r['created_at']) ?></td><td><a class="btn ghost sm" href="/admin/contacts.php?id=<?= (int)$r['id'] ?>">Open</a></td></tr><?php endforeach; ?></table></div>
<p class="muted"><?= $total ?> total · <?php if ($page > 1): ?><a href="?<?= e(http_build_query(['q' => $q, 'status' => $sf, 'p' => $page - 1])) ?>">← Newer</a> <?php endif; if ($page * $per < $total): ?><a href="?<?= e(http_build_query(['q' => $q, 'status' => $sf, 'p' => $page + 1])) ?>">Older →</a><?php endif; ?></p><?php endif; ?></section>
<?php admin_footer();
