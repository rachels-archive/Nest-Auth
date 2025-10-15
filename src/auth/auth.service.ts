import { ConflictException, Injectable } from '@nestjs/common';
import { SignupDto } from './dto/sign-up-dto';
import { InjectModel } from '@nestjs/mongoose';
import { User } from './schemas/user.schema';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(@InjectModel(User.name) private UserModel: Model<User>) {}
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
}
