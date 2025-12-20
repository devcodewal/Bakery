<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class CustomerSeeder extends Seeder
{
    public function run(): void
    {
        $customers = [
            ['name' => 'Budi Santoso', 'email' => 'budi.santoso@gmail.com', 'phone' => '081234567801', 'gender' => 'Laki-laki'],
            ['name' => 'Siti Rahayu', 'email' => 'siti.rahayu@gmail.com', 'phone' => '081234567802', 'gender' => 'Perempuan'],
            ['name' => 'Ahmad Hidayat', 'email' => 'ahmad.hidayat@gmail.com', 'phone' => '081234567803', 'gender' => 'Laki-laki'],
            ['name' => 'Dewi Lestari', 'email' => 'dewi.lestari@gmail.com', 'phone' => '081234567804', 'gender' => 'Perempuan'],
            ['name' => 'Eko Prasetyo', 'email' => 'eko.prasetyo@gmail.com', 'phone' => '081234567805', 'gender' => 'Laki-laki'],
            ['name' => 'Fitri Handayani', 'email' => 'fitri.handayani@gmail.com', 'phone' => '081234567806', 'gender' => 'Perempuan'],
            ['name' => 'Gunawan Wijaya', 'email' => 'gunawan.wijaya@gmail.com', 'phone' => '081234567807', 'gender' => 'Laki-laki'],
            ['name' => 'Hesti Permata', 'email' => 'hesti.permata@gmail.com', 'phone' => '081234567808', 'gender' => 'Perempuan'],
            ['name' => 'Irfan Maulana', 'email' => 'irfan.maulana@gmail.com', 'phone' => '081234567809', 'gender' => 'Laki-laki'],
            ['name' => 'Juwita Sari', 'email' => 'juwita.sari@gmail.com', 'phone' => '081234567810', 'gender' => 'Perempuan'],
            ['name' => 'Kurniawan Putra', 'email' => 'kurniawan.putra@gmail.com', 'phone' => '081234567811', 'gender' => 'Laki-laki'],
            ['name' => 'Linda Wati', 'email' => 'linda.wati@gmail.com', 'phone' => '081234567812', 'gender' => 'Perempuan'],
            ['name' => 'Muhammad Rizki', 'email' => 'muhammad.rizki@gmail.com', 'phone' => '081234567813', 'gender' => 'Laki-laki'],
            ['name' => 'Nur Hasanah', 'email' => 'nur.hasanah@gmail.com', 'phone' => '081234567814', 'gender' => 'Perempuan'],
            ['name' => 'Oki Setiawan', 'email' => 'oki.setiawan@gmail.com', 'phone' => '081234567815', 'gender' => 'Laki-laki'],
            ['name' => 'Putri Anggraini', 'email' => 'putri.anggraini@gmail.com', 'phone' => '081234567816', 'gender' => 'Perempuan'],
            ['name' => 'Qori Firmansyah', 'email' => 'qori.firmansyah@gmail.com', 'phone' => '081234567817', 'gender' => 'Laki-laki'],
            ['name' => 'Ratna Dewi', 'email' => 'ratna.dewi@gmail.com', 'phone' => '081234567818', 'gender' => 'Perempuan'],
            ['name' => 'Surya Pratama', 'email' => 'surya.pratama@gmail.com', 'phone' => '081234567819', 'gender' => 'Laki-laki'],
            ['name' => 'Tika Melani', 'email' => 'tika.melani@gmail.com', 'phone' => '081234567820', 'gender' => 'Perempuan'],
            ['name' => 'Udin Hakim', 'email' => 'udin.hakim@gmail.com', 'phone' => '081234567821', 'gender' => 'Laki-laki'],
            ['name' => 'Vina Oktaviani', 'email' => 'vina.oktaviani@gmail.com', 'phone' => '081234567822', 'gender' => 'Perempuan'],
            ['name' => 'Wahyu Nugroho', 'email' => 'wahyu.nugroho@gmail.com', 'phone' => '081234567823', 'gender' => 'Laki-laki'],
            ['name' => 'Xena Puspita', 'email' => 'xena.puspita@gmail.com', 'phone' => '081234567824', 'gender' => 'Perempuan'],
            ['name' => 'Yanto Budiman', 'email' => 'yanto.budiman@gmail.com', 'phone' => '081234567825', 'gender' => 'Laki-laki'],
            ['name' => 'Zahra Amelia', 'email' => 'zahra.amelia@gmail.com', 'phone' => '081234567826', 'gender' => 'Perempuan'],
            ['name' => 'Andi Susanto', 'email' => 'andi.susanto@gmail.com', 'phone' => '081234567827', 'gender' => 'Laki-laki'],
            ['name' => 'Bella Safitri', 'email' => 'bella.safitri@gmail.com', 'phone' => '081234567828', 'gender' => 'Perempuan'],
            ['name' => 'Candra Wijaya', 'email' => 'candra.wijaya@gmail.com', 'phone' => '081234567829', 'gender' => 'Laki-laki'],
            ['name' => 'Dina Marlina', 'email' => 'dina.marlina@gmail.com', 'phone' => '081234567830', 'gender' => 'Perempuan'],
        ];

        foreach ($customers as $customer) {
            User::create([
                'name' => $customer['name'],
                'email' => $customer['email'],
                'password' => Hash::make('password123'),
                'phone' => $customer['phone'],
                'gender' => $customer['gender'],
                'role' => 'user',
                'email_verified_at' => now(),
            ]);
        }
    }
}
