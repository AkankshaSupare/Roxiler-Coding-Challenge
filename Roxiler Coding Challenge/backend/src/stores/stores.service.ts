import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';
import { Store } from './store.entity';
import { CreateStoreDto } from './dto/create-store.dto';

@Injectable()
export class StoresService {
  constructor(@InjectRepository(Store) private repo: Repository<Store>) {}

  async create(dto: CreateStoreDto) {
    const store = this.repo.create(dto);
    return this.repo.save(store);
  }

  async findAll(filters: { name?: string; address?: string }) {
    const where: any = {};
    if (filters.name) where.name = ILike(`%${filters.name}%`);
    if (filters.address) where.address = ILike(`%${filters.address}%`);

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

  async findAllForAdmin(filters: { name?: string; email?: string; address?: string }) {
    const qb = this.repo
      .createQueryBuilder('store')
      .leftJoin('store.ratings', 'rating')
      .addSelect('COALESCE(AVG(rating.value), 0)', 'avgRating')
      .groupBy('store.id')
      .orderBy('store.name', 'ASC');

    if (filters.name) qb.andWhere('store.name ILIKE :name', { name: `%${filters.name}%` });
    if (filters.email) qb.andWhere('store.email ILIKE :email', { email: `%${filters.email}%` });
    if (filters.address) qb.andWhere('store.address ILIKE :address', { address: `%${filters.address}%` });

    const result = await qb.getRawAndEntities();
    return result.entities.map((store, i) => ({
      ...store,
      avgRating: parseFloat(result.raw[i]?.avgRating ?? '0').toFixed(1),
    }));
  }

  async findById(id: number) {
    const store = await this.repo.findOne({ where: { id }, relations: { ratings: { user: true } } });
    if (!store) throw new NotFoundException('Store not found');
    return store;
  }

  async getByOwner(ownerId: number) {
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

    // get raters for each store
    const storeWithRaters = await Promise.all(
      stores.map(async (store) => {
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
      }),
    );
    return storeWithRaters;
  }

  async countAll() {
    return this.repo.count();
  }
}
