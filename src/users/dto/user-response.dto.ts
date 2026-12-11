import { Exclude, Expose } from 'class-transformer';

/** Response DTO: password tidak pernah ikut dikirim ke client. */
export class UserResponseDto {
  @Expose()
  id: number;

  @Expose()
  name: string;

  @Expose()
  email: string;

  @Expose()
  role: string;

  @Expose()
  createdAt: Date;

  @Exclude()
  password: string;
}
