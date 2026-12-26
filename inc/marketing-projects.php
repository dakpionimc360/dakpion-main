<?php
/* Digital marketing work for the Work page; SEO images are Search Console reports. Added once by migrate(). */
return array_map(fn($r) => ['title' => $r[0], 'kind' => $r[1], 'cats' => $r[2], 'image' => $r[3], 'summary' => $r[4], 'video' => $r[5]], [
    ['Booking tracking for a US car detailing business', 'Tracking & Analytics', 'performance', 'assets/media/mk-booking-tracking.webp', 'Client and server-side conversion tracking: Google Ads recorded 37 bookings instead of 13 on a similar budget, at $54 instead of $145 per tracked booking.', 'https://malakulmaksud.com/case-study-mobile-detailing-conversion-tracking/'],
    ['Tracking partner for an Italian marketing agency', 'Tracking & Analytics', 'performance', 'assets/media/mk-agency-tracking.svg', 'Consent, Enhanced Conversions, Meta CAPI and server-side tracking across 35 client sites on Wix and WordPress.', 'https://malakulmaksud.com/case-study-agency-tracking-partner/'],
    ['shotejbazar.com SEO', 'SEO', 'digital', 'assets/media/seo-shotejbazar.webp', '4.77K clicks and 36.2K impressions from Google Search in the last 6 months (Search Console).', 'https://shotejbazar.com'],
    ['recoverymaster.ca SEO', 'SEO', 'digital', 'assets/media/seo-recoverymaster.webp', '1.23K clicks and 154K impressions from Google Search in the last 6 months (Search Console).', 'https://recoverymaster.ca'],
    ['supremeswitchbd.com SEO', 'SEO', 'digital', 'assets/media/seo-supremeswitch.webp', '668 clicks and 9.43K impressions from Google Search in the last 6 months (Search Console).', 'https://supremeswitchbd.com'],
    ['profdrfmsiddiqui.com SEO', 'SEO', 'digital', 'assets/media/seo-fmsiddiqui.webp', '451 clicks and 5.82K impressions from Google Search in the last 6 months (Search Console).', 'https://profdrfmsiddiqui.com'],
    ['canberrasmartenergy.com.au SEO', 'SEO', 'digital', 'assets/media/seo-canberrasmart.webp', '168 clicks and 7.85K impressions from Google Search in the last 6 months (Search Console).', 'https://canberrasmartenergy.com.au'],
    ['actsolarbatteries.com.au SEO', 'SEO', 'digital', 'assets/media/seo-actsolar.webp', '38 clicks and 1.64K impressions from Google Search in the last 6 months (Search Console).', 'https://actsolarbatteries.com.au'],
]);
