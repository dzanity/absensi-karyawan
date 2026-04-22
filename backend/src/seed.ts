import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';

/**
 * Seed script to create initial admin user and sample employees.
 * Run with: npx ts-node src/seed.ts
 */
async function seed() {
  const dataSource = new DataSource({
    type: 'mysql',
    host: 'localhost',
    port: 3306,
    username: 'root',
    password: '',
    database: 'absensi_karyawan',
    synchronize: true,
    entities: [],
  });

  await dataSource.initialize();
  console.log('Connected to database');

  const queryRunner = dataSource.createQueryRunner();

  // Create tables if not exist (TypeORM synchronize handles this, but let's be safe)
  const hashedAdminPw = await bcrypt.hash('admin123', 10);
  const hashedEmpPw = await bcrypt.hash('employee123', 10);

  // Check if admin already exists
  const existingAdmin = await queryRunner.query(
    `SELECT id FROM users WHERE email = 'admin@dexa.co.id'`,
  );

  if (existingAdmin.length > 0) {
    console.log('Seed data already exists. Skipping...');
    await dataSource.destroy();
    return;
  }

  // Insert admin user
  await queryRunner.query(
    `INSERT INTO users (email, password, role) VALUES (?, ?, ?)`,
    ['admin@dexa.co.id', hashedAdminPw, 'admin'],
  );
  console.log('✅ Admin user created: admin@dexa.co.id / admin123');

  // Insert sample employee users
  const employees = [
    {
      email: 'budi@dexa.co.id',
      name: 'Budi Santoso',
      position: 'Software Engineer',
      phone: '081234567890',
    },
    {
      email: 'siti@dexa.co.id',
      name: 'Siti Rahayu',
      position: 'UI/UX Designer',
      phone: '081234567891',
    },
    {
      email: 'ahmad@dexa.co.id',
      name: 'Ahmad Wijaya',
      position: 'Backend Developer',
      phone: '081234567892',
    },
    {
      email: 'dewi@dexa.co.id',
      name: 'Dewi Lestari',
      position: 'QA Engineer',
      phone: '081234567893',
    },
    {
      email: 'riko@dexa.co.id',
      name: 'Riko Pratama',
      position: 'DevOps Engineer',
      phone: '081234567894',
    },
  ];

  for (const emp of employees) {
    // Create user
    const result = await queryRunner.query(
      `INSERT INTO users (email, password, role) VALUES (?, ?, ?)`,
      [emp.email, hashedEmpPw, 'employee'],
    );
    const userId = result.insertId;

    // Create employee profile
    await queryRunner.query(
      `INSERT INTO employees (user_id, name, position, phone) VALUES (?, ?, ?, ?)`,
      [userId, emp.name, emp.position, emp.phone],
    );
    console.log(`✅ Employee created: ${emp.name} (${emp.email} / employee123)`);
  }

  console.log('\n🎉 Seed completed successfully!');
  console.log('\nLogin credentials:');
  console.log('  Admin:    admin@dexa.co.id / admin123');
  console.log('  Employee: budi@dexa.co.id / employee123');
  console.log('            (or any of the other employees above)');

  await dataSource.destroy();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
