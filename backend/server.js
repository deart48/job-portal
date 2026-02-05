const app = require('./app');
const { testConnection } = require('./config/database');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  // Проверка подключения к БД
  const dbConnected = await testConnection();
  
  if (!dbConnected) {
    console.error('❌ Не удалось подключиться к базе данных');
    console.log('💡 Выполните: npm run db:init для создания базы данных');
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`
🚀 Сервер запущен!
📍 URL: http://localhost:${PORT}
📚 API: http://localhost:${PORT}/api
🏥 Health: http://localhost:${PORT}/health

📋 Доступные эндпоинты:
   GET/POST       /api/vacancies
   GET/PUT/DELETE /api/vacancies/:id
   GET/POST       /api/applicants
   GET/PUT/DELETE /api/applicants/:id
   GET/POST       /api/employers
   GET/PUT/DELETE /api/employers/:id
   GET/POST       /api/specialties
   GET/PUT/DELETE /api/specialties/:id
   GET/POST       /api/applications
   GET/PUT/DELETE /api/applications/:id
   PATCH          /api/applications/:id/status
   GET            /api/statistics/summary
   GET            /api/statistics/vacancies
   GET            /api/statistics/applications
   GET            /api/statistics/salaries
    `);
  });
};

startServer();