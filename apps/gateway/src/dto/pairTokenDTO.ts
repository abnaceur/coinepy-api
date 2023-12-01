import { IsNotEmpty, IsString } from "class-validator";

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
  token1: string;
}
