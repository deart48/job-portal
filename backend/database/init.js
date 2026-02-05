const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config();

const initDatabase = async () => {
  let connection;
  
  try {

    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'user',
      password: process.env.DB_PASSWORD || 'pass',
      multipleStatements: true
    });

    console.log('🔌 Подключение к MySQL...');


    const schemaPath = path.join(__dirname, '../../job_portal.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');

    await connection.query(schema);
    
    console.log('✅ База данных успешно создана и заполнена тестовыми данными!');
    
  } catch (error) {
    console.error('❌ Ошибка инициализации БД:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
};

initDatabase();