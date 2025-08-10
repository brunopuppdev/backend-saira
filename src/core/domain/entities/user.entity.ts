export class UserEntity {
  public readonly id: string;
  public readonly name: string;
  public readonly email: string;
  public readonly password: string;
  public readonly role: string;
  public readonly isActive: boolean;
  public readonly avatar?: string;
  public readonly phone?: string;
  public readonly createdAt: Date;
  public readonly updatedAt: Date;

  constructor(data: Partial<UserEntity>) {
    this.id = data.id;
    this.name = data.name;
    this.email = data.email;
    this.role = data.role;
    this.isActive = data.isActive;
    this.avatar = data.avatar;
    this.phone = data.phone;
    this.password = data.password;
    this.createdAt = data.createdAt;
    this.updatedAt = data.updatedAt;
  }

  isAdmin(): boolean {
    return this.role === 'admin';
  }

  isModerator(): boolean {
    return this.role === 'moderator';
  }

  isUser(): boolean {
    return this.role === 'user';
  }

  canAccess(requiredRole: string): boolean {
    const roleHierarchy = { user: 1, moderator: 2, admin: 3 };
    return roleHierarchy[this.role] >= roleHierarchy[requiredRole];
  }
}
