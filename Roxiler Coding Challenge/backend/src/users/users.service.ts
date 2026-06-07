import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User, UserRole } from './user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { RegisterUserDto } from './dto/register-user.dto';

@Injectable()
export class UsersService {
  constructor(@InjectRepository(User) private repo: Repository<User>) {}

  async register(dto: RegisterUserDto): Promise<Omit<User, 'password'>> {
    const exists = await this.repo.findOne({ where: { email: dto.email } });
    if (exists) throw new ConflictException('Email already in use');
    const hashed = await bcrypt.hash(dto.password, 10);
    const user = this.repo.create({ ...dto, password: hashed, role: dto.role ?? UserRole.USER });
    const saved = await this.repo.save(user);
    const { password, ...rest } = saved;
    return rest;
  }

  async create(dto: CreateUserDto): Promise<Omit<User, 'password'>> {
    const exists = await this.repo.findOne({ where: { email: dto.email } });
    if (exists) throw new ConflictException('Email already in use');
    const hashed = await bcrypt.hash(dto.password, 10);
    const user = this.repo.create({ ...dto, password: hashed });
    const saved = await this.repo.save(user);
    const { password, ...rest } = saved;
    return rest;
  }

  async findAll(filters: { name?: string; email?: string; address?: string; role?: string }) {
    const where: any = {};
    if (filters.name) where.name = ILike(`%${filters.name}%`);
    if (filters.email) where.email = ILike(`%${filters.email}%`);
    if (filters.address) where.address = ILike(`%${filters.address}%`);
    if (filters.role) where.role = filters.role;
    const users = await this.repo.find({ where, order: { name: 'ASC' } });
    return users.map(({ password, ...rest }) => rest);
  }

  async findById(id: number) {
    return this.repo.findOne({ where: { id }, relations: { stores: true } });
  }

  async findByEmail(email: string) {
    return this.repo.findOne({ where: { email } });
  }

  async updatePassword(id: number, password: string) {
    const user = await this.repo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    user.password = await bcrypt.hash(password, 10);
    await this.repo.save(user);
    return { message: 'Password updated' };
  }

  async countAll() {
    return this.repo.count();
  }
}
