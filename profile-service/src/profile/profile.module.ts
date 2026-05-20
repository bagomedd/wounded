import { Module } from '@nestjs/common';
import { ProfileController } from './profile.controller';
import { ProfileService } from './profile.service';
import { AuthModule } from 'src/auth/auth.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProfileEntity } from './profile.entity';

@Module({
  controllers: [ProfileController],
  providers: [ProfileService],
  imports: [AuthModule, TypeOrmModule.forFeature([ProfileEntity])],
})
export class ProfileModule {}
