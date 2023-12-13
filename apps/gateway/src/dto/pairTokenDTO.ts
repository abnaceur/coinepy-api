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

  @IsString()
  @IsNotEmpty()
  token0: string;

  @IsString()
  @IsNotEmpty()
  token0Address: string;

  @IsInt()
  @IsNotEmpty()
  token0Decimal: number;

  @IsString()
  @IsNotEmpty()
  token1: string;

  @IsString()
  @IsNotEmpty()
  token1Address: string;

  @IsInt()
  @IsNotEmpty()
  token1Decimal: number;

  @IsString()
  @IsNotEmpty()
  blockchain: string;

  @IsNotEmpty()
  reswerves: ReserveDTO;
}
