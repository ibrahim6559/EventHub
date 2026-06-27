<?php
require_once 'config.php';

try {
    // 1. Veritabanını oluştur
    $conn->exec("CREATE DATABASE IF NOT EXISTS eventhub_db CHARACTER SET utf8 COLLATE utf8_general_ci;");
    $conn->exec("USE eventhub_db;");

    // 2. Tabloları oluştur
    $sql_users = "CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        name VARCHAR(100) NOT NULL,
        surname VARCHAR(100) NOT NULL,
        phone VARCHAR(20) NOT NULL,
        city VARCHAR(50) NOT NULL,
        interests TEXT NULL,
        avatar LONGTEXT NULL,
        reset_token VARCHAR(255) NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8;";
    $conn->exec($sql_users);

    $sql_events = "CREATE TABLE IF NOT EXISTS events (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        category VARCHAR(100) NOT NULL,
        date DATE NOT NULL,
        time TIME NOT NULL,
        location VARCHAR(255) NOT NULL,
        city VARCHAR(100) NOT NULL,
        capacity INT NOT NULL,
        image LONGTEXT NULL,
        organizer_email VARCHAR(255) NOT NULL,
        featured TINYINT(1) DEFAULT 0,
        FOREIGN KEY (organizer_email) REFERENCES users(email) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8;";
    $conn->exec($sql_events);

    $sql_participants = "CREATE TABLE IF NOT EXISTS event_participants (
        id INT AUTO_INCREMENT PRIMARY KEY,
        event_id INT NOT NULL,
        user_email VARCHAR(255) NOT NULL,
        UNIQUE(event_id, user_email),
        FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8;";
    $conn->exec($sql_participants);

    $sql_favorites = "CREATE TABLE IF NOT EXISTS event_favorites (
        id INT AUTO_INCREMENT PRIMARY KEY,
        event_id INT NOT NULL,
        user_email VARCHAR(255) NOT NULL,
        UNIQUE(event_id, user_email),
        FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8;";
    $conn->exec($sql_favorites);

    $sql_notifications = "CREATE TABLE IF NOT EXISTS notifications (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_email VARCHAR(255) NOT NULL,
        title VARCHAR(255) NOT NULL,
        message TEXT NOT NULL,
        type VARCHAR(50) NOT NULL,
        is_read TINYINT(1) DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8;";
    $conn->exec($sql_notifications);

    // 3. Demo Kullanıcıları Ekle (Eğer yoksa)
    $stmt = $conn->prepare("SELECT COUNT(*) FROM users WHERE email = ?");
    $stmt->execute(['admin@eventhub.com']);
    if ($stmt->fetchColumn() == 0) {
        $insert_user = $conn->prepare("INSERT INTO users (email, password, name, surname, phone, city, interests, avatar) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
        $insert_user->execute([
            'admin@eventhub.com',
            'password123',
            'Can',
            'Yılmaz',
            '5551234567',
            'İstanbul',
            '["Teknoloji", "Müzik", "Tiyatro"]',
            'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200'
        ]);
        
        // Diğer organizatör kullanıcıları da ekleyelim (etkinlikler için referans bütünlüğü adına)
        $orgs = [
            ['info@yazilimdernegi.org', 'password123', 'Ahmet', 'Yazıcı', '5551111111', 'İstanbul', '[]', 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?auto=format&fit=crop&w=100'],
            ['contact@kadikoykultursanat.org', 'password123', 'Zeynep', 'Kültür', '5552222222', 'İstanbul', '[]', 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=100'],
            ['lezzet@urlagurme.com', 'password123', 'Ege', 'Gurme', '5553333333', 'İzmir', '[]', 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=100'],
            ['info@nevsehirdoga.org', 'password123', 'Murat', 'Doğa', '5554444444', 'Nevşehir', '[]', 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=100'],
            ['sergi@arkassanat.com', 'password123', 'Arkas', 'Sanat', '5555555555', 'İzmir', '[]', 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&w=100'],
            ['kayit@akademiplus.com', 'password123', 'Eğitim', 'Akademi', '5556666666', 'Ankara', '[]', 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=100'],
            ['hello@startupnetwork.co', 'password123', 'Hakan', 'Girişim', '5557777777', 'İstanbul', '[]', 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=100'],
            ['iletisim@bursabisiklet.org', 'password123', 'Bisiklet', 'Derneği', '5558888888', 'Bursa', '[]', 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=100'],
            ['bilet@antalyakonser.com', 'password123', 'Antalya', 'Konser', '5559999999', 'Antalya', '[]', 'https://images.unsplash.com/photo-1482440308425-276ad0f28b19?auto=format&fit=crop&w=100'],
            ['tiyatro@devlettiyatrosu.gov.tr', 'password123', 'Devlet', 'Tiyatroları', '5550000000', 'Ankara', '[]', 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=100']
        ];
        
        foreach ($orgs as $org) {
            $insert_user->execute($org);
        }
    }

    // 4. Hazır Etkinlikleri Ekle (Eğer tablo boşsa)
    $stmt = $conn->query("SELECT COUNT(*) FROM events");
    if ($stmt->fetchColumn() == 0) {
        $insert_event = $conn->prepare("INSERT INTO events (id, title, description, category, date, time, location, city, capacity, image, organizer_email, featured) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
        
        $events = [
            [
                1,
                'Yapay Zeka ve Gelecek Kongresi 2026',
                'Yapay zeka teknolojilerinin geleceğini, endüstrideki uygulamalarını ve etik boyutlarını ele alacağımız bu prestijli kongrede; alanında uzman yerli ve yabancı konuşmacılar yer alacaktır. Networking fırsatları, panel tartışmaları ve atölye çalışmaları sizi bekliyor.',
                'Teknoloji',
                '2026-07-15',
                '09:30',
                'İstanbul Kongre Merkezi, Harbiye',
                'İstanbul',
                500,
                'https://images.unsplash.com/photo-1591453089816-0fbb971b454c?auto=format&fit=crop&q=80&w=800',
                'info@yazilimdernegi.org',
                1
            ],
            [
                2,
                'Açık Hava Caz Festivali',
                'Yaz akşamlarının vazgeçilmezi caz tınılarıyla buluşuyor. Yeşillikler içinde, doğayla baş başa yerli caz sanatçılarının canlı performanslarını dinleyeceğimiz bu eşsiz geceyi kaçırmayın. Kendi sandalyenizi alıp gelebilirsiniz.',
                'Müzik',
                '2026-06-30',
                '19:00',
                'KüçükÇiftlik Park, Kadıköy',
                'İstanbul',
                1000,
                'https://images.unsplash.com/photo-1511192336575-5a79af67a629?auto=format&fit=crop&q=80&w=800',
                'contact@kadikoykultursanat.org',
                1
            ],
            [
                3,
                'Ege Gastronomi ve Gurme Günleri',
                'Ege mutfağının en seçkin lezzetleri, zeytinyağlıları, deniz ürünleri ve meşhur şaraplarının tadılacağı harika bir hafta sonu etkinliği. Ünlü şeflerin eşliğinde tadım seansları ve mutfak sırları atölyelerine davetlisiniz.',
                'Eğlence',
                '2026-07-05',
                '11:00',
                'Urla Bağ Yolu',
                'İzmir',
                250,
                'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&q=80&w=800',
                'lezzet@urlagurme.com',
                0
            ],
            [
                4,
                'Kapadokya Balon ve Doğa Festivali',
                'Gökyüzünün rengarenk balonlarla şenlendiği, Kapadokya peri bacalarının büyüleyici atmosferinde sabahın ilk ışıklarıyla başlayacak yürüyüş ve fotoğraf maratonu. Akşam saatlerinde ise akustik konserler düzenlenecektir.',
                'Spor',
                '2026-07-20',
                '05:30',
                'Göreme Festival Alanı',
                'Nevşehir',
                300,
                'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=800',
                'info@nevsehirdoga.org',
                1
            ],
            [
                5,
                'Modern Sanat Sergisi: "Sınırların Ötesi"',
                'Karma resim, heykel ve dijital enstalasyon çalışmalarının bir araya geldiği bu sergide, genç sanatçıların sınırlara ve toplumsal normlara bakış açısını keşfedeceksiniz. Küratör eşliğindeki turlar günde iki defa yapılacaktır.',
                'Sanat',
                '2026-06-26',
                '13:00',
                'Arkas Sanat Merkezi',
                'İzmir',
                150,
                'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&q=80&w=800',
                'sergi@arkassanat.com',
                0
            ],
            [
                6,
                'Etkili İletişim ve Beden Dili Eğitimi',
                'İş ve sosyal hayatınızda ilişkilerinizi güçlendirecek, ikna kabiliyetinizi artıracak, beden dilini doğru okuma ve hitabet sanatı üzerine uygulamalı bir kişisel gelişim semineri. Katılımcılara e-sertifika verilecektir.',
                'Eğitim',
                '2026-07-10',
                '14:00',
                'ATO Congresium salon C',
                'Ankara',
                120,
                'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&q=80&w=800',
                'kayit@akademiplus.com',
                0
            ],
            [
                7,
                'Startup ve Yatırımcı Zirvesi',
                'Türkiye\'nin en parlak girişimcileri ile yatırımcılarını buluşturan büyük buluşma. Erken aşama girişimlerin sunumları, melek yatırımcı panelleri ve özel B2B görüşme odalarıyla girişim ekosisteminin kalbi burada atacak.',
                'İş',
                '2026-07-08',
                '10:00',
                'Kolektif House Levent',
                'İstanbul',
                200,
                'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=800',
                'hello@startupnetwork.co',
                0
            ],
            [
                8,
                'Bursa Bisiklet ve Doğa Turu',
                'Doğa severlerle pedal çeviriyoruz! Nilüfer ilçesinden başlayarak Gölyazı yarımadasına kadar uzanan 25 kilometrelik düz parkurumuzda, göl manzarasında pedal basacağız. Kask takılması zorunludur. Öğle yemeği ikram edilecektir.',
                'Spor',
                '2026-06-26',
                '09:00',
                'Nilüfer Belediyesi Önü',
                'Bursa',
                100,
                'https://images.unsplash.com/photo-1541614101331-1a5a3a194e92?auto=format&fit=crop&q=80&w=800',
                'iletisim@bursabisiklet.org',
                0
            ],
            [
                9,
                'Rock müziğin Efsaneleri Konseri',
                '90\'lar ve 2000\'ler Türkçe Rock müziğinin en sevilen grupları tek sahnede buluşuyor. Duman, Mor ve Ötesi, ve Athena şarkıları eşliğinde 5 saatlik kesintisiz bir enerji patlaması yaşamak için biletlerinizi hemen ayırtın.',
                'Müzik',
                '2026-07-28',
                '18:00',
                'Antalya Açıkhava Tiyatrosu',
                'Antalya',
                1500,
                'https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?auto=format&fit=crop&q=80&w=800',
                'bilet@antalyakonser.com',
                0
            ],
            [
                10,
                'Shakespeare Eseri: \"Hamlet\" Tiyatro Oyunu',
                'Usta tiyatro oyuncularının sahneleyeceği, trajedinin ve intikamın zamansız klasiği Hamlet. İki perdelik bu dev prodüksiyon, ödüllü yönetmen Kemal Başar tarafından modern bir sahne tasarımıyla tiyatroseverlere sunuluyor.',
                'Sanat',
                '2026-07-02',
                '20:30',
                'Şinasi Sahnesi',
                'Ankara',
                350,
                'https://images.unsplash.com/photo-1585699324551-f6c309eed262?auto=format&fit=crop&q=80&w=800',
                'tiyatro@devlettiyatrosu.gov.tr',
                0
            ]
        ];

        foreach ($events as $evt) {
            $insert_event->execute($evt);
        }
        
        // Hazır katılım ve beğeni ekleyelim (deneme amaçlı)
        $conn->exec("INSERT IGNORE INTO event_participants (event_id, user_email) VALUES (1, 'admin@eventhub.com')");
        $conn->exec("INSERT IGNORE INTO event_favorites (event_id, user_email) VALUES (1, 'admin@eventhub.com')");
        $conn->exec("INSERT IGNORE INTO event_favorites (event_id, user_email) VALUES (2, 'admin@eventhub.com')");
    }

    echo json_encode([
        "success" => true,
        "message" => "Veritabanı, tablolar ve başlangıç verileri başarıyla oluşturuldu!"
    ]);

} catch (PDOException $e) {
    echo json_encode([
        "success" => false,
        "message" => "Kurulum sırasında hata oluştu: " . $e->getMessage()
    ]);
}
?>
