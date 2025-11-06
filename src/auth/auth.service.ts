import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { SignupDto } from './dto/sign-up.dto';
import { InjectModel } from '@nestjs/mongoose';
import { User } from './schemas/user.schema';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { LoginDto } from './dto/login.dto';
import { JwtService } from '@nestjs/jwt';
import { JwtPayload } from 'src/types';
import { RefreshToken } from './schemas/refresh-tokens.schema';
import { v4 as uuidv4 } from 'uuid';
import { RefreshTokenDto } from './dto/refresh-token.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private readonly UserModel: Model<User>,
    @InjectModel(RefreshToken.name)
    private readonly RefreshTokenModel: Model<RefreshToken>,
    private readonly jwtService: JwtService,
  ) {}
  async register(signupData: SignupDto) {
    const { email, password, name } = signupData;
    // Check if email is already in use
    const emailExists = await this.UserModel.findOne({
      email: email,
    });

    if (emailExists) {
      throw new ConflictException('Email already in use');
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create and save the user
    await this.UserModel.create({
      email,
      name,
      password: hashedPassword,
    });
  }

  async login(credentials: LoginDto) {
    const { email, password } = credentials;

    // Check if user exists
    const user = await this.UserModel.findOne({
      email: email,
    });

    if (!user) {
      throw new NotFoundException('Email has not been registered');
    }

    // Compare password
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Generate JWT tokens
    const tokens = await this.generateUserTokens(
      user._id.toString(),
      user.email,
    );

    return { ...tokens, userId: user._id.toString() };
  }

  async generateUserTokens(userId: string, email: string, role?: string) {
    const payload: JwtPayload = { sub: userId, email, role };
    const accessToken = this.jwtService.sign(payload);

    const refreshToken = uuidv4();
    await this.storeRefreshToken(userId, refreshToken);

    return { accessToken, refreshToken };
  }

  async refreshToken(refreshTokenDto: RefreshTokenDto) {
    const { refreshToken } = refreshTokenDto;

    const storedToken = await this.RefreshTokenModel.findOne({
      tokenId: refreshToken, // Look up by plain UUID
      revoked: false,
      expiresAt: { $gt: new Date() },
    });

    // Validate that the refresh token is valid
    if (!storedToken) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    // Revoke the old refresh token
    storedToken.revoked = true;
    await storedToken.save();

    // Get user details
    const user = await this.UserModel.findById(storedToken.user);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    // Generate new access and refresh tokens
    return this.generateUserTokens(user._id.toString(), user.email);
  }

  async storeRefreshToken(userId: string, refreshToken: string) {
    const hashedToken = await bcrypt.hash(refreshToken, 10); // hash token before storing

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30); // e.g., token valid for 30 days

    await this.RefreshTokenModel.create({
      user: userId,
      tokenId: refreshToken,
      hashedToken,
      expiresAt,
      revoked: false,
    });
  }
}
