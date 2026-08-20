import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class AuditService {
  constructor(private prisma: PrismaService) {}

  async log(userId: string, action: string, entity: string, entityId: string, before: any, after: any) {
    try {
      return await this.prisma.auditLog.create({
        data: {
          userId,
          action,
          entity,
          entityId,
          beforeJson: before ? JSON.stringify(before) : null,
          afterJson: after ? JSON.stringify(after) : null,
        },
      });
    } catch (error) {
      console.error('Error logging audit:', error);
    }
  }
}
