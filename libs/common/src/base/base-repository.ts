import { BaseEntity } from '@app/common/entities';
import { Repository } from 'typeorm';

export abstract class BaseRepository<T extends BaseEntity> extends Repository<T> {}
