<?php
declare(strict_types=1);
require __DIR__ . '/../../private/src/bootstrap.php';
start_session();
if ($_SERVER['REQUEST_METHOD'] === 'POST') { csrf_check(); logout_admin(); }
header('Location: /admin/login.php');
