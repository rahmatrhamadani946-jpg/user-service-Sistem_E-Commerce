import { ConflictException, NotFoundException } from '@nestjs/common';
import { UserRole } from './dto/create-user.dto';
import { UsersService } from './users.service';

describe('UsersService', () => {
  let service: UsersService;

  beforeEach(() => {
    service = new UsersService();
  });

  it('tidak pernah mengembalikan password di response', async () => {
    const created = await service.create({
      name: 'Andi',
      email: 'andi@example.com',
      password: 'password123',
    });
    expect(JSON.stringify(created)).not.toContain('password');
    expect(created.role).toBe(UserRole.USER);
    for (const u of await service.findAll()) {
      expect(JSON.stringify(u)).not.toContain('password');
    }
  });

  it('menyimpan password dalam bentuk hash', async () => {
    await service.create({ name: 'Andi', email: 'andi@example.com', password: 'password123' });
    const stored = await service.findByEmail('andi@example.com');
    expect(stored?.password).not.toBe('password123');
  });

  it('menolak email duplikat saat create (409)', async () => {
    await expect(
      service.create({ name: 'X', email: 'admin@example.com', password: 'password123' }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('menolak email duplikat saat update (409)', async () => {
    const u = await service.create({ name: 'A', email: 'a@example.com', password: 'password123' });
    await expect(service.update(u.id, { email: 'admin@example.com' })).rejects.toBeInstanceOf(
      ConflictException,
    );
  });

  it('melempar 404 untuk user yang tidak ada', async () => {
    await expect(service.findOne(999)).rejects.toBeInstanceOf(NotFoundException);
    await expect(service.remove(999)).rejects.toBeInstanceOf(NotFoundException);
  });
});
