import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migrations1780000000000 implements MigrationInterface {
  name = 'Migrations1780000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);
    await queryRunner.query(`
      CREATE TABLE "tracks" (
        "trackId" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "title" character varying(32) NOT NULL,
        "creatorId" uuid NOT NULL,
        "creatorUsername" character varying,
        "duration" numeric NOT NULL DEFAULT 0,
        "status" character varying NOT NULL DEFAULT 'processing',
        "originalName" character varying NOT NULL,
        "mimeType" character varying NOT NULL,
        "size" integer NOT NULL,
        "storagePath" character varying NOT NULL,
        "bucketName" character varying NOT NULL,
        "objectPrefix" character varying NOT NULL,
        "manifestObjectKey" character varying NOT NULL,
        "manifestUrl" character varying NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_tracks_trackId" PRIMARY KEY ("trackId")
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "playlists" (
        "playlistId" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "title" character varying(64) NOT NULL,
        "description" character varying(256),
        "creatorId" uuid NOT NULL,
        "trackIds" text NOT NULL DEFAULT '',
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_playlists_playlistId" PRIMARY KEY ("playlistId")
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "albums" (
        "albumId" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "title" character varying(64) NOT NULL,
        "description" character varying(256),
        "creatorId" uuid NOT NULL,
        "trackIds" text NOT NULL DEFAULT '',
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_albums_albumId" PRIMARY KEY ("albumId")
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "favorites" (
        "favoriteId" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "userId" uuid NOT NULL,
        "trackId" uuid NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_favorites_user_track" UNIQUE ("userId", "trackId"),
        CONSTRAINT "PK_favorites_favoriteId" PRIMARY KEY ("favoriteId")
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "favorites"`);
    await queryRunner.query(`DROP TABLE "albums"`);
    await queryRunner.query(`DROP TABLE "playlists"`);
    await queryRunner.query(`DROP TABLE "tracks"`);
  }
}
