<?php
require __DIR__ . '/inc/layout.php';

$email = setting('email');
$phone = setting('phone');
$wa = setting('whatsapp');
$sent = isset($_GET['sent']);
$error = FORM_ERRORS[$_GET['error'] ?? ''] ?? '';

page_start('contact');
page_hero('Contact', 'Contact', heading(t('contact', 'hero_title')), t('contact', 'hero_lead'));
?>

<section class="section" style="padding-top:0">
  <div class="container contact">
    <div class="c-info">
      <div class="label" data-reveal>Say hello</div>
<?php if ($email): ?>      <a class="big" href="mailto:<?= e($email) ?>" data-reveal><?= e($email) ?></a>
<?php endif; if ($phone): ?>      <a class="big" href="<?= is_placeholder($phone) ? '#' : e(tel_href($phone)) ?>" data-reveal><?= e($phone) ?></a>
<?php endif; ?>
      <ul class="c-list" data-reveal>
<?php if ($wa && !is_placeholder($wa)): ?>
        <li><span class="ic"><?= icon('wa') ?></span><div><b>WhatsApp</b><a href="<?= e(wa_href($wa)) ?>" target="_blank" rel="noopener">Chat with us on WhatsApp</a></div></li>
<?php endif; if (setting('address')): ?>
        <li><span class="ic"><?= icon('pin') ?></span><div><b>Studio</b><?= safe_url(setting('map_url')) ? '<a href="' . e(setting('map_url')) . '" target="_blank" rel="noopener">' . e(setting('address')) . '</a>' : '<span>' . e(setting('address')) . '</span>' ?></div></li>
<?php endif; if (setting('hours')): ?>
        <li><span class="ic"><?= icon('clock') ?></span><div><b>Hours</b><span><?= e(setting('hours')) ?></span></div></li>
<?php endif; if (setting('response_time')): ?>
        <li><span class="ic"><?= icon('bolt') ?></span><div><b>Response time</b><span><?= e(setting('response_time')) ?></span></div></li>
<?php endif; ?>
      </ul>
    </div>
    <div class="form" id="contact-form" data-reveal>
      <?php contact_form($sent, $error); ?>
    </div>
  </div>
</section>

<?php page_end();
