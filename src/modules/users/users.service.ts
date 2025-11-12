import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOneOptions, Repository } from 'typeorm';
import { CreateUserDto } from './dto/create-user.dto';
import { User } from './user.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(createUserDto.password, salt);

    const newUser = this.usersRepository.create({
      ...createUserDto,
      password: hashedPassword,
    });

    return await this.usersRepository.save(newUser);
  }

  async findAll(): Promise<User[]> {
    return await this.usersRepository.find();
  }

  async findByEmail(email: string, options?: { relations?: string[] }) {
    return this.usersRepository.findOne({
      where: { email },
      relations: options?.relations || [],
    });
  }
  async findById(
    id: number,
    options?: FindOneOptions<User>,
  ): Promise<User | null> {
    return this.usersRepository.findOne({
      where: { id },
      ...options,
    });
  }
  async findByIdWithCompany(id: number): Promise<User | null> {
    return await this.usersRepository.findOne({
      where: { id },
      relations: ['company'],
    });
  }
}
