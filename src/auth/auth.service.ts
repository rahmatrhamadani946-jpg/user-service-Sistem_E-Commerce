import { Injectable, UnauthorizedException } from '@nestjs/common';
import { verifyPassword } from '../common/utils/password.util';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(private readonly usersService: UsersService) {}

  /**
   * Login simulasi: mengembalikan token base64 (BUKAN JWT sungguhan).
   * Pada implementasi nyata gunakan @nestjs/jwt dan tanda tangan digital.
   */
  async login(dto: LoginDto) {
    const user = await this.usersService.findByEmail(dto.email);
    if (!user || !verifyPassword(dto.password, user.password)) {
      throw new UnauthorizedException('Email atau password salah');
    }

    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      exp: Math.floor(Date.now() / 1000) + 60 * 60,
    };
    const accessToken = `sim.${Buffer.from(JSON.stringify(payload)).toString('base64url')}`;

    return {
      accessToken,
      tokenType: 'Bearer',
      expiresIn: 3600,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    };
  }
}
