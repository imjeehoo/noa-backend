import { Injectable } from '@nestjs/common';
import { User } from './entities/user.entity';

export abstract class UsersRepository {
  abstract create(user: Omit<User, 'id' | 'createdAt'>): Promise<User>;
  abstract findAll(): Promise<User[]>;
  abstract findByUsername(username: string): Promise<User | null>;
  abstract findById(id: string): Promise<User | null>;
}

@Injectable()
export class InMemoryUsersRepository extends UsersRepository {
  private users: User[] = [];

  override create(user: Omit<User, 'id' | 'createdAt'>): Promise<User> {
    const newUser = new User({
      ...user,
      id: crypto.randomUUID(),
      createdAt: new Date(),
    });
    this.users.push(newUser);
    return Promise.resolve(newUser);
  }

  override findAll(): Promise<User[]> {
    return Promise.resolve(this.users);
  }

  override findByUsername(username: string): Promise<User | null> {
    return Promise.resolve(
      this.users.find((user) => user.username === username) || null,
    );
  }

  override findById(id: string): Promise<User | null> {
    return Promise.resolve(this.users.find((user) => user.id === id) || null);
  }
}
