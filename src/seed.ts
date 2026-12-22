import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { getModelToken } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import { AppModule } from './app.module.js';
import { BookingsService } from './bookings/bookings.service.js';
import { Film } from './films/schemas/film.schema.js';
import { buildSeats } from './halls/hall-seats.js';
import { Hall } from './halls/schemas/hall.schema.js';
import { Showing } from './showings/schemas/showing.schema.js';

const UPSERT = { upsert: true, returnDocument: 'after' } as const;

async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error'] });
  try {
    const films = app.get<Model<Film>>(getModelToken(Film.name));
    const halls = app.get<Model<Hall>>(getModelToken(Hall.name));
    const showings = app.get<Model<Showing>>(getModelToken(Showing.name));
    await halls.init(); // чекаємо на унікальний індекс

    // upsert: створює лише те, чого ще немає, тому повторний запуск без дублікатів
    const film = (title: string, durationMinutes: number, releaseYear: number) =>
      films.findOneAndUpdate({ title }, { $setOnInsert: { durationMinutes, releaseYear } }, UPSERT).orFail();
    const hall = (name: string, rows: number, seatsPerRow: number) =>
      halls.findOneAndUpdate({ name }, { $setOnInsert: { rows, seatsPerRow } }, UPSERT).orFail();

    const interstellar = await film('Interstellar', 169, 2014);
    const dune = await film('Dune', 155, 2021);
    const hall1 = await hall('Hall 1', 5, 8);
    const hall2 = await hall('Hall 2', 6, 10);

    const schedule = [
      [interstellar, hall1, '2030-06-15T18:00:00Z', 12500],
      [dune, hall2, '2030-06-16T19:00:00Z', 11000],
      [interstellar, hall2, '2030-06-17T17:00:00Z', 10000],
      [dune, hall1, '2030-06-18T20:00:00Z', 13000],
    ] as const;

    const ids: string[] = [];
    for (const [f, h, startsAt, price] of schedule) {
      const showing = await showings
        .findOneAndUpdate(
          { film: f._id, hall: h._id, startsAt: new Date(startsAt) },
          { $setOnInsert: { price, seats: buildSeats(h.rows, h.seatsPerRow), bookings: [] } },
          UPSERT,
        )
        .orFail();
      ids.push(showing._id.toString());
    }

    const bookings = app.get(BookingsService);
    if ((await bookings.findByShowing(ids[0])).length === 0) {
      await bookings.create(ids[0], { seats: [{ row: 1, seat: 1 }] });
    }
    console.log('Seed completed');
  } finally {
    await app.close();
  }
}

seed().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
