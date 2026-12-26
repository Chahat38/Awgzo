<?php
declare(strict_types=1);
require __DIR__ . '/../../private/src/bootstrap.php';
require __DIR__ . '/_layout.php';
require_login();

/* Website Content editor (v8)
   - private/catalog.json: every text string on the live website, grouped by section.
   - private/overrides.json + public_html/content/overrides.json: "original" => "new".
     The public copy is applied on every page by /awgzo-content.js before first paint.
   - Inline editing: the text box holds the current website text. When you type new
     text and save, it replaces the old text on the website. The old text is not
     shown again (use "Restore original text" to bring the default back). */

$catalogFile = __DIR__ . '/../../private/catalog.json';
$overrideFile = __DIR__ . '/../../private/overrides.json';
$publicFile   = __DIR__ . '/../content/overrides.json';

function cms_read_json(string $file): array {
    $raw = @file_get_contents($file);
    $data = $raw === false ? [] : json_decode($raw, true);
    return is_array($data) ? $data : [];
}
function cms_write_json(string $file, array $data): void {
    $json = json_encode((object)$data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT);
    $dir = dirname($file);
    if (!is_dir($dir)) mkdir($dir, 0755, true);
    $tmp = $file . '.tmp' . bin2hex(random_bytes(3));
    if (file_put_contents($tmp, $json, LOCK_EX) === false || !rename($tmp, $file)) {
        throw new RuntimeException('Cannot write ' . basename($file));
    }
}
function cms_publish(string $overrideFile, string $publicFile, array $ov): void {
    // Never keep empty values: an empty override would blank the text on the site.
    $ov = array_filter($ov, fn($v) => is_string($v) && $v !== '');
    cms_write_json($overrideFile, $ov);
    cms_write_json($publicFile, $ov);
}

$catalog = cms_read_json($catalogFile);
$ov = cms_read_json($overrideFile);
$rows = [];
foreach ($catalog as $group => $strings) {
    if (!is_array($strings)) continue;
    foreach ($strings as $s) {
        if (is_string($s) && $s !== '') $rows[] = ['group' => (string)$group, 'original' => $s];
    }
}

$group = (string)($_GET['g'] ?? '');
$q = trim((string)($_GET['q'] ?? ''));
$changedOnly = isset($_GET['changed']);
$params = array_filter(['g' => $group, 'q' => $q, 'changed' => $changedOnly ? '1' : '']);
$back = '/admin/content.php' . ($params ? '?' . http_build_query($params) : '');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    csrf_check();
    $act = (string)($_POST['act'] ?? '');
    try {
        if ($act === 'reset') {
            cms_publish($overrideFile, $publicFile, []);
            flash('All changes removed. The website is back to its original text.');
        } else {
            $posted = (array)($_POST['ov'] ?? []);
            $saved = 0;
            foreach ($posted as $idx => $value) {
                $idx = (int)$idx;
                if (!isset($rows[$idx])) continue;
                $original = $rows[$idx]['original'];
                $value = trim((string)$value);
                $before = (string)($ov[$original] ?? '');
                if ($value === '' || $value === $original) {
                    if ($before !== '') { unset($ov[$original]); $saved++; }
                } elseif ($before !== $value) {
                    $ov[$original] = $value;
                    $saved++;
                }
            }
            cms_publish($overrideFile, $publicFile, $ov);
            flash($saved > 0
                ? 'Saved ' . $saved . ' change(s). The old text is replaced on the website. Refresh the website to see it.'
                : 'No changes to save. Edit a text box first.');
        }
    } catch (Throwable $ex) {
        flash($ex->getMessage(), 'err');
    }
    header('Location: ' . $back);
    exit;
}

function editor_kind(string $s): string {
    $t = trim(preg_replace('/\s+/u', ' ', $s) ?? '');
    if (filter_var($t, FILTER_VALIDATE_EMAIL)) return 'Email address';
    if (str_starts_with($t, 'tel:')) return 'Phone link';
    if (preg_match('/^\+?[\d\s()-]{7,}$/', $t)) return 'Phone number';
    if (preg_match('#^https?://#i', $t)) {
        $host = (string)(parse_url($t, PHP_URL_HOST) ?? '');
        $map = ['instagram.com' => 'Instagram link', 'linkedin.com' => 'LinkedIn link',
            'facebook.com' => 'Facebook link', 'youtube.com' => 'YouTube link', 'tiktok.com' => 'TikTok link',
            'calendly.com' => 'Booking link', 'whatsapp.com' => 'WhatsApp link',
            'awgzo.com' => 'AWGZO website link', 'vercel.app' => 'Demo link'];
        foreach ($map as $needle => $label) if (stripos($host, $needle) !== false) return $label;
        return 'Web address';
    }
    if (preg_match('/^(Facebook|Instagram|LinkedIn|TikTok|YouTube|X|Twitter)$/i', $t)) return 'Social media name';
    if (str_contains($t, '→')) return 'Button or link text';
    if (preg_match('/\?$/u', $t)) return 'Question';
    if (mb_strlen($t) <= 30 && !preg_match('/[.!]$/u', $t)) return 'Short heading or label';
    if (preg_match('/^[A-Z0-9\s&·,\/—°-]+$/u', $t)) return 'Heading';
    return 'Paragraph';
}
function group_help(string $g): string {
    return [
        'Social media links' => 'All social media names and links in one place. Change a link to update every button that opens that platform.',
        'Site info & contact' => 'Tagline, services list, phone, email, address, opening hours and booking links used across the website.',
        'Homepage hero, partners & FAQ' => 'Main heading, buttons, partner logos strip and frequently asked questions.',
        'Homepage services, testimonials & footer' => 'Service descriptions, client reviews, footer headings and newsletter text.',
        'Navigation, buttons & SEO text' => 'Navigation labels, buttons and page titles used across the site.',
        'Services page & shared headings' => 'Service card titles and descriptions, the Services page heading and intro, and shared service labels.',
        'Products' => 'Product names, descriptions and feature text.',
        'Products page & product details' => 'Products page intro and labels on each product detail page.',
        'Work / portfolio' => 'Portfolio project titles and descriptions.',
        'Work page & project details' => 'Work page headings and labels on each project detail page.',
        'About page' => 'Mission, vision, how we work and achievements text.',
        'Contact page' => 'Contact page heading, intro and form labels.',
        'Team section' => 'Team names, roles and bios.',
        'Onboarding steps' => 'The five onboarding steps and their text.',
        'Reality Lab & AR features' => 'Reality Lab section, camera messages and AR controls.',
        'WebXR 360° room' => 'Text shown in the 360° WebXR room.',
        'AWGZO Assistant chat' => 'Greeting and replies of the website chat assistant.',
        '404 page' => 'Text shown when a page is not found.',
        'Preview page (internal)' => 'Text on the private /preview section inspector page.',
        'SEO & page titles' => 'Page titles and search descriptions. SEO Manager also edits these.',
    ][$g] ?? 'Text shown on the website. Type the new wording and press Save & publish.';
}
function group_where(string $g): string {
    return [
        'Social media links' => 'Links on every page',
        'Site info & contact' => 'Every page: footer and contact',
        'Homepage hero, partners & FAQ' => 'Homepage: top banner, partners and FAQ',
        'Homepage services, testimonials & footer' => 'Homepage: services, reviews and footer',
        'Navigation, buttons & SEO text' => 'Top menu and buttons on every page',
        'Services page & shared headings' => 'Services page (/services)',
        'Products' => 'Products and product demo pages',
        'Products page & product details' => 'Products page (/products) and product details',
        'Work / portfolio' => 'Work page (/work) project cards',
        'Work page & project details' => 'Work page (/work) and project details',
        'About page' => 'About page (/about)',
        'Contact page' => 'Contact page (/contact) and form',
        'Team section' => 'About page: team section',
        'Onboarding steps' => 'Onboarding steps section',
        'Reality Lab & AR features' => 'Reality Lab section (/lab)',
        'WebXR 360° room' => 'Reality Lab: 360° room',
        'AWGZO Assistant chat' => 'Chat assistant on every page',
        '404 page' => '404 error page',
        'Preview page (internal)' => 'Private /preview section inspector (not indexed)',
        'SEO & page titles' => 'Browser tab titles and search descriptions',
    ][$g] ?? 'Website text';
}

admin_header('Website Content', 'content.php');
$per = []; $done = []; $shown = []; $total = count($rows);
foreach ($rows as $idx => $row) {
    $g = $row['group']; $cur = (string)($ov[$row['original']] ?? '');
    $per[$g] = ($per[$g] ?? 0) + 1;
    if ($cur !== '') $done[$g] = ($done[$g] ?? 0) + 1;
    if (($group !== '' && $g !== $group) || ($changedOnly && $cur === '')) continue;
    if ($q !== '' && stripos($row['original'], $q) === false && stripos($cur, $q) === false) continue;
    $shown[$g][$idx] = [$row['original'], $cur];
}
$doneTotal = array_sum($done);
?>
<style>
.cmsx{--c-ink:#10191f;--c-mut:#66747e;--c-line:#e4e8eb;--c-soft:#f6f8f9;--c-or:#E86C22;--c-or2:#c2540f}
.cmsx-hero{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:1rem;background:radial-gradient(circle at 92% 0,#e86c2255,transparent 55%),#10191f;color:#fff;border-radius:18px;padding:1.35rem 1.6rem;margin-bottom:1.1rem}
.cmsx-hero .eyebrow{margin:0 0 .25rem;font-size:.72rem;letter-spacing:.16em;text-transform:uppercase;color:#f0a06b;font-weight:700}
.cmsx-hero h2{margin:0;font-size:1.45rem;color:#fff}
.cmsx-hero p{margin:.3rem 0 0;color:#c2ccd2;max-width:620px;font-size:.92rem}
.cmsx-hero .pill{display:inline-flex;align-items:center;gap:.45rem;background:#ffffff1a;border:1px solid #ffffff2e;border-radius:99px;padding:.4rem .85rem;font-size:.82rem;color:#fff;white-space:nowrap}
.cmsx-hero .pill b{color:#ffb37f;font-size:.95rem}
.cmsx{display:grid;grid-template-columns:262px minmax(0,1fr);gap:1.25rem;align-items:start}
.cmsx-side{position:sticky;top:76px;display:flex;flex-direction:column;gap:1rem}
.cmsx-box{background:#fff;border:1px solid var(--c-line);border-radius:16px;box-shadow:0 1px 2px #10191f0a,0 10px 30px #10191f0a;overflow:hidden}
.cmsx-box>h2{margin:0;padding:.85rem 1rem;border-bottom:1px solid var(--c-line);background:linear-gradient(90deg,#fff5ee,#fff 70%);font-size:.95rem}
.cmsx-nav{padding:.5rem}
.cmsx-nav a{display:block;padding:.6rem .65rem;border-radius:10px;color:var(--c-ink);text-decoration:none;border:1px solid transparent}
.cmsx-nav a:hover{background:#f4f6f7}
.cmsx-nav a.on{background:#fff1e7;border-color:#f6c9a8;color:#a8410b}
.cmsx-nav .row{display:flex;justify-content:space-between;align-items:baseline;gap:.5rem;font-size:.86rem;font-weight:600}
.cmsx-nav .row span{font-size:.74rem;font-weight:500;color:var(--c-mut)}
.cmsx-nav .bar{height:4px;border-radius:99px;background:#eef1f3;margin-top:.4rem;overflow:hidden}
.cmsx-nav .bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#E86C22,#2f9e57)}
.cmsx-all{margin-bottom:.35rem;padding-bottom:.55rem;border-bottom:1px dashed var(--c-line);border-radius:10px 10px 0 0}
.cmsx-where{background:#fff;border:1px solid var(--c-line);border-left:5px solid var(--c-or);border-radius:14px;padding:1rem 1.2rem;margin-bottom:1rem;box-shadow:0 1px 2px #10191f0a}
.cmsx-where .k{font-size:.7rem;letter-spacing:.14em;text-transform:uppercase;color:var(--c-or2);font-weight:700}
.cmsx-where h2{margin:.15rem 0 .2rem;font-size:1.2rem}
.cmsx-where p{margin:0;color:#3d4850;font-size:.9rem}
.cmsx-where .meta{display:flex;flex-wrap:wrap;gap:.45rem;margin-top:.7rem}
.cmsx-where .tag{display:inline-flex;align-items:center;gap:.35rem;font-size:.78rem;background:#f4f6f7;border:1px solid var(--c-line);border-radius:99px;padding:.25rem .7rem;color:#3d4850}
.cmsx-where .tag b{color:var(--c-ink)}
.cmsx-filters{display:flex;flex-wrap:wrap;gap:.6rem;align-items:flex-end;background:#fff;border:1px solid var(--c-line);border-radius:14px;padding:.85rem 1rem;margin-bottom:1rem;box-shadow:0 1px 2px #10191f0a}
.cmsx-filters label{flex:1 1 240px;margin:0;font-size:.78rem;font-weight:600;color:#3d4850}
.cmsx-filters input[type=search]{width:100%;margin-top:.3rem}
.cmsx-filters .chk{flex:0 0 auto;display:flex;align-items:center;gap:.5rem;font-size:.84rem;font-weight:500;min-height:44px}
.cmsx-filters .btn{width:auto;min-height:44px;margin:0;padding:.6rem 1rem}
.cmsx-sec{margin:0 0 .75rem;display:flex;justify-content:space-between;align-items:baseline;gap:1rem}
.cmsx-sec h2{margin:0;font-size:1.15rem}
.cmsx-sec .hint{font-size:.82rem;color:var(--c-mut)}
.cmsx-card{background:#fff;border:1px solid var(--c-line);border-left:4px solid #dfe4e8;border-radius:14px;padding:1rem 1.1rem .9rem;margin-bottom:.85rem;box-shadow:0 6px 18px #10191f08;transition:border-color .15s,background .15s,box-shadow .15s}
.cmsx-card.dirty{border-left-color:var(--c-or);background:#fffaf6}
.cmsx-card.live{border-left-color:#2f9e57}
.cmsx-card.dirty{border-left-color:var(--c-or)}
.cmsx-card-top{display:flex;justify-content:space-between;align-items:center;gap:.75rem;margin-bottom:.55rem;flex-wrap:wrap}
.kind{display:inline-block;font-size:.7rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#56636d;background:#f1f4f6;border-radius:6px;padding:.2rem .5rem}
.badge.b-live{background:#e3f5ea;color:#1c6b36}
.badge.b-default{background:#eef1f3;color:#5a6771}
.badge.b-unsaved{background:#ffe9db;color:#a8410b}
.cmsx-card textarea{display:block;width:100%;min-height:76px;padding:.7rem .85rem;border:1.5px solid #dbe0e4;border-radius:10px;font:inherit;font-size:.94rem;line-height:1.55;background:#f9fafb;color:var(--c-ink);resize:vertical;transition:border-color .15s,box-shadow .15s,background .15s}
.cmsx-card textarea:hover{border-color:#c3cad1}
.cmsx-card textarea:focus{background:#fff;border-color:var(--c-or);box-shadow:0 0 0 3px #e86c2226;outline:0}
.cmsx-card.live textarea{background:#fff;border-color:#bfe3cc}
.cmsx-card.dirty textarea{border-color:var(--c-or);background:#fff}
.cmsx-card-foot{display:flex;justify-content:space-between;align-items:center;gap:.6rem;margin-top:.5rem;flex-wrap:wrap}
.cmsx-card-foot .muted{font-size:.78rem}
.cmsx-card-foot .btn.sm{padding:.3rem .7rem;font-size:.78rem}
.cmsx-empty{background:#fff;border:1px dashed #cfd6db;border-radius:14px;padding:2rem 1.2rem;text-align:center;color:var(--c-mut)}
.cmsx-savebar{display:flex;flex-wrap:wrap;gap:.6rem;align-items:center;position:sticky;bottom:10px;background:#ffffffF2;border:1px solid var(--c-line);border-radius:14px;padding:.8rem 1rem;margin-top:1rem;box-shadow:0 -8px 24px #10191f14,0 1px 2px #10191f0a;backdrop-filter:blur(8px);z-index:10}
.cmsx-savebar .btn{width:auto;margin:0}
.cmsx-savebar .unsaved{font-size:.84rem;font-weight:600;color:var(--c-or2)}
.cmsx-savebar .unsaved.zero{color:var(--c-mut);font-weight:500}
.cmsx-savebar .reset{margin-left:auto;color:#9b1c1c}
@media(max-width:1080px){.cmsx{grid-template-columns:1fr}.cmsx-side{position:static}.cmsx-nav{display:flex;flex-wrap:wrap;gap:.35rem}.cmsx-nav a{flex:1 1 190px}.cmsx-all{flex:1 1 100%;border-bottom:0;margin:0;padding-bottom:.6rem}}
@media(max-width:700px){.cmsx-hero{padding:1.1rem 1.15rem}.cmsx-savebar .reset{margin-left:0}.cmsx-card{padding:.9rem .85rem}.cmsx-filters .btn{flex:1 1 auto}}
</style>

<div class="cmsx">
<section class="cmsx-hero">
  <div>
    <p class="eyebrow">Website → Content</p>
    <h2>Edit your website text</h2>
    <p>Pick a section. Type the new text in place of the old text. Press <b>Save &amp; publish</b>. The old text is replaced on the website.</p>
  </div>
  <div class="pill"><b><?= $total ?></b> text blocks · <b><?= $doneTotal ?></b> changed</div>
</section>
</div>

<div class="cmsx">
<aside class="cmsx-side">
  <nav class="cmsx-box cmsx-nav" aria-label="Sections">
    <a class="cmsx-all <?= $group === '' ? 'on' : '' ?>" href="/admin/content.php">
      <div class="row"><b>All sections</b><span><?= $total ?></span></div>
    </a>
    <?php foreach (array_keys($catalog) as $g):
        $n = (int)($per[$g] ?? 0); $d = (int)($done[$g] ?? 0);
        $pct = $n > 0 ? (int)round($d / $n * 100) : 0; ?>
    <a class="<?= $group === $g ? 'on' : '' ?>" href="/admin/content.php?g=<?= urlencode($g) ?>">
      <div class="row"><b><?= e($g) ?></b><span><?= $d ?><?= $d > 0 ? '/' . $n : '' ?></span></div>
      <?php if ($d > 0): ?><div class="bar"><i style="width:<?= $pct ?>%"></i></div><?php endif; ?>
    </a>
    <?php endforeach; ?>
  </nav>
</aside>

<div>
<?php if ($group !== ''): ?>
<section class="cmsx-where">
  <div class="k">You are editing</div>
  <h2><?= e($group) ?></h2>
  <p><?= e(group_help($group)) ?></p>
  <div class="meta">
    <span class="tag">📍 Where on the site: <b><?= e(group_where($group)) ?></b></span>
    <span class="tag">Texts in this section: <b><?= (int)($per[$group] ?? 0) ?></b></span>
    <span class="tag">Changed: <b><?= (int)($done[$group] ?? 0) ?></b></span>
  </div>
</section>
<?php else: ?>
<section class="cmsx-where">
  <div class="k">You are editing</div>
  <h2>All sections</h2>
  <p>Choose a section on the left to see only that part of the website. Each text box below shows the text that is on the website right now. Type in the box to replace it.</p>
  <div class="meta">
    <span class="tag">📍 Sections: <b><?= count($catalog) ?></b></span>
    <span class="tag">Total texts: <b><?= $total ?></b></span>
    <span class="tag">Changed: <b><?= $doneTotal ?></b></span>
  </div>
</section>
<?php endif; ?>

<form method="get" class="cmsx-filters">
  <label>Search in website text<input type="search" name="q" value="<?= e($q) ?>" placeholder="Type a word or sentence"></label>
  <?php if ($group !== ''): ?><input type="hidden" name="g" value="<?= e($group) ?>"><?php endif; ?>
  <label class="chk"><input type="checkbox" name="changed" value="1" <?= $changedOnly ? 'checked' : '' ?>> Only changed</label>
  <button class="btn inline" type="submit">Search</button>
  <a class="btn ghost" href="/admin/content.php<?= $group !== '' ? '?g=' . urlencode($group) : '' ?>">Clear</a>
</form>

<form method="post" class="cmsx-editor" data-cms-form><?= csrf_field() ?>
<?php if (!$shown): ?>
<section class="cmsx-empty"><p><b>No text matches this filter.</b></p><p>Press Clear to see all text.</p></section>
<?php endif; ?>
<?php foreach ($shown as $g => $items): ?>
<div class="cmsx-sec">
  <h2><?= e($g) ?></h2>
  <span class="hint"><?= e(group_where($g)) ?> · <?= count($items) ?> text<?= count($items) === 1 ? '' : 's' ?></span>
</div>
<?php foreach ($items as $idx => [$original, $current]):
  $isLive = $current !== '';
  $value = $isLive ? $current : $original; ?>
<article class="cmsx-card<?= $isLive ? ' live' : '' ?>" data-card data-original="<?= e($original) ?>">
  <div class="cmsx-card-top">
    <span class="kind"><?= e(editor_kind($original)) ?></span>
    <span class="badge <?= $isLive ? 'b-live' : 'b-default' ?>" data-state><?= $isLive ? 'On website: your text' : 'On website: default text' ?></span>
  </div>
  <textarea name="ov[<?= $idx ?>]" rows="2" aria-label="<?= e(editor_kind($original)) ?>" data-input><?= e($value) ?></textarea>
  <div class="cmsx-card-foot">
    <span class="muted">Type here to replace the text on the website.</span>
    <?php if ($isLive): ?><button type="button" class="btn ghost sm" data-restore>Restore original text</button><?php endif; ?>
  </div>
</article>
<?php endforeach; ?>
<?php endforeach; ?>
<div class="cmsx-savebar">
  <button class="btn inline" type="submit" name="act" value="save" data-savebtn>Save &amp; publish</button>
  <span class="unsaved zero" data-unsaved>No unsaved changes</span>
  <a class="btn ghost" href="/" target="_blank" rel="noopener">Open website ↗</a>
  <button class="btn ghost reset" type="submit" name="act" value="reset" data-confirm="Remove ALL your text changes and restore the original website text?">Reset all changes</button>
</div>
</form>
</div>
</div>

<script src="/admin/assets/content.js?v=1"></script>
<?php admin_footer();
