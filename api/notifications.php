<?php
require_once 'config.php';

$action = isset($_GET['action']) ? $_GET['action'] : '';
$data = json_decode(file_get_contents("php://input"), true);

if (!$data) {
    $data = $_POST;
}

switch ($action) {
    case 'list':
        $email = isset($_GET['email']) ? trim($_GET['email']) : '';
        if (empty($email)) {
            echo json_encode(["success" => true, "notifications" => []]);
            exit;
        }

        try {
            $stmt = $conn->prepare("SELECT id, title, message as content, type, created_at as date, is_read as isRead FROM notifications WHERE LOWER(user_email) = LOWER(?) ORDER BY id DESC");
            $stmt->execute([$email]);
            $notifications = $stmt->fetchAll(PDO::FETCH_ASSOC);

            // Format boolean and integer fields properly for React
            foreach ($notifications as &$notif) {
                $notif['id'] = (int)$notif['id'];
                $notif['isRead'] = (bool)$notif['isRead'];
            }

            echo json_encode(["success" => true, "notifications" => $notifications]);
        } catch (PDOException $e) {
            echo json_encode(["success" => false, "message" => "Bildirimler listelenirken hata oluştu: " . $e->getMessage()]);
        }
        break;

    case 'add':
        $email = isset($data['email']) ? trim($data['email']) : '';
        $title = isset($data['title']) ? trim($data['title']) : '';
        $content = isset($data['content']) ? trim($data['content']) : '';
        $type = isset($data['type']) ? trim($data['type']) : 'info';

        if (empty($title) || empty($content)) {
            echo json_encode(["success" => false, "message" => "Başlık ve içerik gereklidir."]);
            exit;
        }

        try {
            if ($email === 'all' || empty($email)) {
                // Tüm kullanıcılara ekle
                $users_stmt = $conn->query("SELECT email FROM users");
                $emails = $users_stmt->fetchAll(PDO::FETCH_COLUMN);
                
                $insert = $conn->prepare("INSERT INTO notifications (user_email, title, message, type, is_read) VALUES (?, ?, ?, ?, 0)");
                foreach ($emails as $user_email) {
                    $insert->execute([$user_email, $title, $content, $type]);
                }
            } else {
                // Tek bir kullanıcıya ekle
                $insert = $conn->prepare("INSERT INTO notifications (user_email, title, message, type, is_read) VALUES (?, ?, ?, ?, 0)");
                $insert->execute([$email, $title, $content, $type]);
            }

            echo json_encode(["success" => true, "message" => "Bildirim başarıyla eklendi."]);
        } catch (PDOException $e) {
            echo json_encode(["success" => false, "message" => "Bildirim eklenirken hata oluştu: " . $e->getMessage()]);
        }
        break;

    case 'markRead':
        $id = isset($data['id']) ? (int)$data['id'] : 0;
        if ($id === 0) {
            echo json_encode(["success" => false, "message" => "Geçersiz bildirim ID."]);
            exit;
        }

        try {
            $update = $conn->prepare("UPDATE notifications SET is_read = 1 WHERE id = ?");
            $update->execute([$id]);
            echo json_encode(["success" => true, "message" => "Bildirim okundu olarak işaretlendi."]);
        } catch (PDOException $e) {
            echo json_encode(["success" => false, "message" => "İşlem sırasında hata oluştu: " . $e->getMessage()]);
        }
        break;

    case 'markAllRead':
        $email = isset($data['email']) ? trim($data['email']) : '';
        if (empty($email)) {
            echo json_encode(["success" => false, "message" => "Kullanıcı e-postası eksik."]);
            exit;
        }

        try {
            $update = $conn->prepare("UPDATE notifications SET is_read = 1 WHERE LOWER(user_email) = LOWER(?)");
            $update->execute([$email]);
            echo json_encode(["success" => true, "message" => "Tüm bildirimler okundu olarak işaretlendi."]);
        } catch (PDOException $e) {
            echo json_encode(["success" => false, "message" => "İşlem sırasında hata oluştu: " . $e->getMessage()]);
        }
        break;

    case 'delete':
        $id = isset($data['id']) ? (int)$data['id'] : 0;
        if ($id === 0) {
            echo json_encode(["success" => false, "message" => "Geçersiz bildirim ID."]);
            exit;
        }

        try {
            $delete = $conn->prepare("DELETE FROM notifications WHERE id = ?");
            $delete->execute([$id]);
            echo json_encode(["success" => true, "message" => "Bildirim silindi."]);
        } catch (PDOException $e) {
            echo json_encode(["success" => false, "message" => "Bildirim silinirken hata oluştu: " . $e->getMessage()]);
        }
        break;

    case 'clearAll':
        $email = isset($data['email']) ? trim($data['email']) : '';
        if (empty($email)) {
            echo json_encode(["success" => false, "message" => "Kullanıcı e-postası eksik."]);
            exit;
        }

        try {
            $delete = $conn->prepare("DELETE FROM notifications WHERE LOWER(user_email) = LOWER(?)");
            $delete->execute([$email]);
            echo json_encode(["success" => true, "message" => "Tüm bildirimler temizlendi."]);
        } catch (PDOException $e) {
            echo json_encode(["success" => false, "message" => "Bildirimler temizlenirken hata oluştu: " . $e->getMessage()]);
        }
        break;

    default:
        echo json_encode(["success" => false, "message" => "Geçersiz işlem."]);
        break;
}
?>
