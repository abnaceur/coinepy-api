import { BaseRepository } from "@app/common/base";
import { Reserve } from "@app/common/entities";

export class GatewayRepository extends BaseRepository<Reserve> {
  
    async createReserve(reserveData: Partial<Reserve>): Promise<Reserve> {
    const reserve = this.create(reserveData);
    return await this.save(reserve);
  }

}
