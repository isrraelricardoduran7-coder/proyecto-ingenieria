import { PrismaService } from '../prisma.service';
export declare class AuditService {
    private prisma;
    constructor(prisma: PrismaService);
    log(userId: string, action: string, entity: string, entityId: string, before: any, after: any): Promise<{
        id: string;
        action: string;
        entity: string;
        entityId: string;
        beforeJson: string | null;
        afterJson: string | null;
        timestamp: Date;
        userId: string;
    } | undefined>;
}
