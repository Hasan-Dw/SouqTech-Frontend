import {
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { createHash, randomBytes } from 'node:crypto';
import { UsersService, PublicUser } from '../users/users.service.js';
import { UserStatus, UserRole } from '../common/enums.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { ForgotPasswordDto } from './dto/forgot-password.dto.js';
import { ResetPasswordDto } from './dto/reset-password.dto.js';
import {
  PasswordResetToken,
  PasswordResetTokenDocument,
} from './schemas/password-reset-token.schema.js';

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000;

@Injectable()
export class AuthService {
  private static readonly DUMMY_HASH = bcrypt.hashSync(
    'timing-safe-dummy-password',
    10,
  );

  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
    @InjectModel(PasswordResetToken.name)
    private readonly resetTokenModel: Model<PasswordResetTokenDocument>,
  ) {}

  async register(dto: RegisterDto): Promise<PublicUser> {
    return this.usersService.create({
      email: dto.email,
      password: dto.password,
      fullName: dto.fullName,
      phone: dto.phone,
      role: UserRole.Customer,
    });
  }

  async login(dto: LoginDto): Promise<{
    accessToken: string;
    user: PublicUser;
  }> {
    const user = await this.usersService.findByEmail(dto.email);
    const passwordMatches = await bcrypt.compare(
      dto.password,
      user?.passwordHash ?? AuthService.DUMMY_HASH,
    );
    if (!user || !passwordMatches) {
      throw new UnauthorizedException('Invalid credentials');
    }
    if (user.status === UserStatus.Suspended) {
      throw new ForbiddenException('Account suspended');
    }
    const accessToken = await this.jwtService.signAsync({
      sub: user._id.toString(),
      role: user.role,
    });
    return { accessToken, user: this.usersService.toPublic(user) };
  }

  async forgotPassword(
    dto: ForgotPasswordDto,
  ): Promise<{ message: string; devToken?: string }> {
    const user = await this.usersService.findByEmail(dto.email);
    // Always return the same response to avoid account enumeration.
    const message =
      'If an account exists for this email, a reset link has been sent.';
    if (!user || user.status === UserStatus.Suspended) {
      return { message };
    }
    const token = randomBytes(32).toString('hex');
    const tokenHash = createHash('sha256').update(token).digest('hex');
    await this.resetTokenModel.create({
      user: new Types.ObjectId(user._id.toString()),
      tokenHash,
      expiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MS),
    });
    // No mailer is configured yet — expose the token only outside production
    // so the flow can be exercised end-to-end in development.
    const isProduction = this.config.get<string>('NODE_ENV') === 'production';
    return isProduction ? { message } : { message, devToken: token };
  }

  async resetPassword(dto: ResetPasswordDto): Promise<{ message: string }> {
    const tokenHash = createHash('sha256').update(dto.token).digest('hex');
    const record = await this.resetTokenModel
      .findOne({
        tokenHash,
        used: false,
        expiresAt: { $gt: new Date() },
      })
      .exec();
    if (!record) {
      throw new UnauthorizedException('Reset token is invalid or expired');
    }
    const passwordHash = await bcrypt.hash(dto.password, 10);
    await this.usersService.setPasswordHash(
      record.user.toString(),
      passwordHash,
    );
    record.used = true;
    await record.save();
    return { message: 'Password updated. You can now sign in.' };
  }

  async me(userId: string): Promise<PublicUser> {
    const user = await this.usersService.findById(userId);
    if (user.status === UserStatus.Suspended) {
      throw new ForbiddenException('Account suspended');
    }
    return user;
  }
}
