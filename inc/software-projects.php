<?php
/* Software and Android apps for the Work page; covers are in assets/media. Added once by migrate(). */
return array_map(fn($r) => ['title' => $r[0], 'kind' => $r[1], 'type' => $r[2], 'image' => $r[3], 'summary' => $r[4], 'video' => $r[5]], [
    ['Order Hub', 'Software', 'software', 'assets/media/soft-order-hub.svg', 'Central order management for several WooCommerce stores, with courier booking.', 'https://orderhub.qvixgroup.com'],
    ['Edu360 School Management', 'Software', 'software', 'assets/media/soft-edu360.svg', 'School management system with a public website for each school: admission, routines, notices and results.', ''],
    ['POS Software', 'Software', 'software', 'assets/media/soft-pos.svg', 'Point of sale for shops: billing, stock, purchases and accounts.', ''],
    ['Prescription Software', 'Software', 'software', 'assets/media/soft-prescription.svg', 'Prescription writing software for doctors and clinics.', ''],
    ['Interior ERP', 'Software', 'software', 'assets/media/soft-interior-erp.svg', 'ERP for an interior firm: quotations, projects, materials, purchases and accounts.', ''],
    ['HajiraPayroll', 'Software', 'software', 'assets/media/soft-hajirapayroll.svg', 'Attendance, advance and salary sheets for a team.', ''],
    ['Warehouse Inventory', 'Software', 'software', 'assets/media/soft-warehouse.svg', 'Stock, purchases, sales and returns across shops, with SMS notices.', ''],
    ['Solar CRM', 'Software', 'software', 'assets/media/soft-solar-crm.svg', 'CRM for appointments, customers, quotes and invoices, on phone and desktop.', ''],
    ['Repair Shop Booking', 'Software', 'software', 'assets/media/soft-repair-booking.svg', 'Repair booking, ticket tracking, quotations and invoices for a service shop.', ''],
    ['Invoice Portal', 'Software', 'software', 'assets/media/soft-invoice-portal.svg', 'Business owners send invoices and expense receipts to their accountant in one place.', ''],
    ['Production Manager', 'Software', 'software', 'assets/media/soft-production.svg', 'Production jobs, staff, suppliers and daily accounts in one system.', ''],
    ['PriyoCareer - Business Idea', 'Android app', 'app', 'assets/media/soft-priyocareer.svg', 'Business ideas app for Android.', 'https://play.google.com/store/apps/details?id=com.business.priyocareer'],
    ['Chair King', 'Android app', 'app', 'assets/media/soft-chairking-app.svg', 'Shopping app for the Chair King furniture store.', 'https://play.google.com/store/apps/details?id=com.chairkingbd.com'],
    ['NurPlaza Shop', 'Android app', 'app', 'assets/media/soft-nurplaza-app.svg', 'Shopping app for NurPlaza.', 'https://play.google.com/store/apps/details?id=com.nurplazabd.shop'],
    ['Water Reminder: Drink Tracker', 'Android app', 'app', 'assets/media/soft-water-reminder.svg', 'Water intake reminder and tracker.', 'https://play.google.com/store/apps/details?id=com.omarapps.water_reminder'],
    ['শিশু শিক্ষা - Bangla English', 'Android app', 'app', 'assets/media/soft-kids-words.svg', 'Bangla and English words for children.', 'https://play.google.com/store/apps/details?id=com.qvixgroup.kids.bnenwords'],
]);
