import { IsOptional } from 'class-validator';

export class CardDto {
    @IsOptional()
    cvc?: string;

    @IsOptional()
    exp_month?: number;

    @IsOptional()
    exp_year?: number;

    @IsOptional()
    number?: string;

    @IsOptional()
    token: string;
}
