# User Service (port 3001)

Microservice pengelola pengguna — Praktikum Backend Development, Pertemuan 8 (NestJS).

## Menjalankan
```bash
npm install
npm run start:dev      # http://localhost:3001  (ubah dengan PORT=xxxx)
npm test               # unit test (butuh Node.js 24.9+ untuk Jest versi ini)
```

## Endpoint
| Method | Path | Akses | Keterangan |
|---|---|---|---|
| GET | /users | publik | Daftar user (tanpa password) |
| GET | /users/:id | publik | Detail user, 404 jika tidak ada |
| POST | /users | publik | Registrasi. 201 / 400 validasi / 409 email sudah terdaftar |
| PUT | /users/:id | header `x-user-role: admin` atau `user` | Update (PartialType). 409 jika email bentrok |
| DELETE | /users/:id | header `x-user-role: admin` | 204 / 404 |
| POST | /auth/login | publik | Login simulasi, mengembalikan `accessToken` (bukan JWT sungguhan) |

User seed: `admin@example.com` / `admin12345` (role admin). Password disimpan sebagai hash scrypt.

## Fitur utama
- `ValidationPipe` global: `transform`, `whitelist`, `forbidNonWhitelisted`, `forbidUnknownValues`
- DTO: `CreateUserDto`, `UpdateUserDto` (PartialType), `UserResponseDto` (password di-`@Exclude`), `LoginDto`
- `TransformInterceptor` (format response seragam) & `LoggingInterceptor` (method, URL, status, waktu)
- `RolesGuard` + decorator `@Roles()` (simulasi lewat header `x-user-role`)
- `ResourceNotFoundException` (custom exception 404)

## Contoh
```bash
curl http://localhost:3001/users
curl -X POST http://localhost:3001/users -H "Content-Type: application/json" \
  -d '{"name":"Andi","email":"andi@example.com","password":"password123"}'
curl -X POST http://localhost:3001/auth/login -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin12345"}'
curl -X DELETE http://localhost:3001/users/2 -H "x-user-role: admin"
```
