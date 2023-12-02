import { IsInt, IsNotEmpty, IsString } from "class-validator";

export class ReserveDTO {
  @IsInt()
  @IsNotEmpty()
  reserve0: number;

  @IsInt()
  @IsNotEmpty()
  reserve1: number;

  @IsInt()
  @IsNotEmpty()
  token0Id: number;

  @IsInt()
  @IsNotEmpty()
  token1Id: number;
}

export class PairTokenDTO {
  @IsString()
  @IsNotEmpty()
  pairAddress: string;

  @IsString()
  @IsNotEmpty()
  contractABI: string;

  @IsNotEmpty()
  reswerves: ReserveDTO;
}

