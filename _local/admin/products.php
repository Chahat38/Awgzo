<?php
declare(strict_types=1);
require __DIR__ . '/../../private/src/bootstrap.php';
require __DIR__ . '/../../private/src/site.php';
require __DIR__ . '/_layout.php';
require_login();
const ICONS = ['compass' => 'Compass (tourism)', 'face' => 'Face', 'hand' => 'Hand', 'game' => 'Game', 'flask' => 'Flask (lab)'];

function pairs(string $t): array {
    $o = [];
    foreach (preg_split('/\R/', $t) as $l) { $l = trim($l); if ($l === '') continue; [$a, $b] = array_pad(explode('|', $l, 2), 2, ''); $o[] = ['title' => trim($a), 'text' => trim($b)]; }
    return array_slice($o, 0, 12);
}
function pairs_text(array $p): string { return implode("\n", array_map(fn($x) => $x['title'] . ' | ' . $x['text'], $p)); }
function safe_url(string $u, bool $http): string {
    if ($u === '') return '';
    if (preg_match($http ? '#^(https://[^\s"<>]+|/[\w./-]*)$#' : '#^/[\w./-]*$#', $u)) return $u;
    throw new RuntimeException('Invalid link: ' . $u);
}
function upload_image(string $slug): ?string {
    if (empty($_FILES['image']) || $_FILES['image']['error'] === UPLOAD_ERR_NO_FILE) return null;
    $f = $_FILES['image'];
    if ($f['error'] !== UPLOAD_ERR_OK || $f['size'] > 3 * 1024 * 1024) throw new RuntimeException('Image upload failed or is larger than 3 MB.');
    $ext = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'][(new finfo(FILEINFO_MIME_TYPE))->file($f['tmp_name'])] ?? null;
    if (!$ext || !@getimagesize($f['tmp_name'])) throw new RuntimeException('Only JPG, PNG or WebP images are allowed.');
    $dir = site_root() . '/images/products'; if (!is_dir($dir)) mkdir($dir, 0755, true);
    $name = $slug . '-' . bin2hex(random_bytes(4)) . '.' . $ext;
    if (!move_uploaded_file($f['tmp_name'], "$dir/$name")) throw new RuntimeException('Could not save the image.');
    return "/images/products/$name";
}
function build_static(array $p): void {
    $r = site_root(); $tpl = (glob("$r/products/*/index.html") ?: [null])[0];
    if (!$tpl) throw new RuntimeException('No existing product page found to use as a template.');
    $h = seo_patch((string)file_get_contents($tpl), '/products/' . $p['id'], [
        'title' => $p['seoTitle'] ?? ($p['name'] . ' | AWGZO Products'),
        'description' => mb_substr($p['seoDescription'] ?? $p['pitch']['intro'], 0, 320), 'og_image' => $p['ogImage'] ?? '', 'robots' => '']);
    $x = fn(string $s) => htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    $sk = '<div id="root"><main style="max-width:860px;margin:0 auto;padding:120px 24px 64px;font-family:system-ui,sans-serif;color:#f7f8f7"><p style="color:#e86d22;font-size:12px;letter-spacing:.18em;text-transform:uppercase">' . $x($p['tag']) . '</p><h1 style="font-size:clamp(32px,6vw,56px);line-height:1.05;margin:12px 0">' . $x($p['name']) . '</h1><p style="font-size:18px;color:#ee8a52;margin:0 0 16px">' . $x($p['pitch']['headline']) . '</p><p style="max-width:640px;line-height:1.7;color:#9fa3a5">' . $x($p['pitch']['intro']) . '</p><p style="margin-top:28px"><a href="/products" style="color:#e86d22">Back to Products</a></p></main>';
    write_atomic("$r/products/{$p['id']}/index.html", preg_replace_callback('/<div id="root">.*?<\/main>/s', fn() => $sk, $h, 1));
}
function publish_products(): void {
    $out = [];
    foreach (db()->query('SELECT * FROM products ORDER BY sort_order, id')->fetchAll() as $row) {
        $p = json_decode($row['data'], true);
        if ($row['is_published']) { $out[] = $p; build_static($p); }
        elseif ($row['is_new']) { $d = site_root() . '/products/' . $row['slug']; @unlink("$d/index.html"); @rmdir($d); }
    }
    write_atomic(site_root() . '/content/products.json', json_encode($out, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT));
    regenerate_sitemap();
}

$pdo = db(); $id = (string)($_GET['id'] ?? '');
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    csrf_check(); $act = (string)($_POST['act'] ?? '');
    try {
        if ($act === 'save') {
            $slug = strtolower(trim((string)$_POST['slug']));
            if (!preg_match('/^[a-z0-9]+(-[a-z0-9]+)*$/', $slug) || strlen($slug) < 2 || strlen($slug) > 60) throw new RuntimeException('Slug: lowercase letters, numbers and hyphens only (e.g. ar-shoe-tryon).');
            $g = fn(string $k, int $max) => mb_substr(trim((string)($_POST[$k] ?? '')), 0, $max);
            foreach (['name', 'tag', 'description', 'headline', 'intro'] as $req) if ($g($req, 2000) === '') throw new RuntimeException("$req is required.");
            $icon = in_array($_POST['icon'] ?? '', array_keys(ICONS), true) ? $_POST['icon'] : 'compass';
            $old = $pdo->prepare('SELECT data FROM products WHERE slug = ?'); $old->execute([$slug]); $prev = $old->fetchColumn();
            $prevData = $prev ? json_decode($prev, true) : [];
            $poster = upload_image($slug) ?? safe_url($g('poster', 255), false) ?: ($prevData['poster'] ?? '');
            $p = ['id' => $slug, 'name' => $g('name', 120), 'tag' => $g('tag', 80), 'description' => $g('description', 600), 'icon' => $icon,
                  'url' => safe_url($g('url', 255), true) ?: ($g('demoPath', 255) ?: "/products/$slug"),
                  'demoPath' => safe_url($g('demoPath', 255), false), 'videoUrl' => safe_url($g('videoUrl', 255), true), 'poster' => $poster,
                  'seoTitle' => $g('seoTitle', 120), 'seoDescription' => $g('seoDescription', 320), 'ogImage' => $g('ogImage', 255),
                  'pitch' => ['headline' => $g('headline', 200), 'intro' => $g('intro', 1500), 'problem' => $g('problem', 1500), 'solution' => $g('solution', 1500),
                              'value' => $g('value', 1500), 'closing' => $g('closing', 600), 'features' => pairs((string)($_POST['features'] ?? '')),
                              'steps' => pairs((string)($_POST['steps'] ?? '')),
                              'audience' => array_slice(array_values(array_filter(array_map('trim', preg_split('/\R/', (string)($_POST['audience'] ?? ''))))), 0, 12)]];
            $p = array_filter($p, fn($v) => $v !== '');
            $json = json_encode($p, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
            if ($prev) $pdo->prepare('UPDATE products SET data=?, is_published=? WHERE slug=?')->execute([$json, isset($_POST['published']) ? 1 : 0, $slug]);
            else $pdo->prepare('INSERT INTO products (slug,data,is_published,is_new) VALUES (?,?,?,?)')
                     ->execute([$slug, $json, isset($_POST['published']) ? 1 : 0, is_file(site_root() . "/products/$slug/index.html") ? 0 : 1]);
            publish_products(); flash('Product saved and published to the website.');
            header('Location: /admin/products.php?id=' . urlencode($slug)); exit;
        }
        if ($act === 'delete') {
            $s = (string)$_POST['slug']; $pdo->prepare('DELETE FROM products WHERE slug=?')->execute([$s]);
            $d = site_root() . '/products/' . basename($s);
            $n = $pdo->prepare('SELECT 1'); // built-in pages are only removed if this product created them
            if (!empty($_POST['was_new'])) { @unlink("$d/index.html"); @rmdir($d); }
            publish_products(); flash('Product deleted.');
        }
    } catch (Throwable $ex) { flash($ex->getMessage(), 'err'); header('Location: ' . ($_SERVER['HTTP_REFERER'] ?? '/admin/products.php')); exit; }
    header('Location: /admin/products.php'); exit;
}

if ($id !== '' || isset($_GET['new'])):
    $row = null; $p = [];
    if ($id !== '') { $st = $pdo->prepare('SELECT * FROM products WHERE slug=?'); $st->execute([$id]); $row = $st->fetch() ?: null; $p = $row ? json_decode($row['data'], true) : []; }
    $pt = $p['pitch'] ?? []; $v = fn(string $k, $a = null) => e((string)(($a ?? $p)[$k] ?? ''));
    admin_header($row ? 'Edit product' : 'Add product', 'products.php'); ?>
<p><a href="/admin/products.php">← All products</a><?php if ($row): ?> · <a href="<?= e(SITE_URL . '/products/' . $row['slug']) ?>" target="_blank" rel="noopener">View live page</a><?php endif; ?></p>
<form method="post" enctype="multipart/form-data" class="form"><?= csrf_field() ?><input type="hidden" name="act" value="save">
<section class="panel"><h2>Basics</h2>
<label>Name<input name="name" required maxlength="120" value="<?= $v('name') ?>"></label>
<label>Page address (slug)<input name="slug" required maxlength="60" pattern="[a-z0-9]+(-[a-z0-9]+)*" value="<?= $v('id') ?>" <?= $row ? 'readonly' : '' ?>><small>awgzo.com/products/<b>this-part</b>. Cannot change later.</small></label>
<label>Category tag<input name="tag" required maxlength="80" placeholder="AR · Retail" value="<?= $v('tag') ?>"></label>
<label>Card description<textarea name="description" required rows="3" maxlength="600"><?= $v('description') ?></textarea></label>
<label>Icon<select name="icon"><?php foreach (ICONS as $k => $l): ?><option value="<?= $k ?>" <?= ($p['icon'] ?? '') === $k ? 'selected' : '' ?>><?= e($l) ?></option><?php endforeach; ?></select></label>
<label>Image (JPG/PNG/WebP, max 3 MB)<input type="file" name="image" accept="image/jpeg,image/png,image/webp"><?php if (!empty($p['poster'])): ?><small>Current: <?= $v('poster') ?></small><?php endif; ?></label>
<label>Demo path on this site <small>(optional, e.g. /ar-bowling-game/)</small><input name="demoPath" value="<?= $v('demoPath') ?>"></label>
<label>External link <small>(optional)</small><input name="url" value="<?= $v('url') ?>"></label>
<label>Video link <small>(optional)</small><input name="videoUrl" value="<?= $v('videoUrl') ?>"></label>
<label class="chk"><input type="checkbox" name="published" <?= !$row || $row['is_published'] ? 'checked' : '' ?>> Show on the website</label></section>
<section class="panel"><h2>Product page text</h2>
<label>Headline<input name="headline" required maxlength="200" value="<?= $v('headline', $pt) ?>"></label>
<label>Introduction<textarea name="intro" required rows="4"><?= $v('intro', $pt) ?></textarea></label>
<label>The problem<textarea name="problem" rows="3"><?= $v('problem', $pt) ?></textarea></label>
<label>Our solution<textarea name="solution" rows="3"><?= $v('solution', $pt) ?></textarea></label>
<label>Value to the customer<textarea name="value" rows="3"><?= $v('value', $pt) ?></textarea></label>
<label>Closing line<textarea name="closing" rows="2"><?= $v('closing', $pt) ?></textarea></label>
<label>Features <small>(one per line: Title | text)</small><textarea name="features" rows="5"><?= e(pairs_text($pt['features'] ?? [])) ?></textarea></label>
<label>How it works <small>(one per line: Title | text)</small><textarea name="steps" rows="4"><?= e(pairs_text($pt['steps'] ?? [])) ?></textarea></label>
<label>Who it is for <small>(one per line)</small><textarea name="audience" rows="4"><?= e(implode("\n", $pt['audience'] ?? [])) ?></textarea></label></section>
<section class="panel"><h2>SEO for this product</h2>
<label>Search title <small>(blank = “Name | AWGZO Products”)</small><input name="seoTitle" maxlength="120" value="<?= $v('seoTitle') ?>"></label>
<label>Search description <small>(blank = introduction)</small><textarea name="seoDescription" rows="3" maxlength="320"><?= $v('seoDescription') ?></textarea></label>
<label>Social share image URL <small>(https://awgzo.com/...)</small><input name="ogImage" value="<?= $v('ogImage') ?>"></label></section>
<div class="savebar"><button class="btn inline" type="submit">Save and publish</button></div></form>
<?php if ($row): ?><form method="post" class="form"><?= csrf_field() ?><input type="hidden" name="act" value="delete"><input type="hidden" name="slug" value="<?= e($row['slug']) ?>"><?= $row['is_new'] ? '<input type="hidden" name="was_new" value="1">' : '' ?><button class="btn danger" type="submit">Delete this product</button></form><?php endif;
    admin_footer(); exit;
endif;

$rows = $pdo->query('SELECT slug,data,is_published,updated_at FROM products ORDER BY sort_order,id')->fetchAll();
admin_header('Products', 'products.php');
$live = count(array_filter($rows, fn($r) => (bool)$r['is_published']));
stat_row([['Products', count($rows), 'blue'], ['Live', $live, 'green'], ['Hidden', count($rows) - $live, 'yellow']]); ?>
<div class="phead"><span class="muted"><?= count($rows) ?> product(s)</span><a class="btn inline" href="/admin/products.php?new=1">+ Add product</a></div>
<p class="muted">The five original products stay as they are. To change one, add a product with the same slug (e.g. ar-bowling-game) and your version replaces it.</p>
<section class="panel"><?php if (!$rows): ?><p class="muted">No admin-managed products yet. Add your first product to publish it on /products.</p><?php else: ?>
<div class="tablewrap"><table><tr><th>Name</th><th>Page</th><th>Status</th><th>Updated</th><th></th></tr>
<?php foreach ($rows as $r): $d = json_decode($r['data'], true); ?>
<tr><td><div class="who"><span class="avatar"><?= e(mb_strtoupper(mb_substr(($d['name'] ?? ''), 0, 1))) ?></span><div><?= e(($d['name'] ?? '')) ?></div></div></td><td>/products/<?= e($r['slug']) ?></td><td><span class="badge <?= $r['is_published'] ? 's-active' : 's-closed' ?>"><?= $r['is_published'] ? 'Live' : 'Hidden' ?></span></td><td><?= e($r['updated_at']) ?></td><td><a class="btn ghost sm" href="/admin/products.php?id=<?= urlencode($r['slug']) ?>">Edit</a></td></tr><?php endforeach; ?></table></div><?php endif; ?></section>
<?php admin_footer();
