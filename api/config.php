<?php
if (isset($_SERVER['HTTP_ORIGIN'])) {
    header("Access-Control-Allow-Origin: " . $_SERVER['HTTP_ORIGIN']);
} else {
    header("Access-Control-Allow-Origin: *");
}

header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With, Accept, Origin");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Credentials: true");
header("Content-Type: application/json; charset=UTF-8");

if (isset($_SERVER['REQUEST_METHOD']) && $_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    header("HTTP/1.1 200 OK");
    exit(0);
}

$host = "localhost";
$username = "root";
$password = "";
$db_name = "eventhub_db";

try {
    $conn = new PDO("mysql:host=" . $host . ";dbname=" . $db_name . ";charset=utf8", $username, $password);
    $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch(PDOException $exception) {
    // Veritabanı henüz oluşturulmadıysa sadece MySQL sunucusuna bağlanıp setup.php'nin çalışmasına izin veriyoruz
    if (strpos($exception->getMessage(), "Unknown database") !== false || strpos($exception->getMessage(), "bilinmeyen veritabanı") !== false) {
        try {
            $conn = new PDO("mysql:host=" . $host . ";charset=utf8", $username, $password);
            $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        } catch (PDOException $ex) {
            echo json_encode(array("success" => false, "message" => "MySQL Sunucu bağlantı hatası: " . $ex->getMessage()));
            exit();
        }
    } else {
        echo json_encode(array("success" => false, "message" => "Veritabanı bağlantı hatası: " . $exception->getMessage()));
        exit();
    }
}
?>
