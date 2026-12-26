<?php
declare(strict_types=1);
require __DIR__ . '/../../private/src/bootstrap.php';
require __DIR__ . '/../../private/src/site.php';
require __DIR__ . '/_layout.php';
require_login();
$pages = seo_pages(); $route = (string)($_GET['p'] ?? '');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    csrf_check(); $act = (string)($_POST['act'] ?? '');
    try {
        if ($act === 'save') {
            $route = (string)($_POST['route'] ?? ''); $file = route_file($route);
            if (!$file) throw new RuntimeException('Unknown page.');
            $v = ['title' => trim((string)$_POST['title']), 'description' => trim((string)$_POST['description']),
                  'og_image' => trim((string)$_POST['og_image']), 'robots' => trim((string)$_POST['robots'])];
            if ($v['title'] === '' || mb_strlen($v['title']) > 120) throw new RuntimeException('Title is required (max 120 characters).');
            if ($v['description'] === '' || mb_strlen($v['description']) > 320) throw new RuntimeException('Description is required (max 320 characters).');
            if ($v['og_image'] !== '' && !preg_match('#^https://awgzo\.com/[\w./-]+$#', $v['og_image'])) throw new RuntimeException('Social image must be a https://awgzo.com/... URL.');
            if (!in_array($v['robots'], ['', 'noindex', 'noindex,nofollow', 'index,follow'], true)) throw new RuntimeException('Invalid robots value.');
            backup_file($file); write_atomic($file, seo_patch((string)file_get_contents($file), $route, $v));
            db()->prepare('REPLACE INTO seo_overrides (route,title,description,og_image,robots) VALUES (?,?,?,?,?)')
                ->execute([$route, $v['title'], $v['description'], $v['og_image'] ?: null, $v['robots'] ?: null]);
            export_seo_json(); regenerate_sitemap(); flash('Saved. Search engines will see the new tags on their next visit.');
        } elseif ($act === 'robots') {
            $t = str_replace("\r", '', (string)$_POST['robots_txt']);
            if (strlen($t) > 5000) throw new RuntimeException('robots.txt is too long.');
            if (preg_match('/^\s*Disallow:\s*\/\s*$/mi', $t)) throw new RuntimeException('Refused: "Disallow: /" would hide the whole site from Google.');
            backup_file(site_root() . '/robots.txt'); write_atomic(site_root() . '/robots.txt', rtrim($t) . "\n"); flash('robots.txt saved.');
        } elseif ($act === 'sitemap') { flash('Sitemap rebuilt with ' . regenerate_sitemap() . ' pages.'); }
    } catch (Throwable $ex) { flash($ex->getMessage(), 'err'); }
    header('Location: /admin/seo.php' . ($act === 'save' ? '?p=' . urlencode($route) : '')); exit;
}

admin_header('SEO Manager', 'seo.php');
if ($route !== '' && ($file = route_file($route))):
    $cur = seo_read($file); ?>
<p><a href="/admin/seo.php">← All pages</a> · <a href="<?= e(SITE_URL . $route) ?>" target="_blank" rel="noopener">View live page</a></p>
<section class="panel"><h2><?= e($route) ?></h2>
<form method="post" class="form"><?= csrf_field() ?><input type="hidden" name="act" value="save"><input type="hidden" name="route" value="<?= e($route) ?>">
<label>Page title <small>(aim for under 60 characters, now <?= mb_strlen($cur['title']) ?>)</small><input name="title" data-count="60" required maxlength="120" value="<?= e($cur['title']) ?>"></label>
<label>Meta description <small>(120–160 characters, now <?= mb_strlen($cur['description']) ?>)</small><textarea name="description" data-count="160" required maxlength="320" rows="3"><?= e($cur['description']) ?></textarea></label>
<label>Social share image URL <small>(1200×630, https://awgzo.com/...)</small><input name="og_image" value="<?= e($cur['og_image']) ?>"></label>
<label>Search visibility<select name="robots"><?php foreach (['' => 'Indexed (default)', 'noindex' => 'Hide from Google (noindex)', 'noindex,nofollow' => 'Hide and do not follow links'] as $k => $l): ?><option value="<?= e($k) ?>" <?= $cur['robots'] === $k ? 'selected' : '' ?>><?= e($l) ?></option><?php endforeach; ?></select></label>
<button class="btn" type="submit">Save SEO changes</button></form></section>
<?php else: ?>
<p class="muted">Edit titles, descriptions, share images and indexing for every page. Changes are written into the live page HTML (a backup is kept) and into the sitemap.</p>
<section class="panel"><div class="tablewrap"><table><tr><th>Page</th><th>Title</th><th>Description</th><th></th></tr>
<?php foreach ($pages as $r => $f): $s = seo_read($f); ?>
<tr><td><?= e($r) ?></td><td><?= e($s['title']) ?><br><small><?= mb_strlen($s['title']) ?> chars</small></td>
<td><span class="badge <?= mb_strlen($s['description']) >= 120 && mb_strlen($s['description']) <= 160 ? 's-sent' : 's-pending' ?>"><?= mb_strlen($s['description']) ?> chars</span></td><td><a class="btn ghost sm" href="/admin/seo.php?p=<?= urlencode($r) ?>">Edit</a></td></tr><?php endforeach; ?></table></div></section>
<section class="panel"><h2>robots.txt</h2><form method="post" class="form"><?= csrf_field() ?><input type="hidden" name="act" value="robots">
<textarea name="robots_txt" rows="8"><?= e((string)@file_get_contents(site_root() . '/robots.txt')) ?></textarea><button class="btn" type="submit">Save robots.txt</button></form></section>
<section class="panel"><h2>Sitemap</h2><form method="post"><?= csrf_field() ?><input type="hidden" name="act" value="sitemap"><button class="btn" type="submit">Rebuild sitemap.xml</button></form></section>
<?php endif; admin_footer();
