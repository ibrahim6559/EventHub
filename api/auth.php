<?php
require_once 'config.php';

$action = isset($_GET['action']) ? $_GET['action'] : '';
$data = json_decode(file_get_contents("php://input"), true);

if (!$data) {
    $data = $_POST;
}

switch ($action) {
    case 'login':
        $email = isset($data['email']) ? trim($data['email']) : '';
        $password = isset($data['password']) ? $data['password'] : '';
        
        if (empty($email) || empty($password)) {
            echo json_encode(["success" => false, "message" => "Lütfen e-posta ve şifrenizi girin."]);
            exit;
        }

        $stmt = $conn->prepare("SELECT * FROM users WHERE LOWER(email) = LOWER(?)");
        $stmt->execute([$email]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($user && $user['password'] === $password) {
            unset($user['password']); // Güvenlik için şifreyi geri yollamıyoruz
            $user['interests'] = json_decode($user['interests'] ?: '[]');
            echo json_encode(["success" => true, "user" => $user]);
        } else {
            echo json_encode(["success" => false, "message" => "E-posta veya şifre hatalı!"]);
        }
        break;

    case 'register':
        $email = isset($data['email']) ? trim($data['email']) : '';
        $password = isset($data['password']) ? $data['password'] : '';
        $name = isset($data['name']) ? trim($data['name']) : '';
        $surname = isset($data['surname']) ? trim($data['surname']) : '';
        $phone = isset($data['phone']) ? trim($data['phone']) : '';
        $city = isset($data['city']) ? trim($data['city']) : '';
        $interests = isset($data['interests']) ? $data['interests'] : [];
        $avatar = isset($data['avatar']) ? $data['avatar'] : '';

        if (empty($email) || empty($password) || empty($name) || empty($surname) || empty($phone) || empty($city)) {
            echo json_encode(["success" => false, "message" => "Lütfen tüm zorunlu alanları doldurun."]);
            exit;
        }

        // E-posta kontrolü
        $stmt = $conn->prepare("SELECT COUNT(*) FROM users WHERE LOWER(email) = LOWER(?)");
        $stmt->execute([$email]);
        if ($stmt->fetchColumn() > 0) {
            echo json_encode(["success" => false, "message" => "Bu e-posta adresi zaten kayıtlı!"]);
            exit;
        }

        if (empty($avatar)) {
            $avatar = "https://api.dicebear.com/7.x/adventurer/svg?seed=" . urlencode($name);
        }

        $insert = $conn->prepare("INSERT INTO users (email, password, name, surname, phone, city, interests, avatar) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
        $insert->execute([
            $email,
            $password,
            $name,
            $surname,
            $phone,
            $city,
            json_encode($interests ?: ['Sosyal', 'Eğlence']),
            $avatar
        ]);

        // Kayıt olan kullanıcıyı geri gönderelim (otomatik giriş için)
        $stmt = $conn->prepare("SELECT * FROM users WHERE LOWER(email) = LOWER(?)");
        $stmt->execute([$email]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        unset($user['password']);
        $user['interests'] = json_decode($user['interests'] ?: '[]');

        echo json_encode(["success" => true, "user" => $user]);
        break;

    case 'updateProfile':
        $email = isset($data['email']) ? trim($data['email']) : '';
        $name = isset($data['name']) ? trim($data['name']) : '';
        $surname = isset($data['surname']) ? trim($data['surname']) : '';
        $phone = isset($data['phone']) ? trim($data['phone']) : '';
        $city = isset($data['city']) ? trim($data['city']) : '';
        $interests = isset($data['interests']) ? $data['interests'] : [];
        $avatar = isset($data['avatar']) ? $data['avatar'] : '';

        if (empty($email) || empty($name) || empty($surname) || empty($phone) || empty($city)) {
            echo json_encode(["success" => false, "message" => "Zorunlu alanlar boş bırakılamaz."]);
            exit;
        }

        $update = $conn->prepare("UPDATE users SET name = ?, surname = ?, phone = ?, city = ?, interests = ?, avatar = ? WHERE LOWER(email) = LOWER(?)");
        $update->execute([
            $name,
            $surname,
            $phone,
            $city,
            json_encode($interests),
            $avatar,
            $email
        ]);

        $stmt = $conn->prepare("SELECT * FROM users WHERE LOWER(email) = LOWER(?)");
        $stmt->execute([$email]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        unset($user['password']);
        $user['interests'] = json_decode($user['interests'] ?: '[]');

        echo json_encode(["success" => true, "user" => $user]);
        break;

    case 'updatePassword':
        $email = isset($data['email']) ? trim($data['email']) : '';
        $currentPassword = isset($data['currentPassword']) ? $data['currentPassword'] : '';
        $newPassword = isset($data['newPassword']) ? $data['newPassword'] : '';

        if (empty($email) || empty($currentPassword) || empty($newPassword)) {
            echo json_encode(["success" => false, "message" => "Lütfen şifre alanlarını doldurun."]);
            exit;
        }

        // Mevcut şifreyi kontrol et
        $stmt = $conn->prepare("SELECT password FROM users WHERE LOWER(email) = LOWER(?)");
        $stmt->execute([$email]);
        $dbPassword = $stmt->fetchColumn();

        if ($dbPassword !== $currentPassword) {
            echo json_encode(["success" => false, "message" => "Mevcut şifre hatalı!"]);
            exit;
        }

        // Yeni şifreyi kaydet
        $update = $conn->prepare("UPDATE users SET password = ? WHERE LOWER(email) = LOWER(?)");
        $update->execute([$newPassword, $email]);

        echo json_encode(["success" => true, "message" => "Şifre başarıyla güncellendi."]);
        break;

    case 'deleteAccount':
        $email = isset($data['email']) ? trim($data['email']) : '';

        if (empty($email)) {
            echo json_encode(["success" => false, "message" => "Kullanıcı bilgisi eksik."]);
            exit;
        }

        $delete = $conn->prepare("DELETE FROM users WHERE LOWER(email) = LOWER(?)");
        $delete->execute([$email]);

        echo json_encode(["success" => true, "message" => "Hesap başarıyla silindi."]);
        break;

    case 'checkEmailExists':
        $email = isset($data['email']) ? trim($data['email']) : '';
        if (empty($email)) {
            echo json_encode(["exists" => false]);
            exit;
        }

        $stmt = $conn->prepare("SELECT COUNT(*) FROM users WHERE LOWER(email) = LOWER(?)");
        $stmt->execute([$email]);
        $exists = $stmt->fetchColumn() > 0;

        echo json_encode(["exists" => $exists]);
        break;

    case 'generateResetToken':
        $email = isset($data['email']) ? trim($data['email']) : '';
        if (empty($email)) {
            echo json_encode(["success" => false, "message" => "E-posta eksik."]);
            exit;
        }

        if (function_exists('random_bytes')) {
            $token = bin2hex(random_bytes(16));
        } elseif (function_exists('openssl_random_pseudo_bytes')) {
            $token = bin2hex(openssl_random_pseudo_bytes(16));
        } else {
            $token = md5(uniqid(rand(), true));
        }

        $update = $conn->prepare("UPDATE users SET reset_token = ? WHERE LOWER(email) = LOWER(?)");
        $update->execute([$token, $email]);

        echo json_encode(["success" => true, "token" => $token]);
        break;

    case 'verifyResetToken':
        $email = isset($data['email']) ? trim($data['email']) : '';
        $token = isset($data['token']) ? trim($data['token']) : '';

        if (empty($email) || empty($token)) {
            echo json_encode(["valid" => false]);
            exit;
        }

        $stmt = $conn->prepare("SELECT reset_token FROM users WHERE LOWER(email) = LOWER(?)");
        $stmt->execute([$email]);
        $dbToken = $stmt->fetchColumn();

        $valid = ($dbToken && $dbToken === $token);
        echo json_encode(["valid" => $valid]);
        break;

    case 'resetPasswordExternal':
        $email = isset($data['email']) ? trim($data['email']) : '';
        $newPassword = isset($data['newPassword']) ? $data['newPassword'] : '';
        $token = isset($data['token']) ? trim($data['token']) : '';

        if (empty($email) || empty($newPassword) || empty($token)) {
            echo json_encode(["success" => false, "message" => "Eksik parametre."]);
            exit;
        }

        // Token doğrulama
        $stmt = $conn->prepare("SELECT reset_token FROM users WHERE LOWER(email) = LOWER(?)");
        $stmt->execute([$email]);
        $dbToken = $stmt->fetchColumn();

        if (!$dbToken || $dbToken !== $token) {
            echo json_encode(["success" => false, "message" => "Geçersiz veya süresi dolmuş sıfırlama bağlantısı!"]);
            exit;
        }

        // Şifreyi güncelle ve token'ı sıfırla
        $update = $conn->prepare("UPDATE users SET password = ?, reset_token = NULL WHERE LOWER(email) = LOWER(?)");
        $update->execute([$newPassword, $email]);

        echo json_encode(["success" => true, "message" => "Şifreniz başarıyla sıfırlandı."]);
        break;

    default:
        echo json_encode(["success" => false, "message" => "Geçersiz işlem."]);
        break;
}
?>
