<?php
require_once __DIR__ . '/../../private/src/site.php';
function admin_header(string $title, string $active): void {
    $groups = [
        'Overview' => ['index.php'=>['Dashboard','M3 3h8v8H3zM13 3h8v5h-8zM13 10h8v11h-8zM3 13h8v8H3z']],
        'Audience' => ['contacts.php'=>['Contact Messages','M4 5h16v11H9l-5 4z'],'subscribers.php'=>['Newsletter Subscribers','M9 11a4 4 0 100-8 4 4 0 000 8zM2 21c0-4 3-6 7-6s7 2 7 6M17 8h5M19.5 5.5v5']],
        'Website' => ['products.php'=>['Products','M12 3l9 5v8l-9 5-9-5V8zM3 8l9 5 9-5M12 13v8'],'content.php'=>['Website Content','M5 3h10l4 4v14H5zM8 11h8M8 15h8'],'seo.php'=>['SEO Manager','M11 18a7 7 0 100-14 7 7 0 000 14zM16 16l5 5']],
        'Email' => ['templates.php'=>['Email Templates','M3 4h18v16H3zM3 9h18M9 9v11'],'emails.php'=>['Email History','M3 6h18v12H3zM3 7l9 7 9-7']],
        'System' => ['settings.php'=>['Settings','M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4']],
    ];
    ?><!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow"><link rel="icon" type="image/webp" href="/admin/assets/favicon.webp">
<title><?= e($title) ?> · AWGZO Admin</title><link rel="stylesheet" href="/admin/assets/admin.css"></head>
<body><input type="checkbox" id="navtoggle" class="navtoggle" hidden>
<aside class="sidebar"><div class="brand"><img src="/admin/assets/logo.webp" alt="AWGZO Admin panel logo" width="40" height="40"><span>AWGZO<small>Admin panel</small></span></div><nav>
<?php foreach ($groups as $group => $items): ?><p class="navgroup"><?= e($group) ?></p>
<?php foreach ($items as $file => [$label, $icon]): ?>
<a href="/admin/<?= $file ?>" class="<?= $active === $file ? 'on' : '' ?>"<?= $active === $file ? ' aria-current="page"' : '' ?>><svg viewBox="0 0 24 24" aria-hidden="true"><path d="<?= $icon ?>"/></svg><?= e($label) ?></a>
<?php endforeach; endforeach; ?>
<form method="post" action="/admin/logout.php"><?= csrf_field() ?><button class="linkbtn" type="submit">Logout</button></form>
</nav></aside><label for="navtoggle" class="scrim"></label>
<div class="shell"><header class="topbar"><label for="navtoggle" class="burger" aria-label="Menu">☰</label><h1><?= e($title) ?></h1><a class="btn ghost" href="/" target="_blank" rel="noopener">View website</a></header>
<main class="content"><?php if ($f = flash()): ?><div class="<?= $f[1] === 'err' ? 'alert' : 'okmsg' ?>" role="status"><?= e($f[0]) ?></div><?php endif; ?><?php
}
function admin_footer(): void { echo '</main></div><script src="/admin/assets/admin.js"></script></body></html>'; }
function status_badge(string $s): string {
    return '<span class="badge s-' . e(strtolower(str_replace(' ', '-', $s))) . '">' . e($s) . '</span>';
}
function stat_row(array $items): void {
    echo '<section class="cards mini">';
    foreach ($items as [$label, $n, $tone]) echo '<div class="card mini-' . e($tone) . '"><div class="lbl">' . e($label) . '</div><div class="num">' . (int)$n . '</div></div>';
    echo '</section>';
}
