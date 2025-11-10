import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { AppService } from './app.service';
import { RequestWithUser } from './types';
import { AuthGuard } from './guards/auth.guard';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @UseGuards(AuthGuard)
  someProtectedRoute(@Req() request: RequestWithUser) {
    return {
      message: 'This is a protected route',
      userId: request.user.sub,
    };
  }
}
