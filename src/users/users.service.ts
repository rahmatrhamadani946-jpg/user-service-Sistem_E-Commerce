import { ConflictException, Injectable } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { ResourceNotFoundException } from '../common/exceptions/resource-not-found.exception';
import { hashPassword } from '../common/utils/password.util';
import { CreateUserDto, UserRole } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { User } from './entities/user.entity';

@Injectable()
export class UsersService {
  // "Database" in-memory milik User Service (database per service)
  private users: User[] = [
    {
      id: 1,
      name: 'Administrator',
      email: 'admin@example.com',
      password: hashPassword('admin12345'),
      role: UserRole.ADMIN,
      createdAt: new Date(),
    },
  ];
  private nextId = 2;

  private toResponse(user: User): UserResponseDto {
    return plainToInstance(UserResponseDto, user, {
      excludeExtraneousValues: true,
    });
  }

  private findEntity(id: number): User {
    const user = this.users.find((u) => u.id === id);
    if (!user) {
      throw new ResourceNotFoundException('User', id);
    }
    return user;
  }

  async findAll(): Promise<UserResponseDto[]> {
    return this.users.map((u) => this.toResponse(u));
  }

  async findOne(id: number): Promise<UserResponseDto> {
    return this.toResponse(this.findEntity(id));
  }

  /** Dipakai AuthService; mengembalikan entity lengkap (termasuk hash password). */
  async findByEmail(email: string): Promise<User | undefined> {
    return this.users.find((u) => u.email === email);
  }

  async create(dto: CreateUserDto): Promise<UserResponseDto> {
    if (await this.findByEmail(dto.email)) {
      throw new ConflictException('Email sudah terdaftar');
    }
    const user: User = {
      id: this.nextId++,
      name: dto.name,
      email: dto.email,
      password: hashPassword(dto.password),
      role: dto.role ?? UserRole.USER,
      createdAt: new Date(),
    };
    this.users.push(user);
    return this.toResponse(user);
  }

  async update(id: number, dto: UpdateUserDto): Promise<UserResponseDto> {
    const user = this.findEntity(id);

    if (dto.email && dto.email !== user.email) {
      const taken = await this.findByEmail(dto.email);
      if (taken) {
        throw new ConflictException('Email sudah terdaftar');
      }
    }

    const { password, ...rest } = dto;
    Object.assign(user, rest);
    if (password) {
      user.password = hashPassword(password);
    }
    return this.toResponse(user);
  }

  async remove(id: number): Promise<void> {
    const user = this.findEntity(id);
    this.users = this.users.filter((u) => u !== user);
  }
}
