"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportsController = void 0;
const common_1 = require("@nestjs/common");
const reports_service_1 = require("./reports.service");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const roles_guard_1 = require("../auth/roles.guard");
let ReportsController = class ReportsController {
    reportsService;
    constructor(reportsService) {
        this.reportsService = reportsService;
    }
    async exportPurchaseOrderPdf(id, res) {
        return this.reportsService.exportPurchaseOrderPdf(id, res);
    }
    async exportPurchaseOrderExcel(id, res) {
        return this.reportsService.exportPurchaseOrderExcel(id, res);
    }
    async exportStockPdf(res) {
        return this.reportsService.exportStockPdf(res);
    }
    async exportStockExcel(res) {
        return this.reportsService.exportStockExcel(res);
    }
    async exportPurchasesReportPdf(supplierId, startDate, endDate, res) {
        return this.reportsService.exportPurchasesReportPdf({ supplierId, startDate, endDate }, res);
    }
    async exportPurchasesReportExcel(supplierId, startDate, endDate, res) {
        return this.reportsService.exportPurchasesReportExcel({ supplierId, startDate, endDate }, res);
    }
};
exports.ReportsController = ReportsController;
__decorate([
    (0, common_1.Get)('purchase-order/:id/pdf'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "exportPurchaseOrderPdf", null);
__decorate([
    (0, common_1.Get)('purchase-order/:id/excel'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "exportPurchaseOrderExcel", null);
__decorate([
    (0, common_1.Get)('stock/pdf'),
    __param(0, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "exportStockPdf", null);
__decorate([
    (0, common_1.Get)('stock/excel'),
    __param(0, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "exportStockExcel", null);
__decorate([
    (0, common_1.Get)('purchases/pdf'),
    __param(0, (0, common_1.Query)('supplierId')),
    __param(1, (0, common_1.Query)('startDate')),
    __param(2, (0, common_1.Query)('endDate')),
    __param(3, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, Object]),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "exportPurchasesReportPdf", null);
__decorate([
    (0, common_1.Get)('purchases/excel'),
    __param(0, (0, common_1.Query)('supplierId')),
    __param(1, (0, common_1.Query)('startDate')),
    __param(2, (0, common_1.Query)('endDate')),
    __param(3, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, Object]),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "exportPurchasesReportExcel", null);
exports.ReportsController = ReportsController = __decorate([
    (0, common_1.Controller)('reports'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    __metadata("design:paramtypes", [reports_service_1.ReportsService])
], ReportsController);
//# sourceMappingURL=reports.controller.js.map