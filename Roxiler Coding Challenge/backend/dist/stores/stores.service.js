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
exports.StoresService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const store_entity_1 = require("./store.entity");
let StoresService = class StoresService {
    repo;
    constructor(repo) {
        this.repo = repo;
    }
    async create(dto) {
        const store = this.repo.create(dto);
        return this.repo.save(store);
    }
    async findAll(filters) {
        const where = {};
        if (filters.name)
            where.name = (0, typeorm_2.ILike)(`%${filters.name}%`);
        if (filters.address)
            where.address = (0, typeorm_2.ILike)(`%${filters.address}%`);
        const stores = await this.repo
            .createQueryBuilder('store')
            .leftJoin('store.ratings', 'rating')
            .addSelect('COALESCE(AVG(rating.value), 0)', 'avgRating')
            .where(filters.name ? 'store.name ILIKE :name' : '1=1', { name: `%${filters.name || ''}%` })
            .andWhere(filters.address ? 'store.address ILIKE :address' : '1=1', { address: `%${filters.address || ''}%` })
            .groupBy('store.id')
            .orderBy('store.name', 'ASC')
            .getRawAndEntities();
        return stores.entities.map((store, i) => ({
            ...store,
            avgRating: parseFloat(stores.raw[i]?.avgRating ?? '0').toFixed(1),
        }));
    }
    async findAllForAdmin(filters) {
        const qb = this.repo
            .createQueryBuilder('store')
            .leftJoin('store.ratings', 'rating')
            .addSelect('COALESCE(AVG(rating.value), 0)', 'avgRating')
            .groupBy('store.id')
            .orderBy('store.name', 'ASC');
        if (filters.name)
            qb.andWhere('store.name ILIKE :name', { name: `%${filters.name}%` });
        if (filters.email)
            qb.andWhere('store.email ILIKE :email', { email: `%${filters.email}%` });
        if (filters.address)
            qb.andWhere('store.address ILIKE :address', { address: `%${filters.address}%` });
        const result = await qb.getRawAndEntities();
        return result.entities.map((store, i) => ({
            ...store,
            avgRating: parseFloat(result.raw[i]?.avgRating ?? '0').toFixed(1),
        }));
    }
    async findById(id) {
        const store = await this.repo.findOne({ where: { id }, relations: { ratings: { user: true } } });
        if (!store)
            throw new common_1.NotFoundException('Store not found');
        return store;
    }
    async getByOwner(ownerId) {
        const result = await this.repo
            .createQueryBuilder('store')
            .leftJoin('store.ratings', 'rating')
            .leftJoin('rating.user', 'user')
            .addSelect('COALESCE(AVG(rating.value), 0)', 'avgRating')
            .where('store.ownerId = :ownerId', { ownerId })
            .groupBy('store.id')
            .getRawAndEntities();
        const stores = result.entities.map((store, i) => ({
            ...store,
            avgRating: parseFloat(result.raw[i]?.avgRating ?? '0').toFixed(1),
        }));
        const storeWithRaters = await Promise.all(stores.map(async (store) => {
            const full = await this.repo.findOne({
                where: { id: store.id },
                relations: { ratings: { user: true } },
            });
            return {
                ...store,
                raters: full?.ratings.map((r) => ({
                    userId: r.userId,
                    userName: r.user?.name,
                    userEmail: r.user?.email,
                    rating: r.value,
                })) ?? [],
            };
        }));
        return storeWithRaters;
    }
    async countAll() {
        return this.repo.count();
    }
};
exports.StoresService = StoresService;
exports.StoresService = StoresService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(store_entity_1.Store)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], StoresService);
//# sourceMappingURL=stores.service.js.map