import { BaseEntity, Repository } from 'typeorm';

export abstract class BaseRepository<T extends BaseEntity> extends Repository<T> {}
