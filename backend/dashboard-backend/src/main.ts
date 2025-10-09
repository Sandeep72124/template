// IT IS THE ENTRY POINT OF NESTJS
// THIS FILE IS LIKE THE ENGINE STARTER OF BACKEND 
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // ✅ Enable CORS for frontend and LAN access
  app.enableCors({
    origin: [
      'http://localhost:3001',       // local frontend
      'http://localhost:3001',    // LAN frontend (replace with your PC IP)
      'https://dashboard.frinso.in', // production domain (optional)
    ],
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  });

  // ✅ Listen on all network interfaces (not just localhost)
  await app.listen(process.env.PORT || 4000, process.env.HOST || '0.0.0.0');

  // Log IP for clarity
  console.log(`✅ Server running on http://localhost:4000`);
  console.log(`🌐 Accessible on LAN: http://192.168.1.50:4000`);
}
bootstrap();
