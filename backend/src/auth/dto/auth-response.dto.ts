import { ApiProperty } from '@nestjs/swagger';
import { PublicUser } from '../../users/user.types';

export class PublicUserDto implements PublicUser {
  @ApiProperty({ example: '664f1c2e8b3d2a1f9c0e4b21' })
  id!: string;

  @ApiProperty({ example: 'ada@example.com' })
  email!: string;

  @ApiProperty({ example: 'Ada Lovelace' })
  name!: string;
}

export class AuthResponseDto {
  @ApiProperty()
  accessToken!: string;

  @ApiProperty({ type: PublicUserDto })
  user!: PublicUserDto;
}
