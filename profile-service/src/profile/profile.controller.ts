import {
  Body,
  Controller,
  Delete,
  Get,
  Patch,
  Post,
  Req,
  Param,
  UseGuards,
  NotFoundException,
} from '@nestjs/common';
import { ProfileService } from './profile.service';
import { AuthGuard } from 'src/auth/auth.guard';

interface JwtPayload {
  userId: string;
}

interface RequestWithUser extends Request {
  user: JwtPayload;
}

@Controller('/profiles')
@UseGuards(AuthGuard)
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Get('/me')
  async getMe(@Req() req: RequestWithUser) {
    const profile = await this.profileService.getUser(req.user.userId);

    if (!profile) {
      throw new NotFoundException('Profile not found');
    }

    return profile;
  }

  @Get('/:userId')
  async getUser(@Param('userId') userId: string) {
    const profile = await this.profileService.getUser(userId);

    if (!profile) {
      throw new NotFoundException('Profile not found');
    }

    return profile;
  }

  @Post('/')
  createProfile(
    @Req() req: RequestWithUser,
    @Body() body: { username: string; description?: string },
  ) {
    return this.profileService.createProfile({
      userId: req.user.userId,
      username: body.username,
      description: body.description,
    });
  }

  @Patch('/me')
  updateProfile(
    @Req() req: RequestWithUser,
    @Body() body: { username: string; description?: string },
  ) {
    const userId = req.user.userId;

    return this.profileService.updateProfile({
      userId,
      username: body.username,
      description: body.description,
    });
  }

  @Delete('/me')
  deleteProfile(@Req() req: RequestWithUser) {
    const userId = req.user.userId;

    return this.profileService.deleteProfile(userId);
  }
}
