<?php
require_once 'config.php';

$action = isset($_GET['action']) ? $_GET['action'] : '';
$data = json_decode(file_get_contents("php://input"), true);

if (!$data) {
    $data = $_POST;
}

switch ($action) {
    case 'list':
        try {
            // Etkinlikleri ve organizatör bilgilerini çek
            $stmt = $conn->query("SELECT e.*, u.name as org_name, u.surname as org_surname, u.avatar as org_avatar FROM events e JOIN users u ON e.organizer_email = u.email ORDER BY e.id DESC");
            $events = $stmt->fetchAll(PDO::FETCH_ASSOC);

            // Her bir etkinlik için katılımcı listesini çek
            foreach ($events as &$evt) {
                $evt['id'] = (int)$evt['id'];
                $evt['capacity'] = (int)$evt['capacity'];
                $evt['featured'] = (bool)$evt['featured'];
                
                $evt['organizer'] = [
                    'name' => $evt['org_name'] . ' ' . $evt['org_surname'],
                    'email' => $evt['organizer_email'],
                    'avatar' => $evt['org_avatar']
                ];
                unset($evt['org_name'], $evt['org_surname'], $evt['org_avatar']);

                $p_stmt = $conn->prepare("SELECT u.name, u.surname, u.email, u.avatar FROM event_participants ep JOIN users u ON ep.user_email = u.email WHERE ep.event_id = ?");
                $p_stmt->execute([$evt['id']]);
                $evt['attendees'] = $p_stmt->fetchAll(PDO::FETCH_ASSOC) ?: [];
            }

            echo json_encode(["success" => true, "events" => $events]);
        } catch (PDOException $e) {
            echo json_encode(["success" => false, "message" => "Etkinlikler listelenirken hata oluştu: " . $e->getMessage()]);
        }
        break;

    case 'create':
        $title = isset($data['title']) ? trim($data['title']) : '';
        $description = isset($data['description']) ? trim($data['description']) : '';
        $category = isset($data['category']) ? trim($data['category']) : '';
        $date = isset($data['date']) ? trim($data['date']) : '';
        $time = isset($data['time']) ? trim($data['time']) : '';
        $location = isset($data['location']) ? trim($data['location']) : '';
        $city = isset($data['city']) ? trim($data['city']) : '';
        $capacity = isset($data['capacity']) ? (int)$data['capacity'] : 100;
        $image = isset($data['image']) ? $data['image'] : '';
        $organizer_email = isset($data['organizer_email']) ? trim($data['organizer_email']) : '';

        if (empty($title) || empty($description) || empty($category) || empty($date) || empty($time) || empty($location) || empty($city) || empty($organizer_email)) {
            echo json_encode(["success" => false, "message" => "Zorunlu alanlar doldurulmalıdır."]);
            exit;
        }

        if (empty($image)) {
            $image = 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&q=80&w=800';
        }

        try {
            $insert = $conn->prepare("INSERT INTO events (title, description, category, date, time, location, city, capacity, image, organizer_email, featured) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)");
            $insert->execute([$title, $description, $category, $date, $time, $location, $city, $capacity, $image, $organizer_email]);
            $eventId = $conn->lastInsertId();

            echo json_encode(["success" => true, "eventId" => (int)$eventId]);
        } catch (PDOException $e) {
            echo json_encode(["success" => false, "message" => "Etkinlik oluşturulurken hata oluştu: " . $e->getMessage()]);
        }
        break;

    case 'update':
        $id = isset($data['id']) ? (int)$data['id'] : 0;
        $title = isset($data['title']) ? trim($data['title']) : '';
        $description = isset($data['description']) ? trim($data['description']) : '';
        $category = isset($data['category']) ? trim($data['category']) : '';
        $date = isset($data['date']) ? trim($data['date']) : '';
        $time = isset($data['time']) ? trim($data['time']) : '';
        $location = isset($data['location']) ? trim($data['location']) : '';
        $city = isset($data['city']) ? trim($data['city']) : '';
        $capacity = isset($data['capacity']) ? (int)$data['capacity'] : 100;
        $image = isset($data['image']) ? $data['image'] : '';

        if ($id === 0 || empty($title) || empty($description) || empty($category) || empty($date) || empty($time) || empty($location) || empty($city)) {
            echo json_encode(["success" => false, "message" => "Zorunlu alanlar doldurulmalıdır."]);
            exit;
        }

        try {
            $update = $conn->prepare("UPDATE events SET title = ?, description = ?, category = ?, date = ?, time = ?, location = ?, city = ?, capacity = ?, image = ? WHERE id = ?");
            $update->execute([$title, $description, $category, $date, $time, $location, $city, $capacity, $image, $id]);

            echo json_encode(["success" => true, "message" => "Etkinlik başarıyla güncellendi."]);
        } catch (PDOException $e) {
            echo json_encode(["success" => false, "message" => "Etkinlik güncellenirken hata oluştu: " . $e->getMessage()]);
        }
        break;

    case 'delete':
        $id = isset($data['id']) ? (int)$data['id'] : 0;
        if ($id === 0) {
            echo json_encode(["success" => false, "message" => "Geçersiz etkinlik ID."]);
            exit;
        }

        try {
            $delete = $conn->prepare("DELETE FROM events WHERE id = ?");
            $delete->execute([$id]);

            echo json_encode(["success" => true, "message" => "Etkinlik başarıyla silindi."]);
        } catch (PDOException $e) {
            echo json_encode(["success" => false, "message" => "Etkinlik silinirken hata oluştu: " . $e->getMessage()]);
        }
        break;

    case 'join':
        $eventId = isset($data['eventId']) ? (int)$data['eventId'] : 0;
        $email = isset($data['email']) ? trim($data['email']) : '';

        if ($eventId === 0 || empty($email)) {
            echo json_encode(["success" => false, "message" => "Eksik parametre."]);
            exit;
        }

        try {
            // Katılım kontrolü
            $stmt = $conn->prepare("SELECT COUNT(*) FROM event_participants WHERE event_id = ? AND LOWER(user_email) = LOWER(?)");
            $stmt->execute([$eventId, $email]);
            $isJoined = $stmt->fetchColumn() > 0;

            if ($isJoined) {
                // Katılımı iptal et
                $delete = $conn->prepare("DELETE FROM event_participants WHERE event_id = ? AND LOWER(user_email) = LOWER(?)");
                $delete->execute([$eventId, $email]);
                echo json_encode(["success" => true, "joined" => false, "message" => "Etkinlik katılımınız iptal edildi."]);
            } else {
                // Kontenjan kontrolü
                $cap_stmt = $conn->prepare("SELECT capacity FROM events WHERE id = ?");
                $cap_stmt->execute([$eventId]);
                $capacity = $cap_stmt->fetchColumn();

                $count_stmt = $conn->prepare("SELECT COUNT(*) FROM event_participants WHERE event_id = ?");
                $count_stmt->execute([$eventId]);
                $currentCount = $count_stmt->fetchColumn();

                if ($currentCount >= $capacity) {
                    echo json_encode(["success" => false, "message" => "Üzgünüz, bu etkinliğin kontenjanı dolu!"]);
                    exit;
                }

                // Katıl
                $insert = $conn->prepare("INSERT INTO event_participants (event_id, user_email) VALUES (?, ?)");
                $insert->execute([$eventId, $email]);
                echo json_encode(["success" => true, "joined" => true, "message" => "Etkinliğe katılım kaydınız başarıyla yapıldı!"]);
            }
        } catch (PDOException $e) {
            echo json_encode(["success" => false, "message" => "Katılım işlemi sırasında hata oluştu: " . $e->getMessage()]);
        }
        break;

    case 'favorite':
        $eventId = isset($data['eventId']) ? (int)$data['eventId'] : 0;
        $email = isset($data['email']) ? trim($data['email']) : '';

        if ($eventId === 0 || empty($email)) {
            echo json_encode(["success" => false, "message" => "Eksik parametre."]);
            exit;
        }

        try {
            $stmt = $conn->prepare("SELECT COUNT(*) FROM event_favorites WHERE event_id = ? AND LOWER(user_email) = LOWER(?)");
            $stmt->execute([$eventId, $email]);
            $isFavorited = $stmt->fetchColumn() > 0;

            if ($isFavorited) {
                $delete = $conn->prepare("DELETE FROM event_favorites WHERE event_id = ? AND LOWER(user_email) = LOWER(?)");
                $delete->execute([$eventId, $email]);
                echo json_encode(["success" => true, "favorited" => false, "message" => "Etkinlik favorilerinizden çıkarıldı."]);
            } else {
                $insert = $conn->prepare("INSERT INTO event_favorites (event_id, user_email) VALUES (?, ?)");
                $insert->execute([$eventId, $email]);
                echo json_encode(["success" => true, "favorited" => true, "message" => "Etkinlik favorilerinize eklendi!"]);
            }
        } catch (PDOException $e) {
            echo json_encode(["success" => false, "message" => "Favori işlemi sırasında hata oluştu: " . $e->getMessage()]);
        }
        break;

    case 'listJoinedAndFavorites':
        $email = isset($_GET['email']) ? trim($_GET['email']) : '';
        if (empty($email)) {
            echo json_encode(["favorites" => [], "joinedEvents" => []]);
            exit;
        }

        try {
            $fav_stmt = $conn->prepare("SELECT event_id FROM event_favorites WHERE LOWER(user_email) = LOWER(?)");
            $fav_stmt->execute([$email]);
            $favorites = $fav_stmt->fetchAll(PDO::FETCH_COLUMN) ?: [];

            $join_stmt = $conn->prepare("SELECT event_id FROM event_participants WHERE LOWER(user_email) = LOWER(?)");
            $join_stmt->execute([$email]);
            $joinedEvents = $join_stmt->fetchAll(PDO::FETCH_COLUMN) ?: [];

            // JavaScript'te karşılaştırma kolay olsun diye ID'leri tam sayı yapıyoruz
            $favorites = array_map('intval', $favorites);
            $joinedEvents = array_map('intval', $joinedEvents);

            echo json_encode([
                "favorites" => $favorites,
                "joinedEvents" => $joinedEvents
            ]);
        } catch (PDOException $e) {
            echo json_encode(["favorites" => [], "joinedEvents" => []]);
        }
        break;

    default:
        echo json_encode(["success" => false, "message" => "Geçersiz işlem."]);
        break;
}
?>
